(() => {
  'use strict';
  const dialog = document.getElementById('opening');
  const snooze = document.getElementById('opening-snooze');
  const opener = document.querySelector('.opening-open');
  const key = 'deokbae:opening:19-20:v1';
  const period = 2 * 60 * 60 * 1000;

  function show() {
    if (dialog.open) return;
    snooze.checked = false;
    dialog.showModal();
  }

  function announce() {
    for (const store of ['localStorage', 'sessionStorage']) {
      try {
        const remaining = Number(window[store].getItem(key)) - Date.now();
        if (remaining > 0 && remaining <= period) return;
      } catch {}
    }
    show();
  }

  opener.addEventListener('click', show);
  function saveSnooze() {
    if (!snooze.checked) return;
    const until = String(Date.now() + period);
    for (const store of ['localStorage', 'sessionStorage']) {
      try {
        window[store].setItem(key, until);
        break;
      } catch {}
    }
  }
  // Persist before the browser queues the dialog's close event.
  dialog.addEventListener('submit', saveSnooze);
  dialog.addEventListener('cancel', saveSnooze);
  if (document.documentElement.hasAttribute('data-gate-intro')) {
    document.addEventListener('deokbae:intro-end', announce, { once: true });
  } else {
    announce();
  }
})();
