import { defineConfig } from 'wxt';

// See https://wxt.dev/api/config.html
export default defineConfig({
  modules: ['@wxt-dev/module-react'],
  manifest: {
    name: 'RawSight',
    description: "See what you're actually signing. Local-first Solana instruction decoder for developers — zero data leaves your browser.",
    version: '0.12.0',
    
    // Icon Configuration
    icons: {
      '16': 'icons/icon-16.png',
      '32': 'icons/icon-32.png',
      '48': 'icons/icon-48.png',
      '128': 'icons/icon-128.png',
    },
    
    // Permission Justification for Chrome Web Store submission:
    // 1. "storage" - Essential for local synchronization of settings (custom RPC URL, per-site blocklists)
    //    and offline caching of fetched program IDL schemas to speed up subsequent decoding processes.
    permissions: ['storage'],
    
    // Required to inject content script into any Solana dApp page to intercept wallet signing requests locally; no data is transmitted externally
    host_permissions: ['<all_urls>'],
    
    // 3. "web_accessible_resources" -> "injected.js" - Essential to inject the provider interceptor script
    //    into the "main world" execution context of the host webpage, enabling interception of window.solana calls.
    web_accessible_resources: [
      {
        resources: ['injected.js'],
        matches: ['<all_urls>'],
      },
    ],
  },
});
