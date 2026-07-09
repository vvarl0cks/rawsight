export default defineContentScript({
  matches: ['<all_urls>'],
  runAt: 'document_start',
  async main() {
    console.log('RawSight: Content script initialized');

    // Respect per-site toggle
    const disabledSites = (await storage.getItem<string[]>('sync:disabledSites')) || [];
    const currentDomain = window.location.hostname;
    if (disabledSites.includes(currentDomain)) {
      console.log(`RawSight: Extension is disabled on ${currentDomain}`);
      return;
    }

    // 1. Inject injected.js into the Main World
    try {
      const script = document.createElement('script');
      script.src = browser.runtime.getURL('/injected.js');
      script.onload = () => script.remove();
      (document.head || document.documentElement).appendChild(script);
    } catch (err) {
      console.error('RawSight: Main world injection failed', err);
    }

    // 2. Listen for postMessages from the injected script
    window.addEventListener('message', (event) => {
      // Check that the source of the message is our window
      if (event.source !== window) return;

      if (event.data?.type === 'SDI_TX_INTERCEPTED') {
        const { rawTx, provider, batchId, batchIndex, batchSize } = event.data.payload || {};

        console.log(`RawSight [Content Script]: Intercepted raw transaction from ${provider || 'unknown'} (batchId: ${batchId}, index: ${batchIndex}/${batchSize})`);

        // Forward raw transaction payload to the background worker
        browser.runtime.sendMessage({
          type: 'TX_INTERCEPTED',
          payload: {
            rawTx,
            url: window.location.href,
            timestamp: Date.now(),
            provider,
            batchId,
            batchIndex,
            batchSize,
          },
        }).catch((err: any) => {
          console.warn('RawSight [Content Script]: Failed to send message to background service worker', err);
        });
      }
    });
  },
});
