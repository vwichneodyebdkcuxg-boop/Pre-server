(() => {
  'use strict';

  const hero = document.querySelector('.home-hero');
  const controls = hero?.querySelector('.home-banner-controls');
  const stage = hero?.querySelector('.home-burn-stage');
  if (!hero || !controls || !stage) return;

  const root = document.documentElement;
  const title = stage.querySelector('.home-burn-title');
  const poster = stage.querySelector('.home-burn-poster');
  const posterImage = poster?.querySelector('img');
  const sections = [title, poster];
  const buttons = [...controls.querySelectorAll('button[data-banner-index]')];
  const pictures = [...hero.querySelectorAll('picture[data-banner-slide]')];
  const slides = pictures.map(picture => ({
    picture,
    image: picture.querySelector('img'),
    button: buttons.find(button => button.dataset.bannerIndex === picture.dataset.bannerSlide)
  }));
  if (!title || !posterImage || slides.length !== 2 || slides.some(({image, button}) => !image || !button)) return;

  const status = hero.querySelector('#home-banner-status');
  const interactionZones = [stage, hero.querySelector('.home-actions')].filter(Boolean);
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const fire = window.createDeokbaeFire?.(stage);
  if (fire) stage.setAttribute('data-burn-fx', '');
  const unavailable = new Set();
  const hovered = new Set();
  const introAttribute = 'data-gate-intro';
  const displayTime = 8000;
  let active = 0;
  let pinned = false;
  let inView = !('IntersectionObserver' in window);
  let busy = false;
  let queued = null;
  let timer;

  function canRotate() {
    return !pinned && !motion.matches && !root.hasAttribute(introAttribute) && inView
      && !document.querySelector("#renew[open]") && !hovered.size && !hero.contains(document.activeElement) && !document.hidden && !unavailable.size;
  }

  function schedule() {
    window.clearTimeout(timer);
    if (!busy && canRotate()) timer = window.setTimeout(() => select(1 - active), displayTime);
  }

  function render() {
    stage.dataset.mode = active === 0 ? 'title' : 'poster';
    for (const [index, { picture, button }] of slides.entries()) {
      picture.classList.toggle('is-current', index === active);
      button.setAttribute('aria-pressed', String(index === active));
      button.disabled = unavailable.has(index);
    }
  }

  async function imageReady(image) {
    if (!image.complete) {
      image.loading = 'eager';
      await new Promise(resolve => {
        function finish() {
          image.removeEventListener('load', finish);
          image.removeEventListener('error', finish);
          resolve();
        }
        image.addEventListener('load', finish);
        image.addEventListener('error', finish);
        if (image.complete) finish();
      });
    }
    if (!image.naturalWidth) return false;
    try { await image.decode?.(); } catch {}
    return image.naturalWidth > 0;
  }

  async function burn(section, direction) {
    if (!fire || motion.matches || !inView || document.hidden) return;
    try {
      await fire.play(section, direction);
    } catch {
      fire.clear(section);
    }
  }

  function finish() {
    busy = false;
    if (queued !== null) {
      const next = queued;
      queued = null;
      select(next, true);
    } else {
      schedule();
    }
  }

  async function select(index, manual = false) {
    const slide = slides[index];
    if (!slide || unavailable.has(index)) return;
    // A chosen scene stays in view for reading until the page is revisited.
    if (manual) pinned = true;
    if (busy) {
      if (manual) queued = index;
      return;
    }
    if (index === active) {
      schedule();
      return;
    }

    busy = true;
    schedule();
    try {
      const images = index === 1 ? [slide.image, posterImage] : [slide.image];
      const ready = (await Promise.all(images.map(imageReady))).every(Boolean);
      if (!ready) {
        unavailable.add(index);
        render();
        if (manual && status) status.textContent = '이 배너 이미지를 불러오지 못했습니다.';
        return;
      }
      if (!manual && !canRotate()) return;

      const previous = sections[active];
      await burn(previous, 'out');
      active = index;
      render();
      fire?.clear(previous);
      await burn(sections[active], 'in');
      if (manual && status) status.textContent = slide.button.textContent.trim() + ' 배너를 표시했습니다.';
    } finally {
      finish();
    }
  }

  for (const [index, slide] of slides.entries()) {
    slide.button.addEventListener('click', () => select(index, true));
  }
  for (const zone of interactionZones) {
    zone.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'touch') hovered.add(zone);
      schedule();
    });
    zone.addEventListener('pointerleave', () => {
      hovered.delete(zone);
      schedule();
    });
  }
  hero.addEventListener('focusin', schedule);
  hero.addEventListener('focusout', () => queueMicrotask(schedule));
  document.addEventListener('visibilitychange', schedule);
  motion.addEventListener('change', schedule);

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting && entry.intersectionRatio >= .26;
      schedule();
    }, { threshold: [.26] }).observe(hero);
  }

  document.querySelector('#renew')?.addEventListener('close', schedule);
  async function enter() {
    const notice = document.querySelector('#renew');
    if (notice?.open) {
      notice.addEventListener('close', enter, {once: true});
      return;
    }
    busy = true;
    const frame = stage.getBoundingClientRect();
    if (frame.top < window.innerHeight && frame.bottom > 0 && !motion.matches && !document.hidden) {
      try { await fire?.play(title, 'in'); } catch { fire?.clear(title); }
    }
    finish();
  }

  render();
  controls.hidden = false;
  if (root.hasAttribute(introAttribute)) {
    document.addEventListener('deokbae:intro-end', enter, { once: true });
  } else {
    enter();
  }
})();
