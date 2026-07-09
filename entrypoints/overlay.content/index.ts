export default defineContentScript({
  matches: ['<all_urls>'],
  cssInjectionMode: 'ui',
  async main(ctx) {
    // Content script placeholder for rendering Shadow DOM overlay
    console.log('RawSight: Overlay content script initialized');
  },
});
