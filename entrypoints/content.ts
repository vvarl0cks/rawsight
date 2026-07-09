export default defineContentScript({
  matches: ['<all_urls>'],
  main() {
    // Isolated world content script placeholder
    console.log('RawSight: Content script loaded in isolated world');
  },
});
