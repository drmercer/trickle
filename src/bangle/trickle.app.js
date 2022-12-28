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

(function () {
  global.Trickle = global.Trickle || Object.create(null);
  Trickle.timeoutHandles = Trickle.timeoutHandles || Object.create(null);

  require("Font7x11Numeric7Seg").add(Graphics);
  g.clear();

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

  function log(text) {
    console.log(text);
    g.reset();
    g.setFontAlign(-1,1);
    g.drawString(text + " ".repeat(20), 5, g.getHeight() - 5, true);
  }

  let fakeData;
  function refresh() {
    let dataPromise;
    log("Refreshing Trickle data");
    if (fakeData) {
      log("Using fake data");
      dataPromise = Promise.resolve(fakeData);
    } else {
      dataPromise = Bangle.http(URL, {
        id: "TrickleDataId",
        timeout: 10000,
      }).then(res => JSON.parse(res.resp));
    }
    return dataPromise.then((data) => {
      log("Success, drawing task");
      update(data);
    }, (err) => {
      log("Trickle data err :( " + err);
    });
  }

  /**
  * Data comes from /api/task/list endpt
  */
  function update(data) {
    // TODO update display
    // TODO cache data
    g.reset();
    const text = data.current ? data.current.text : 'No current task';
    drawTask(text);
  }

  function pad(text, count) {
    const pad = " ".repeat(count || 5);
    return pad + text + pad;
  }

  function drawTask(task) {
    g.setFontAlign(0,0); // center font
    g.setFont("6x8",2);
    g.drawString(pad(task), g.getWidth()/2, g.getHeight()/2, true);
  }

  function drawTime() {
    // work out how to display the current time
    var d = new Date();
    var h = d.getHours();
    var m = d.getMinutes();
    var s = d.getSeconds();
    var time = String(h).padStart(2, " ") + ":" + String(m).padStart(2,0) + ":" + String(s).padStart(2, 0);
    // Reset the state of the graphics library
    g.reset();
    // draw the current time (4x size 7 segment)
    g.setFont("7x11Numeric7Seg",2);
    g.setFontAlign(0,-1); // align center top
    g.drawString(pad(time, 1), g.getWidth()/2, 10, true /*clear background*/);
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

  global.Trickle.fakeData = () => {
    fakeData = {
      current: {
        text: "Fake Task " + new Date().getSeconds(),
      },
    };
    refresh();
  };

  function debug(dir) {
    if (dir === -1) {
      fakeData = undefined;
      log("Cleared fake data");
    } else {
      Trickle.fakeData();
    }
  }

  // === Init ===
  refresh();
  drawTime();
  Bangle.setUI('clockupdown', debug);
})();
