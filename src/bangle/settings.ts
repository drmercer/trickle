import { isMocking } from './httpmockv2';

export interface TrickleBangleAppSettings {
  apiKey?: string;
}

export function loadSettings(): TrickleBangleAppSettings {
  const data = require('Storage').read('trickle.data.json');
  if (data) {
    return JSON.parse(data);
  } else {
    return {
      apiKey: isMocking() ? 'mock' : undefined,
    };
  }
}
