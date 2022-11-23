export function requestPermissionForOrigin(origin: string): Promise<boolean> {
  return new Promise<boolean>(resolve => {
    chrome.permissions.request({
      permissions: ['scripting'],
      origins: [origin],
    }, resolve);
  });
}

export async function registerContentScriptsForOrigin(url: string): Promise<void> {
  const origin = new URL(url).origin;
  await chrome.scripting.registerContentScripts([
    {
      id: 'notificationintercept_' + encodeURIComponent(origin),
      matches: [
        origin + "/*"
      ],
      js: ['src/notificationintercept.js'],
      world: 'MAIN',
      runAt: 'document_start',
    },
    {
      id: 'content_' + encodeURIComponent(origin),
      matches: [
        origin + "/*"
      ],
      js: ['src/content.js'],
      world: 'ISOLATED',
      runAt: 'document_start',
    }
  ]);
}
