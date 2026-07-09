import { defineConfig } from 'wxt';

// See https://wxt.dev/api/config.html
export default defineConfig({
  modules: ['@wxt-dev/module-react'],
  manifest: {
    name: 'RawSight',
    description: 'RawSight is a local-first, zero-knowledge Solana instruction decoder. Protect your assets by seeing exactly what arguments, accounts, and programs you are interacting with before signing transactions.',
    version: '0.5.0',
    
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
    
    // 2. "host_permissions" -> "<all_urls>" - Necessary to execute the transaction interceptor content script
    //    across Web3 dApps where users interact with Solana wallet providers (e.g. Phantom, Solflare).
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
