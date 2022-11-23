console.log("Content Trickle script! " + new Date())

window.onmessage = (e) => {
  if (String(e.data.type).startsWith('FakeNotification')) {
    console.log("INTERCEPTED EVENT:", e.data);
  }
}
