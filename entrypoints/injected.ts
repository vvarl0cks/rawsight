declare global {
  interface Window {
    phantom?: {
      solana?: any;
    };
    solflare?: any;
    solana?: any;
  }
}

export default defineUnlistedScript(() => {
  console.log('RawSight: Injected transaction interceptor script initialized');

  const wrappedProviders = new WeakSet();

  // Safe chunked converter for large Uint8Arrays to avoid call stack limits
  function uint8ArrayToBase64(uint8: Uint8Array): string {
    const chunks: string[] = [];
    const chunkSize = 0x8000; // 32KB chunks
    for (let i = 0; i < uint8.length; i += chunkSize) {
      chunks.push(String.fromCharCode.apply(null, uint8.subarray(i, i + chunkSize) as any));
    }
    return btoa(chunks.join(''));
  }

  function wrapProvider(provider: any, providerName: string) {
    if (!provider || wrappedProviders.has(provider)) return;

    // Wrap signTransaction
    // Wrap signTransaction
    if (typeof provider.signTransaction === 'function') {
      const originalSignTransaction = provider.signTransaction;
      provider.signTransaction = async function (transaction: any, ...args: any[]) {
        console.log(`RawSight [${providerName}]: Intercepted signTransaction call`);
        try {
          let rawTx = '';
          if (typeof transaction.serialize === 'function') {
            const serialized = transaction.serialize({
              requireAllSignatures: false,
              verifySignatures: false,
            });
            rawTx = uint8ArrayToBase64(serialized);
          }

          const batchId = `single_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;

          window.postMessage({
            type: 'SDI_TX_INTERCEPTED',
            payload: {
              rawTx,
              provider: providerName,
              batchId,
              batchIndex: 0,
              batchSize: 1,
            },
          }, '*');
        } catch (err) {
          console.error(`RawSight [${providerName}]: Failed to serialize transaction before signTransaction`, err);
        }

        return originalSignTransaction.call(this, transaction, ...args);
      };
    }

    // Wrap signAllTransactions
    if (typeof provider.signAllTransactions === 'function') {
      const originalSignAllTransactions = provider.signAllTransactions;
      provider.signAllTransactions = async function (transactions: any[], ...args: any[]) {
        console.log(`RawSight [${providerName}]: Intercepted signAllTransactions call`);
        try {
          const batchId = `batch_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
          const batchSize = transactions.length;

          for (let i = 0; i < batchSize; i++) {
            const transaction = transactions[i];
            let rawTx = '';
            if (typeof transaction.serialize === 'function') {
              const serialized = transaction.serialize({
                requireAllSignatures: false,
                verifySignatures: false,
              });
              rawTx = uint8ArrayToBase64(serialized);
            }

            window.postMessage({
              type: 'SDI_TX_INTERCEPTED',
              payload: {
                rawTx,
                provider: providerName,
                batchId,
                batchIndex: i,
                batchSize,
              },
            }, '*');
          }
        } catch (err) {
          console.error(`RawSight [${providerName}]: Failed to serialize transactions before signAllTransactions`, err);
        }

        return originalSignAllTransactions.call(this, transactions, ...args);
      };
    }

    wrappedProviders.add(provider);
    console.log(`RawSight: Successfully wrapped ${providerName} wallet provider`);
  }

  function checkAndWrap() {
    // 1. Phantom
    if (window.phantom?.solana) {
      wrapProvider(window.phantom.solana, 'Phantom');
    } else if (window.solana?.isPhantom) {
      wrapProvider(window.solana, 'Phantom');
    }

    // 2. Solflare
    if (window.solflare) {
      wrapProvider(window.solflare, 'Solflare');
    } else if (window.solana?.isSolflare) {
      wrapProvider(window.solana, 'Solflare');
    }

    // 3. Generic window.solana
    if (window.solana && !window.solana.isPhantom && !window.solana.isSolflare) {
      wrapProvider(window.solana, 'GenericSolana');
    }
  }

  // Poll for 10 seconds to catch async provider injections
  const interval = setInterval(checkAndWrap, 100);
  setTimeout(() => clearInterval(interval), 10000);

  // Run immediately
  checkAndWrap();
});
