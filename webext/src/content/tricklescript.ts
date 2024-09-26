// content scripts aren't modules, so we have to async import
(async () => {
  const { TRICKLE_ORIGIN, receiveCallsFromTrickleToWebext } = (await import(
    chrome.runtime.getURL('src/shared.js')
  )) as typeof import('../shared');

  if (window.location.origin !== TRICKLE_ORIGIN) {
    console.debug(`tricklescript inactive, origin is not ${TRICKLE_ORIGIN}`);
    return;
  } else {
    console.log(
      '%ctricklescript.js loaded!',
      'color: blue; font-weight: bold;',
    );
  }

  // old one-off event
  window.addEventListener('message', async (e) => {
    if (e.source === window && e.origin == TRICKLE_ORIGIN) {
      if (e.data?.type === '_CurrentTask') {
        await chrome.runtime.sendMessage(e.data);
      }
    }
  });

  // new proper calls
  receiveCallsFromTrickleToWebext({
    async Init({}) {
      return { canOpenUrls: true };
    },
    async OpenUrls(data) {
      await chrome.runtime.sendMessage({ type: '_OpenUrls', ...data });
      return {};
    },
  });
})().catch((err) => {
  console.error('tricklescript.js failed to load!', err);
});
