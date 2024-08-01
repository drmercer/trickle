// content scripts aren't modules, so we have to async import
let trickleOrigin = '';
import(chrome.runtime.getURL('src/shared.js'))
  .then(({ TRICKLE_ORIGIN }) => {
    trickleOrigin = TRICKLE_ORIGIN;
    if (window.location.origin !== trickleOrigin) {
      console.debug('tricklescript inactive');
    } else {
      console.log(
        '%ctricklescript.js loaded!',
        'color: blue; font-weight: bold;',
      );
    }
  })
  .catch((err) => {
    console.error('tricklescript.js failed to load!', err);
  });

window.addEventListener('message', (e) => {
  if (e.source === window && e.origin == trickleOrigin) {
    if (e.data?.type === '_CurrentTask') {
      console.log('Current task:', e.data?.task?.text);
    }
  }
});
