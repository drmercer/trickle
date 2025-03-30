import { setMockAddr } from './httpmockv2';
import type { Logger } from './log/logger';
import { type ModelData, TrickleModel } from './model';
import type { UrgentData } from './types/data';
import { MainUi } from './ui/main';
import { MenuUi } from './ui/menu';

/*

// Create app manifest:

require("Storage").write("trickle.info",{
  "id":"trickledanmercer",
  "name":"Trickle",
  "type":"clock",
  "src":"trickle.app.js"
});

// Set API key:

require("Storage").write("trickle.data.json", {
  apiKey: "API_KEY_HERE",
});

*/

setMockAddr('9c:30:5b:49:f2:82'); // Dan's desktop

const mainUi = new MainUi();
const logger: Logger = mainUi;

const model = new TrickleModel(logger);
const menuUi = new MenuUi(model);

model.on('update', () => update(model.getData()));

let urgentData: UrgentData | undefined;

function update(data: ModelData) {
  // hande urgent tasks
  const nextChange = data.nextChange;
  const key = nextChange && `${nextChange.at}:${nextChange.text}`;
  if (urgentData && urgentData.key !== key) {
    // clean up old urgentData
    clearTimeout(urgentData.timeout);
    urgentData = undefined;
    logger.log('Cleaned up old urgentData');
  }
  if (key && nextChange.at > Date.now() && key !== urgentData?.key) {
    // urgent task changed, schedule handler for urgent task
    const time = nextChange.at - Date.now();
    urgentData = {
      key,
      urgentAt: nextChange.at,
      timeout: setTimeout(() => {
        urgentBuzz();
        update(model.getData());
      }, time),
    };
  }
  mainUi.setNextChangeAt(urgentData?.urgentAt); // update countdown

  // handle current task
  mainUi.setTask(data.currentTaskText ?? 'No current task');
}

function delay(ms: number) {
  return new Promise((res) => setTimeout(res, ms));
}

function urgentBuzz() {
  return Bangle.buzz(500, 1)
    .then(() => delay(200))
    .then(() => Bangle.buzz(500, 1))
    .then(() => delay(200))
    .then(() => Bangle.buzz(500, 1))
    .then(() => delay(200))
    .then(() => Bangle.buzz(500, 1));
}

// === Init ===
mainUi.start();
model.start();

try {
  mainUi.on('openmenu', () => {
    menuUi.start();
  });
  menuUi.on('closemenu', () => {
    mainUi.start();
  });
} catch (err) {
  logger.log('Failed to set event listeners ' + err);
}
