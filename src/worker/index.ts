export { }; // TODO remove?

// https://github.com/shadowwalker/next-pwa#tips
// https://developers.google.com/web/tools/workbox/guides/configure-workbox#disable_logging
(self as any).__WB_DISABLE_DEV_LOGS = true

console.debug("Hello from the service worker!");
