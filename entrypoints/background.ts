import { Connection, VersionedTransaction } from '@solana/web3.js';
import { Browser } from 'wxt/browser';
import { InterceptedTransactionMessage } from '~/lib/types';
import { resolveIdl } from '~/lib/idl-resolver';
import { decodeInstruction } from '~/lib/decoder';
import { getKnownProgram } from '~/lib/known-programs';
import { isNativeProgram } from '~/lib/native-programs';

const rpcUrl = import.meta.env.VITE_SOLANA_RPC_URL || 'https://api.mainnet-beta.solana.com';
const connection = new Connection(rpcUrl, 'confirmed');

export default defineBackground(() => {
  console.log('RawSight: Background service worker initialized');
  console.log(`RawSight [Background]: Using Solana RPC: ${rpcUrl}`);

  browser.runtime.onMessage.addListener((message: any, sender: Browser.runtime.MessageSender) => {
    if (message?.type === 'TX_INTERCEPTED') {
      const typedMsg = message as InterceptedTransactionMessage;
      const { rawTx, url, timestamp, provider } = typedMsg.payload || {};
      const tabId = sender.tab?.id;

      if (!rawTx || !tabId) {
        console.warn('RawSight [Background]: Missing rawTx or sender tab ID');
        return;
      }

      // Execute decoding asynchronously in an IIFE to not block message listeners
      (async () => {
        try {
          console.log(`RawSight [Background]: Processing transaction from ${provider || 'unknown'} (tab: ${tabId})`);

          // Fetch custom RPC URL from storage if set
          const customRpc = await storage.getItem<string>('sync:rpcUrl');
          const activeRpcUrl = customRpc || rpcUrl;
          const activeConnection = new Connection(activeRpcUrl, 'confirmed');

          // 1. Deserialize transaction
          const buffer = Uint8Array.from(atob(rawTx), c => c.charCodeAt(0));
          const tx = VersionedTransaction.deserialize(buffer);

          const accountKeys = tx.message.staticAccountKeys;
          const compiledIxs = tx.message.compiledInstructions;
          // 2. Decode each compiled instruction in parallel
          const decodingPromises = compiledIxs.map(async (compiledIx, ixIdx) => {
            const programId = accountKeys[compiledIx.programIdIndex].toBase58();

            const accounts = compiledIx.accountKeyIndexes.map(idx => {
              const pubkey = accountKeys[idx].toBase58();
              return {
                pubkey,
                isSigner: tx.message.isAccountSigner(idx),
                isWritable: tx.message.isAccountWritable(idx),
              };
            });

            // Resolve IDL and optional Program Name
            const isNative = isNativeProgram(programId);
            let idl: any = null;
            let idlErrorType: 'rpc_error' | 'idl_missing' | undefined = undefined;

            if (!isNative) {
              try {
                idl = await resolveIdl(programId, activeConnection);
                if (!idl) {
                  idlErrorType = 'idl_missing';
                }
              } catch (err) {
                console.error(`RawSight [Background]: RPC error resolving IDL for program ${programId}`, err);
                idlErrorType = 'rpc_error';
              }
            }

            const known = getKnownProgram(programId);
            let programName: string | undefined = undefined;
            if (isNative) {
              if (programId === '11111111111111111111111111111111') {
                programName = 'System Program';
              } else if (programId === 'ComputeBudget111111111111111111111111111111') {
                programName = 'Compute Budget Program';
              } else if (programId === '675kPX9MHTjS2zt1qfr1NYHuzeLXfQM9H24wFSUt1Mp8') {
                programName = 'Raydium AMM';
              }
            } else {
              programName = known?.name || undefined;
            }

            // Decode the instruction
            const decodedIx = await decodeInstruction(
              programId,
              compiledIx.data,
              accounts,
              idl,
              programName
            );

            if (idlErrorType) {
              decodedIx.errorType = idlErrorType;
            }

            // Stream individual instruction decoded payload back to tab immediately
            browser.tabs.sendMessage(tabId, {
              type: 'IX_DECODED',
              payload: {
                batchId: typedMsg.payload.batchId,
                batchIndex: typedMsg.payload.batchIndex,
                instructionIndex: ixIdx,
                decodedInstruction: decodedIx,
              },
            }).catch((err: any) => {
              console.warn('RawSight [Background]: Failed to send IX_DECODED to content script:', err);
            });

            return decodedIx;
          });

          // Wait for all instruction decodings to finish/settle
          await Promise.allSettled(decodingPromises);

        } catch (err) {
          console.error('RawSight [Background]: Error decoding transaction:', err);
        }
      })();
    }
  });
});
