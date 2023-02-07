import { TaskListApiResult } from "../../pages/api/task/list";
import { stripLink } from "./fn/task";
import { http, setMock, setMockAddr } from "./httpmockv2";
import { loadSettings } from "./settings";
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

const grantKey = loadSettings().grantKey;

if (!grantKey) {
  ui.log("No grant key set!");
}

const URL = "https://trickle.danmercer.net/api/task/list?grant=" + grantKey;
const bootTime = Date.now();
const fakeUrgentAt = bootTime + 3 * 60000;
setMock(URL, JSON.stringify({
  current: {
    text: "Fake Task " + new Date().getSeconds() + " " + URL,
    _id: "1234",
  },
  scheduled: [
    {
      text: "Fake Urgent Task",
      urgentAt: fakeUrgentAt,
      _id: "56789",
    }
  ],
}));

function refresh() {
  ui.log("Refreshing");
  return http(URL, { timeout: 10000 })
    .then(res => {
      console.log("trickle res", res);
      return JSON.parse(res.resp);
    })
    .then((data) => {
      ui.log("Success, drawing task");
      update(data);
    }, (err) => {
      console.log(err);
      ui.log("Trickle data err :( " + err);
    });
}

let urgentData: UrgentData | undefined;

/**
* Data comes from /api/task/list endpt
*/
function update(data: TaskListApiResult) {
  // TODO cache data
  // hande urgent tasks
  const nextUrgent = data.scheduled && data.scheduled[0];
  const nextUrgentId = nextUrgent && nextUrgent._id;
  if (urgentData && urgentData.tid !== nextUrgentId) {
    // clean up old urgentData
    clearTimeout(urgentData.timeout);
    urgentData = undefined;
    ui.log("Cleaned up old urgentData");
  }
  if (nextUrgent?.urgentAt && nextUrgent.urgentAt > Date.now() && nextUrgentId !== (urgentData && urgentData.tid)) {
    // urgent task changed, schedule handler for urgent task
    const time = nextUrgent.urgentAt - Date.now();
    const text = stripLink(nextUrgent.text);
    ui.log('Scheduled urgent task in ' + Math.floor(time / 1000) + 'sec');
    urgentData = {
      tid: nextUrgentId,
      urgentAt: nextUrgent.urgentAt,
      timeout: setTimeout(() => {
        urgentBuzz();
        ui.setTask(text);
      }, time),
    };
  }
  ui.setUrgentData(urgentData); // update countdown
  // handle current task (urgent if applicable)
  const text = nextUrgent?.urgentAt && nextUrgent.urgentAt < Date.now() ? nextUrgent.text
    : data.current ? data.current.text
      : 'No current task';
  ui.setTask(text);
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

setInterval(refresh, 30000);

// Attempt to refresh when BT connects
NRF.on('connect', refresh);

// === Init ===
ui.start();
refresh();
Bangle.setUI('clock');
