console.log('%ctricklescript.js loading!', 'color: blue; font-weight: bold;');

window.addEventListener('message', (e) => {
  if (e.data?.type === '_CurrentTask') {
    console.log('Current task:', e.data?.task?.text);
  }
});
