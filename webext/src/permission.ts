export function normalizeOrigin(origin: string) {
  return new URL(origin).origin;
}

function originPermission(origin: string) {
  return normalizeOrigin(origin) + '/*';
}

export async function requestPermissionForOrigin(
  origin: string,
): Promise<boolean> {
  const result = await new Promise<boolean>((resolve) => {
    chrome.permissions.request(
      {
        permissions: ['scripting'],
        origins: [originPermission(origin)],
      },
      resolve,
    );
    if (chrome.runtime.lastError) {
      console.warn(
        'Failed to request permission for ' + origin,
        chrome.runtime.lastError.message,
      );
      resolve(false);
    }
  });
  if (chrome.runtime.lastError) {
    console.warn(
      'Failed (async) to request permission for ' + origin,
      chrome.runtime.lastError.message,
    );
    return false;
  }
  return result ?? false;
}

export async function registerContentScriptsForOrigin(
  url: string,
): Promise<void> {
  await chrome.scripting.registerContentScripts([
    {
      id: 'notificationintercept_' + encodeURIComponent(normalizeOrigin(url)),
      matches: [originPermission(url)],
      js: ['src/notificationintercept.js'],
      world: 'MAIN',
      runAt: 'document_start',
      persistAcrossSessions: true,
    },
    {
      id: 'content_' + encodeURIComponent(normalizeOrigin(url)),
      matches: [originPermission(url)],
      js: ['src/content.js'],
      world: 'ISOLATED',
      runAt: 'document_end',
      persistAcrossSessions: true,
    },
  ]);
}
