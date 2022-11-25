import { makeCallAsTrickle } from "./shared";

export async function addSite(origin: string): Promise<boolean> {
  const result = await makeCallAsTrickle({
    action: 'AddSite',
    origin,
  });
  if (result.action !== 'AddSite') {
    throw new Error('Unexpected result type ' + result.action);
  }
  return result.added;
}
