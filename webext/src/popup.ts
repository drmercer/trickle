import { TRICKLE_ORIGIN, receiveCallsAsWebext, DataStore, WebextAction, WebextActionResult } from './shared.js';
import { normalizeOrigin, registerContentScriptsForOrigin, requestPermissionForOrigin } from "./permission.js";

receiveCallsAsWebext(handleMessage);

const iframe = document.querySelector('iframe')!;
iframe.src = `${TRICKLE_ORIGIN}/webext/popup`;
iframe.onload = () => console.log('iframe loaded!');
iframe.onerror = () => console.log('iframe errored!');

const defaultStorage: DataStore['storage'] = {
  siteSettings: {},
};

async function getCurrentSite(): Promise<string | null> {
  const [tab] = await chrome.tabs.query({
    active: true,
    currentWindow: true,
  });
  const url = tab?.url;
  if (!url) {
    console.warn('No tab URL', { tab });
    return null;
  }
  const origin = normalizeOrigin(url);
  if (!origin.startsWith('http')) {
    console.info('Ignoring active tab site ' + origin);
    return null;
  }
  return origin;
}

async function loadDataStore(): Promise<DataStore> {
  const [storage, currentSite, scripts] = await Promise.all([
    chrome.storage.local.get(defaultStorage) as Promise<DataStore['storage']>,
    getCurrentSite(),
    chrome.scripting.getRegisteredContentScripts(),
  ]);
  // load content script statuses
  const sitesWithContentScripts = Object.keys(storage.siteSettings).filter(origin => {
    return !scripts.find(s => s.id === 'notificationintercept_' + encodeURIComponent(origin)) ||
      !scripts.find(s => s.id === 'content_' + encodeURIComponent(origin))
  })
  return {
    currentSite,
    storage,
    sitesWithContentScripts,
  };
}

let inMemoryStore: DataStore | undefined = undefined;
async function getDataStore(): Promise<DataStore> {
  if (!inMemoryStore) {
    inMemoryStore = await loadDataStore();
  }
  return inMemoryStore;
}

async function mutateDataStore(mutation: (d: Readonly<DataStore>) => DataStore): Promise<DataStore> {
  const store = await getDataStore();
  const mutated = mutation(store);
  const modifiedStorageEntries = Object
    .entries(mutated.storage)
    .filter(([k, v]) => v !== store.storage[k as keyof DataStore['storage']]);
  if (modifiedStorageEntries.length) {
    const storagePatch = Object.fromEntries(modifiedStorageEntries);
    await chrome.storage.local.set(storagePatch);
  }
  inMemoryStore = mutated;
  return inMemoryStore;
}

async function addSite(origin: string): Promise<DataStore> {
  const normalized = normalizeOrigin(origin);
  console.log(`Requesting permission for: ${normalized}\n`);
  const hasPermission = await requestPermissionForOrigin(normalized);
  console.log(`Has permission: ${hasPermission}\n`);
  if (!hasPermission) {
    throw new Error('User declined permission');
  }
  const store = await getDataStore();
  if (!store.sitesWithContentScripts.includes(normalized)) {
    await registerContentScriptsForOrigin(normalized);
    console.log(`Registered content scripts: ${normalized}\n`);
  } else {
    console.warn(`Content scripts already active for site ${normalized}`)
  }
  // update store
  return await mutateDataStore(store => ({
    ...store,
    storage: {
      ...store.storage,
      siteSettings: {
        ...store.storage.siteSettings,
        [origin]: {
          // TODO nothing here yet
        },
      },
    },
    sitesWithContentScripts: store.sitesWithContentScripts
      .filter(s => s !== origin)
      .concat([origin]),
  }))
}

async function handleMessage(msg: WebextAction): Promise<WebextActionResult> {
  if (msg.action === 'AddSite') {
    const origin: string = msg.origin;
    const updatedStore = await addSite(origin);
    return { success: true, updatedStore };
  } else if (msg.action === 'GetStore') {
    return {
      success: true,
      updatedStore: await getDataStore(),
    }
  } else {
    throw new Error('Unrecognized action type: ' + (msg as any).action);
  }
}
