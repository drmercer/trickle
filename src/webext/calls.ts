import { DataStore, makeCallAsTrickle } from "./shared";

export async function addSite(origin: string): Promise<void> {
  const action = 'AddSite';
  const result = await makeCallAsTrickle({
    action,
    origin,
  });
  if (result.action !== action) {
    throw new Error('Unexpected result type ' + result.action);
  }
}

export async function getCurrentSite(): Promise<string> {
  const action = 'GetCurrentSite';
  const result = await makeCallAsTrickle({
    action,
  });
  if (result.action !== action) {
    throw new Error('Unexpected result type ' + result.action);
  }
  return result.origin;
}

export async function getStore(): Promise<DataStore> {
  const action = 'GetStore';
  const result = await makeCallAsTrickle({
    action,
  });
  if (result.action !== action) {
    throw new Error('Unexpected result type ' + result.action);
  }
  return result.store;
}

export async function updateStore(patch: Partial<DataStore>): Promise<DataStore> {
  const action = 'UpdateStore';
  const result = await makeCallAsTrickle({
    action,
    patch,
  });
  if (result.action !== action) {
    throw new Error('Unexpected result type ' + result.action);
  }
  return result.updatedStore;
}
