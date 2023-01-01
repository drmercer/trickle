// trickle.app.js

/*

// Create app manifest:

require("Storage").write("trickle.info",{
  "id":"trickledanmercer",
  "name":"Trickle",
  "src":"trickle.app.js"
});

// Set grant key:

require("Storage").write("trickle.data.json", {
  grantKey: "YOUR_KEY_HERE",
});

*/

Bangle.http.mock_addr = "9c:30:5b:49:f2:82"; // desktop

(function () {
  global.Trickle = global.Trickle || Object.create(null);
  Trickle.timeoutHandles = Trickle.timeoutHandles || Object.create(null);

  // require("Font7x11Numeric7Seg").add(Graphics);

  const Layout = require("Layout");
  const layout = new Layout({
    type: "v",
    pad: 4,
    c: [
      {
        type: "txt",
        font: "6x8:2",
        label: "12:00",
        id: "t_time",
        fillx: 1,
      },
      {
        type: "txt",
        font: "6x8:3",
        label: "Loading...",
        id: "t_task",
        filly: 1,
        fillx: 1,
        wrap: 1,
        col: '#09819f',
      },
      {
        type: "txt",
        font: "6x8",
        label: "Loading...",
        id: "t_log",
        fillx: 1,
      },
    ]
  }, {
    lazy: true,
  })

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
      text: "Fake Task " + new Date().getSeconds(),
    },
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
  * Data comes from /api/task/list endpt
  */
  function update(data) {
    // TODO cache data
    const text = data.current ? data.current.text : 'No current task';
    drawTask(text);
  }

  function drawTask(task) {
    layout.t_task.label = task;
    layout.render();
  }

  function drawTime() {
    // work out how to display the current time
    var d = new Date();
    var h = d.getHours();
    var m = d.getMinutes();
    var s = d.getSeconds();
    var time = String(h).padStart(2, " ") + ":" + String(m).padStart(2,0) + ":" + String(s).padStart(2, 0);
    // Reset the state of the graphics library
    layout.t_time.label = time;
    layout.render();
  }

  // Avoid duplicate intervals
  if (Trickle.timeoutHandles.refresh) {
    clearInterval(Trickle.timeoutHandles.refresh);
  }
  Trickle.timeoutHandles.refresh = setInterval(refresh, 30000);
  if (Trickle.timeoutHandles.drawTime) {
    clearInterval(Trickle.timeoutHandles.drawTime);
  }
  Trickle.timeoutHandles.drawTime = setInterval(drawTime, 1000);

  // === Debugging ===

  // To simulate a response from GB:
  // GB({t:"http",resp:"simulated response",id:"TrickleDataId"});

  // === Init ===
  drawTime();
  // layout.render(); -- called by drawTime()
  refresh();
  Bangle.setUI('clock');
})();
