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

Bangle.http.mock_addr = "9c:30:5b:49:f2:82"; // Dan's desktop

(function () {
  global.Trickle = global.Trickle || Object.create(null);
  Trickle.timeoutHandles = Trickle.timeoutHandles || Object.create(null);

  require("Font7x11Numeric7Seg").add(Graphics);
  require("Font8x12").add(Graphics);

  const Layout = require("Layout");
  const layout = new Layout({
    type: "v",
    pad: 4,
    c: [
      {
        type: "txt",
        font: "7x11Numeric7Seg:2",
        label: "12:00",
        id: "t_time",
        fillx: 1,
      },
      {
        type: "txt",
        font: "8x12:2",
        label: "", // empty while loading
        id: "t_task",
        filly: 1,
        fillx: 1,
        wrap: 1,
        col: '#09819f',
      },
      {
        type: "txt",
        font: "4x6",
        label: "Loading...",
        id: "t_log",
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
      return {};
    }
  }
  const grantKey = loadSettings().grantKey;

  if (!grantKey) {
    log("No grant key set!");
    return;
  }

  const URL = "https://trickle.danmercer.net/api/task/list?grant=" + grantKey;
  Bangle.http.mocks[URL] = JSON.stringify({
    current: {
      text: "Fake Task " + new Date().getSeconds() + " " + URL,
    },
  });

  function refresh() {
    log("Refreshing Trickle data");
    return Bangle
      .http(URL, { timeout: 10_000 })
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
  * Data comes from /api/task/list endpt
  */
  function update(data) {
    // TODO cache data
    const text = data.current ? data.current.text : 'No current task';
    drawTask(text);
  }

  function drawTask(task) {
    // Based on taskLink() in Trickle source, but string.replace() is not available :(
    // The regex syntax is also more limited :cry: - e.g. `?` is not supported
    const res = /https:\/\/\S+/.exec(task);
    if (res) {
      task = task.substring(0, res.index).trim() + ' ' + task.substring(res.index + res[0].length);
    }
    if (layout.t_task.label !== task) {
      layout.t_task.label = task;
      layout.render();
    }
  }

  function drawTime() {
    var d = new Date();
    layout.t_time.label = require("locale").time(d, 1);
    layout.render();
  }

  function drawTimeEachMinute() {
    // redraw at top of next minute (called first in case drawTime() throws for some reason)
    setTimeout(drawTimeEachMinute, 60_000 - Date.now() % 60_000);
    drawTime();
  }

  setInterval(refresh, 30_000);

  // Attempt to refresh when BT connects
  NRF.on('connect', refresh);

  // === Init ===
  g.clear();
  drawTimeEachMinute();
  // layout.render(); -- not needed, called by drawTime()
  refresh();
  Bangle.setUI('clock');
})();
