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

const OverlayApp: React.FC = () => {
  const [txStatus, setTxStatus] = useState<'idle' | 'decoding' | 'decoded'>('idle');
  const [provider, setProvider] = useState<string | undefined>(undefined);
  const [programIds, setProgramIds] = useState<string[]>([]);
  const [decodedInstructions, setDecodedInstructions] = useState<DecodedInstruction[]>([]);

  useEffect(() => {
    // 1. Listen for window messages (intercepted from dApp injection)
    const handleWindowMessage = (event: MessageEvent) => {
      if (event.source !== window) return;
      if (event.data?.type === 'SDI_TX_INTERCEPTED') {
        const { rawTx, provider: txProvider } = event.data.payload || {};
        if (rawTx) {
          const extractedIds = extractProgramIds(rawTx);
          setProvider(txProvider);
          setProgramIds(extractedIds);
          setDecodedInstructions([]);
          setTxStatus('decoding');
        }
      }
    };

    window.addEventListener('message', handleWindowMessage);

    // 2. Listen for runtime messages (from background)
    const handleRuntimeMessage = (message: any) => {
      if (message?.type === 'TX_DECODED') {
        const { decodedInstructions: instructions } = message.payload || {};
        setDecodedInstructions(instructions || []);
        setTxStatus('decoded');
      }
    };

    browser.runtime.onMessage.addListener(handleRuntimeMessage);

    return () => {
      window.removeEventListener('message', handleWindowMessage);
      browser.runtime.onMessage.removeListener(handleRuntimeMessage);
    };
  }, []);

  const handleClear = () => {
    setTxStatus('idle');
    setProvider(undefined);
    setProgramIds([]);
    setDecodedInstructions([]);
  };

  return (
    <DecodedPanel
      txStatus={txStatus}
      provider={provider}
      programIds={programIds}
      decodedInstructions={decodedInstructions}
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
