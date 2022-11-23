import { registerContentScriptsForOrigin, requestPermissionForOrigin } from "./permission.js";

const btn = document.querySelector('button')!;
const output = document.querySelector('pre')!;

btn.onclick = async () => {
  const testOrigin = 'https://danmercer.net/';
  try {
    output.innerText += `Requesting permission for: ${testOrigin}\n`;
    const hasPermission = await requestPermissionForOrigin(testOrigin);
    output.innerText += `Has permission: ${hasPermission}\n`;
    if (hasPermission) {
      await registerContentScriptsForOrigin(testOrigin);
      output.innerText += `Registered content scripts: ${testOrigin}\n`;
    }
  } catch (err) {
    output.innerText += `Caught error: ${err}\n`;
  }
}

