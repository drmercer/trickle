console.log('Content Trickle script! ' + new Date());

window.onmessage = (e) => {
  if (String(e.data.type).startsWith('FakeNotification')) {
    console.log('INTERCEPTED EVENT:', e.data);
  }
};

const iframe = document.createElement('iframe');
iframe.style.border = 'none';
iframe.style.width = '100%';
iframe.style.height = '100%';
iframe.src = chrome.runtime.getURL('src/screenedsite.html');

const dialog = document.createElement('dialog');
dialog.style.position = 'fixed';
dialog.style.inset = '0';
dialog.style.width = 'auto';
dialog.style.height = 'auto';
dialog.style.maxWidth = 'none';
dialog.style.maxHeight = 'none';
dialog.style.appearance = 'none';
dialog.style.border = 'none';
dialog.style.margin = '0';
dialog.style.padding = '0';
dialog.style.overflow = 'hidden';
dialog.appendChild(iframe);
document.body.appendChild(dialog);

dialog.showModal();
