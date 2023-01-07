// trickle.app.js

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

// From httpmock.js
{
  const http = Bangle.http && Bangle.http.bind(Bangle);
  if (!http) {
    console.log("WARNING: android integration is not installed! Mocking all http requests.");
  }
  Bangle.http = (url, opts) => {
    if (Bangle.http.isMocking()) {
      const res = Bangle.http.mocks[url] || "mocked";
      return Promise.resolve({ t: "http", resp: res, id: opts && opts.id || "mocked" });
    } else {
      return http(url, opts);
    }
  };
  Bangle.http.isMocking = () => {
    const addr = NRF.getSecurityStatus().connected_addr || "";
    const mock_addr = Bangle.http.mock_addr;
    return !http || (mock_addr && addr.includes(mock_addr));
  };
  Bangle.http.mocks = Object.create(null);
}
// end httpmock.js

Bangle.http.mock_addr = "9c:30:5b:49:f2:82"; // Dan's desktop

(function () {
  global.Trickle = global.Trickle || Object.create(null);
  Trickle.timeoutHandles = Trickle.timeoutHandles || Object.create(null);

  require("Font7x11Numeric7Seg").add(Graphics);
  require("Font8x12").add(Graphics);

  const Layout = require("Layout");
  const layout = new Layout({
    type: "v",
    c: [
      {
        type: "h",
        fillx: 1,
        c: [
          {
            type: "txt",
            font: "7x11Numeric7Seg:2",
            label: "12:00",
            id: "t_time",
            pad: 8,
            width: 70,
          },
          { // spacer
            fillx: 1,
          },
          {
            type: "txt",
            font: "7x11Numeric7Seg:2",
            label: "",
            id: "t_cdown",
            col: "#800",
            pad: 8,
            width: 70,
          },
        ],
      },
      {
        type: "txt",
        font: "8x12:2",
        label: "", // empty while loading
        id: "t_task",
        filly: 1,
        fillx: 1,
        pad: 4,
        wrap: 1,
        col: '#09819f',
      },
      {
        type: "txt",
        font: "4x6",
        label: "Loading...",
        id: "t_log",
        pad: 4,
        fillx: 1,
      },
      { // padding at bottom for system errors
        height: 10,
        fillx: 1,
      },
    ]
  }, {
    lazy: true,
  });

  function log(text) {
    console.log(text);
    layout.t_log.label = text;
    layout.render();
  }

  function loadSettings() {
    const data = require("Storage").read("trickle.data.json");
    if (data) {
      return JSON.parse(data);
    } else {
      return {
        grantKey: Bangle.http.isMocking() ? "mock" : undefined,
      };
    }
  }
  const grantKey = loadSettings().grantKey;

  if (!grantKey) {
    log("No grant key set!");
    return;
  }

  const URL = "https://trickle.danmercer.net/api/task/list?grant=" + grantKey;
  const bootTime = Date.now();
  const fakeUrgentAt = bootTime + 3 * 60000;
  Bangle.http.mocks[URL] = JSON.stringify({
    current: {
      text: "Fake Task " + new Date().getSeconds() + " " + URL,
      _id: {
        $id: "faketask|1234",
      },
    },
    scheduled: [
      {
        text: "Fake Urgent Task",
        urgentAt: fakeUrgentAt,
        _id: {
          $id: "faketask|56789",
        },
      }
    ],
  });

  function refresh() {
    log("Refreshing Trickle data");
    return Bangle
      .http(URL, { timeout: 10000 })
      .then(res => {
        console.log("trickle res", res);
        return JSON.parse(res.resp);
      })
      .then((data) => {
        log("Success, drawing task");
        update(data);
      }, (err) => {
        console.log(err);
        log("Trickle data err :( " + err);
      });
  }

  /**
   * {timeout: handle, tid: string, urgentAt: number}
   */
  let urgentData;

  /**
  * Data comes from /api/task/list endpt
  */
  function update(data) {
    // TODO cache data
    // hande urgent tasks
    const nextUrgent = data.scheduled && data.scheduled[0];
    const nextUrgentId = nextUrgent && nextUrgent._id.$id;
    if (urgentData && urgentData.tid !== nextUrgentId) {
      // clean up old urgentData
      clearTimeout(urgentData.timeout);
      urgentData = undefined;
      log("Cleaned up old urgentData");
    }
    if (nextUrgent && nextUrgent.urgentAt > Date.now() && nextUrgentId !== (urgentData && urgentData.tid)) {
      // urgent task changed, schedule handler for urgent task
      const time = nextUrgent.urgentAt - Date.now();
      const text = stripLink(nextUrgent.text);
      log('Scheduled urgent task in ' + Math.floor(time / 1000) + 'sec');
      urgentData = {
        tid: nextUrgentId,
        urgentAt: nextUrgent.urgentAt,
        timeout: setTimeout(() => {
          urgentBuzz();
          drawTask(text);
        }, time),
      };
    }
    drawTime(); // update countdown
    // handle current task (urgent if applicable)
    const text = nextUrgent && nextUrgent.urgentAt < Date.now() ? nextUrgent.text
      : data.current ? data.current.text
        : 'No current task';
    drawTask(text);
  }

  function delay(ms) {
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

  function stripLink(task) {
    // Based on taskLink() in Trickle source, but string.replace() is not available :(
    // The regex syntax is also more limited :cry: - e.g. `?` is not supported
    const res = /https:\/\/\S+/.exec(task);
    if (res) {
      return task.substring(0, res.index).trim() + ' ' + task.substring(res.index + res[0].length);
    } else {
      return task;
    }
  }

  function drawTask(task) {
    task = stripLink(task);
    if (layout.t_task.label !== task) {
      layout.t_task.label = task;
      layout.render();
    }
  }

  function drawTime() {
    var d = new Date();
    const minutes = urgentData ? Math.ceil((urgentData.urgentAt - d.getTime()) / 60000) : 0;
    const countdown = (minutes && minutes <= 120) ? String(minutes) : "";
    layout.t_time.label = require("locale").time(d, 1);
    layout.t_cdown.label = countdown;
    layout.render();
  }

  function drawTimeEachMinute() {
    // redraw at top of next minute (called first in case drawTime() throws for some reason)
    setTimeout(drawTimeEachMinute, 60000 - Date.now() % 60000);
    drawTime();
  }

  setInterval(refresh, 30000);

  // Attempt to refresh when BT connects
  NRF.on('connect', refresh);

  // === Init ===
  g.clear();
  drawTimeEachMinute();
  // layout.render(); -- not needed, called by drawTime()
  refresh();
  Bangle.setUI('clock');

  global.Trickle = global.Trickle || {};
  Trickle.sync = refresh;
})();
