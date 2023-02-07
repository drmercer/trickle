import { isMocking } from "./httpmockv2";

export interface TrickleBangleAppSettings {
  grantKey?: string
}

export function loadSettings(): TrickleBangleAppSettings {
  const data = require("Storage").read("trickle.data.json");
  if (data) {
    return JSON.parse(data);
  } else {
    return {
      grantKey: isMocking() ? "mock" : undefined,
    };
  }
}
