import { stripLink } from "./fn/task";
import { setMockAddr } from "./httpmockv2";
import { Logger } from "./log/logger";
import { ModelData, TrickleModel } from "./model";
import { UrgentData } from "./types/data";
import { MainUi } from "./ui/main";

/*

// Create app manifest:

require("Storage").write("trickle.info",{
  "id":"trickledanmercer",
  "name":"Trickle",
  "type":"clock",
  "src":"trickle.app.js"
});

// Set grant key:

require("Storage").write("trickle.data.json", {
  grantKey: "YOUR_KEY_HERE",
});

*/

setMockAddr("9c:30:5b:49:f2:82"); // Dan's desktop

const ui = new MainUi();
const logger: Logger = ui;

const model = new TrickleModel(logger);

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
    logger.log("Cleaned up old urgentData");
  }
  if (key && nextChange.at > Date.now() && key !== urgentData?.key) {
    // urgent task changed, schedule handler for urgent task
    const time = nextChange.at - Date.now();
    const text = stripLink(nextChange.text);
    urgentData = {
      key,
      urgentAt: nextChange.at,
      timeout: setTimeout(() => {
        urgentBuzz();
        ui.setTask(text);
      }, time),
    };
  }
  ui.setNextChangeAt(urgentData?.urgentAt); // update countdown

  // handle current task
  ui.setTask(data.currentTaskText ?? 'No current task');
}

function delay(ms: number) {
  return new Promise(res => setTimeout(res, ms));
}

function urgentBuzz() {
  return Bangle.buzz(500, 1)
    .then(() => delay(200))
    .then(() => Bangle.buzz(500, 1))
    .then(() => delay(200))
    .then(() => Bangle.buzz(500, 1))
    .then(() => delay(200))
    .then(() => Bangle.buzz(500, 1))
}

// === Init ===
ui.start();
model.start();
Bangle.setUI('clock');
