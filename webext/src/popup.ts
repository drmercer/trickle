import { TRICKLE_ORIGIN, TricklePopupMessage, TricklePopupResult, receiveCallsAsWebext, DataStore, makeCallAsWebext } from './shared.js';
import { normalizeOrigin, registerContentScriptsForOrigin, requestPermissionForOrigin } from "./permission.js";

receiveCallsAsWebext(handleMessage);

const iframe = document.querySelector('iframe')!;
iframe.src = `${TRICKLE_ORIGIN}/webext/popup`;
iframe.onload = () => console.log('iframe loaded!');
iframe.onerror = () => console.log('iframe errored!');

const defaultStore: DataStore = {
  sites: {},
}

async function getDataStore(): Promise<DataStore> {
  return await chrome.storage.local.get(defaultStore) as DataStore
}

async function addSite(origin: string): Promise<void> {
  const normalized = normalizeOrigin(origin);
  console.log(`Requesting permission for: ${normalized}\n`);
  const hasPermission = await requestPermissionForOrigin(normalized);
  console.log(`Has permission: ${hasPermission}\n`);
  if (!hasPermission) {
    throw new Error('User declined permission');
  }
  await registerContentScriptsForOrigin(normalized);
  console.log(`Registered content scripts: ${normalized}\n`);
  // update store
  const store = await getDataStore();
  await patchStore({
    sites: {
      ...store.sites,
      [normalized]: {
        contentScriptsActive: true,
      },
    }
  })
}

function notifyStoreChanged(target: Window, updatedStore: DataStore) {
  makeCallAsWebext(
    target,
    {
      action: 'NotifyStoreChanged',
      updatedStore,
    },
  ).catch(e => {
    console.error('Failed to notify window of store changes!', target, e);
  });
}

async function patchStore(patch: Partial<DataStore>): Promise<DataStore> {
  await chrome.storage.local.set(patch);
  const updatedStore = await getDataStore();
  notifyStoreChanged(iframe.contentWindow!, updatedStore);
  return updatedStore;
}

async function handleMessage(msg: TricklePopupMessage): Promise<TricklePopupResult> {
  if (msg.action === 'AddSite') {
    const origin: string = msg.origin;
    await addSite(origin);
    return { action: msg.action };
  } else if (msg.action === 'GetStore') {
    let store = await getDataStore();

    // check content script statuses and update store appropriately
    const scripts = await chrome.scripting.getRegisteredContentScripts();
    console.log({ scripts });
    const updatedSites = Object.entries(store.sites).reduce<DataStore['sites'] | undefined>((acc, [origin, siteData]) => {
      const siteIsDisabled = siteData.contentScriptsActive &&
        (!scripts.find(s => s.id === 'notificationintercept_' + encodeURIComponent(origin)) ||
          !scripts.find(s => s.id === 'content_' + encodeURIComponent(origin)));
      if (siteIsDisabled) {
        return {
          ...acc,
          [origin]: {
            ...siteData,
            contentScriptsActive: false,
          }
        }
      } else {
        return acc;
      }
    }, undefined);
    if (updatedSites) {
      store = await patchStore({
        sites: {
          ...store.sites,
          ...updatedSites,
        },
      });
    }

    return { action: msg.action, store };
  } else if (msg.action === 'UpdateStore') {
    const updatedStore = await patchStore(msg.patch);
    return { action: msg.action, updatedStore };
  } else {
    throw new Error('Unrecognized action type: ' + (msg as any).action);
  }
}
