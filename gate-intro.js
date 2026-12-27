(() => {
  'use strict';
  const root = document.documentElement;
  const url = root.dataset.gateSrc;
  if (!url) return;
  root.removeAttribute('data-gate-src');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (motion.matches || document.hidden || !getComputedStyle(root).getPropertyValue('--gate-intro-ready').trim()) return;
  try { sessionStorage.setItem('deokbae:gate-intro-seen', '1'); } catch { return; }

  const overlay = document.createElement('div');
  overlay.className = 'gate-intro';
  overlay.innerHTML = [
    '<div class="gate-intro-doors" aria-hidden="true">',
    '<div class="gate-intro-leaf gate-intro-left"><img alt="" fetchpriority="high"></div>',
    '<div class="gate-intro-leaf gate-intro-right"><img alt="" fetchpriority="high"></div>',
    '</div>',
    '<div class="gate-seal" aria-hidden="true"></div>',
    '<p class="gate-intro-status" role="status">접속 중…</p>',
    '<button class="gate-intro-skip" type="button" aria-keyshortcuts="Escape">건너뛰기</button>'
  ].join('');
  const skip = overlay.querySelector('.gate-intro-skip');
  const leaves = [...overlay.querySelectorAll('img')];
  const landscape = document.querySelector('.home-hero-art.is-current img');
  const events = new AbortController();
  const options = {signal: events.signal};
  let openTimer, endTimer, frame;
  const isReady = image => image.complete && image.naturalWidth > 0 && image.naturalHeight > 0;
  const ready = async image => {
    if (!image.complete) await new Promise((resolve, reject) => {
      image.addEventListener('load', resolve, options);
      image.addEventListener('error', reject, options);
    });
    if (image.decode) await image.decode();
    if (!isReady(image)) throw new Error('Missing intro image');
  };

  function finish() {
    if (!overlay.isConnected) return;
    clearTimeout(openTimer);
    clearTimeout(endTimer);
    cancelAnimationFrame(frame);
    events.abort();
    overlay.remove();
    root.removeAttribute('data-gate-intro');
    document.dispatchEvent(new Event('deokbae:intro-end'));
  }

  root.setAttribute('data-gate-intro', '');
  document.body.prepend(overlay);
  skip.addEventListener('click', finish, options);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !event.defaultPrevented) {
      event.preventDefault();
      finish();
    }
  }, options);
  document.addEventListener('focusin', e => { if (!overlay.contains(e.target)) finish(); }, options);
  document.addEventListener('visibilitychange', () => { if (document.hidden) finish(); }, options);
  window.addEventListener('pagehide', finish, options);
  motion.addEventListener?.('change', () => { if (motion.matches) finish(); }, options);
  overlay.addEventListener('transitionend', e => {
    if (e.target.classList.contains('gate-intro-left') && e.propertyName === 'transform') finish();
  }, options);

  // A timeout can dismiss the intro, but must never open unpainted doors.
  endTimer = setTimeout(finish, 4000);
  for (const img of leaves) img.src = url;
  const images = [...leaves, landscape].filter(Boolean);
  const doorsReady = Promise.all(leaves.map(ready)).then(() => {
    if (overlay.isConnected) overlay.setAttribute('data-art', '');
  });
  Promise.all([doorsReady, landscape && ready(landscape)]).then(() => {
    if (!overlay.isConnected) return;
    // Start the opening timer from a rendered frame. A slow first paint
    // must not consume the time reserved for the moving leaves.
    frame = requestAnimationFrame(() => {
      openTimer = setTimeout(() => {
        if (!overlay.isConnected || document.hidden || !images.every(isReady)) return finish();
        clearTimeout(endTimer);
        overlay.setAttribute('data-opening', '');
        endTimer = setTimeout(finish, 1200);
      }, 400);
    });
  }).catch(finish);
})();
