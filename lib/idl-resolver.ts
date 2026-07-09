import { Connection, PublicKey } from '@solana/web3.js';
import { Program, AnchorProvider } from '@coral-xyz/anchor';
import { getCachedIdl, setCachedIdl } from './idl-cache';
import { getKnownProgram } from './known-programs';

export async function resolveIdl(programId: string, connection: Connection): Promise<any | null> {
  // 1. Check known static registries first (e.g. SPL Token Program)
  const known = getKnownProgram(programId);
  if (known) {
    return known.idl;
  }

  // 2. Check local storage cache (TTL check is handled inside getCachedIdl)
  const cached = await getCachedIdl(programId);
  if (cached) {
    return cached;
  }

  // 3. Fallback to fetching Anchor IDL on-chain
  try {
    const dummyWallet = {
      publicKey: PublicKey.default,
      signTransaction: async (tx: any) => tx,
      signAllTransactions: async (txs: any[]) => txs,
    };
    const provider = new AnchorProvider(connection, dummyWallet, {});
    
    console.log(`RawSight [IDL Resolver]: Fetching on-chain IDL for program ${programId}`);
    const idl = await Program.fetchIdl(new PublicKey(programId), provider);

    if (idl) {
      // Save to cache
      await setCachedIdl(programId, idl);
      return idl;
    }
  } catch (err) {
    console.warn(`RawSight [IDL Resolver]: Could not retrieve Anchor IDL on-chain for ${programId}:`, err);
  }

  return null;
}
