import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import { VersionedTransaction } from '@solana/web3.js';
import { DecodedPanel } from '../../components/DecodedPanel';
import { DecodedInstruction } from '../../lib/types';
import './style.css';

const extractProgramIds = (rawTxBase64: string): string[] => {
  try {
    const buffer = Uint8Array.from(atob(rawTxBase64), c => c.charCodeAt(0));
    const tx = VersionedTransaction.deserialize(buffer);
    const accountKeys = tx.message.staticAccountKeys;
    const programIds = tx.message.compiledInstructions.map(ix => 
      accountKeys[ix.programIdIndex].toBase58()
    );
    // Deduplicate program IDs
    return Array.from(new Set(programIds));
  } catch (err) {
    console.error('RawSight [Overlay]: Failed to extract program IDs from raw tx', err);
    return [];
  }
};

const extractCompiledIxCount = (rawTxBase64: string): number => {
  try {
    const buffer = Uint8Array.from(atob(rawTxBase64), c => c.charCodeAt(0));
    const tx = VersionedTransaction.deserialize(buffer);
    return tx.message.compiledInstructions.length;
  } catch (err) {
    console.error('RawSight [Overlay]: Failed to extract instruction count from raw tx', err);
    return 0;
  }
};

export interface BatchTransactionItem {
  rawTx: string;
  programIds: string[];
  decodedInstructions?: (DecodedInstruction | null)[];
  status: 'decoding' | 'decoded';
}

export interface ActiveBatch {
  batchId: string;
  provider?: string;
  batchSize: number;
  transactions: {
    [index: number]: BatchTransactionItem;
  };
}

const OverlayApp: React.FC = () => {
  const [activeBatch, setActiveBatch] = useState<ActiveBatch | null>(null);

  useEffect(() => {
    // 1. Listen for window messages (intercepted from dApp injection)
    const handleWindowMessage = (event: MessageEvent) => {
      if (event.source !== window) return;
      if (event.data?.type === 'SDI_TX_INTERCEPTED') {
        const { rawTx, provider: txProvider, batchId, batchIndex, batchSize } = event.data.payload || {};
        if (rawTx && batchId) {
          const extractedIds = extractProgramIds(rawTx);
          const ixCount = extractCompiledIxCount(rawTx);

          setActiveBatch(prev => {
            // If there's no previous batch, or if it's a different batchId, initialize a new batch
            if (!prev || prev.batchId !== batchId) {
              return {
                batchId,
                provider: txProvider,
                batchSize: batchSize || 1,
                transactions: {
                  [batchIndex || 0]: {
                    rawTx,
                    programIds: extractedIds,
                    decodedInstructions: Array(ixCount).fill(null),
                    status: 'decoding'
                  }
                }
              };
            }
            // Otherwise, append to the existing batch
            return {
              ...prev,
              provider: txProvider || prev.provider,
              transactions: {
                ...prev.transactions,
                [batchIndex || 0]: {
                  rawTx,
                  programIds: extractedIds,
                  decodedInstructions: Array(ixCount).fill(null),
                  status: 'decoding'
                }
              }
            };
          });
        }
      }
    };

    window.addEventListener('message', handleWindowMessage);

    // 2. Listen for runtime messages (from background)
    const handleRuntimeMessage = (message: any) => {
      if (message?.type === 'IX_DECODED') {
        const { decodedInstruction, batchId, batchIndex, instructionIndex } = message.payload || {};
        if (batchId) {
          setActiveBatch(prev => {
            // Ignore if message belongs to a different or older batch
            if (!prev || prev.batchId !== batchId) return prev;

            const txItem = prev.transactions[batchIndex || 0];
            if (!txItem) return prev;

            const updatedDecoded = [...(txItem.decodedInstructions || [])];
            updatedDecoded[instructionIndex] = decodedInstruction;

            // Check if all instructions for this transaction are resolved
            const isFinished = updatedDecoded.every(ix => ix !== null);

            return {
              ...prev,
              transactions: {
                ...prev.transactions,
                [batchIndex || 0]: {
                  ...txItem,
                  decodedInstructions: updatedDecoded,
                  status: isFinished ? 'decoded' : 'decoding'
                }
              }
            };
          });
        }
      }
    };

    browser.runtime.onMessage.addListener(handleRuntimeMessage);

    return () => {
      window.removeEventListener('message', handleWindowMessage);
      browser.runtime.onMessage.removeListener(handleRuntimeMessage);
    };
  }, []);

  const handleClear = () => {
    setActiveBatch(null);
  };

  return (
    <DecodedPanel
      activeBatch={activeBatch}
      onClear={handleClear}
    />
  );
};

export default defineContentScript({
  matches: ['<all_urls>'],
  cssInjectionMode: 'ui',
  
  async main(ctx) {
    // Respect per-site toggle
    const disabledSites = (await storage.getItem<string[]>('sync:disabledSites')) || [];
    const currentDomain = window.location.hostname;
    if (disabledSites.includes(currentDomain)) {
      console.log(`RawSight: Extension is disabled on ${currentDomain}`);
      return;
    }

    const ui = await createShadowRootUi(ctx, {
      name: 'rawsight-overlay-ui',
      position: 'inline',
      anchor: 'body',
      
      onMount: (container) => {
        // Create a root div inside the shadow host container to mount our React root
        const rootDiv = document.createElement('div');
        rootDiv.className = 'rawsight-root-wrapper';
        container.appendChild(rootDiv);
        
        const root = ReactDOM.createRoot(rootDiv);
        root.render(<OverlayApp />);
        return root;
      },
      
      onRemove: (root) => {
        root?.unmount();
      },
    });

    ui.mount();
  },
});
