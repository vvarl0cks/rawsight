import { InterceptedTransactionMessage } from '~/lib/types';

export default defineBackground(() => {
  console.log('RawSight: Background service worker initialized');

  browser.runtime.onMessage.addListener((message: any, sender) => {
    if (message?.type === 'TX_INTERCEPTED') {
      const typedMsg = message as InterceptedTransactionMessage;
      const { rawTx, url, timestamp, provider } = typedMsg.payload || {};

      console.log('RawSight [Background]: Intercepted transaction!', {
        provider,
        url,
        timestamp: new Date(timestamp).toISOString(),
        rawTxSnippet: rawTx ? `${rawTx.substring(0, 30)}...` : 'N/A',
        rawTxLength: rawTx ? rawTx.length : 0,
        tabUrl: sender.tab?.url,
      });

      // Future transaction decoding pipelines will ingest this rawTx base64 payload here.
    }
  });
});
