(() => {
  'use strict';

  const root = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const hero = document.querySelector('.home-hero, .atlas-hero, .jr-intro');
  const art = hero?.querySelector('picture img, .jr-art, .atlas-hero-art');
  if (hero && art) {
    hero.classList.add('motion-hero');
    const finishArt = () => {
      hero.dataset.art = art.naturalWidth ? 'ready' : 'fallback';
    };
    if (art.complete) {
      finishArt();
    } else {
      const indicator = document.createElement('span');
      indicator.className = 'art-progress';
      indicator.setAttribute('aria-hidden', 'true');
      hero.append(indicator);
      hero.dataset.art = 'loading';
      art.addEventListener('load', finishArt, { once: true });
      art.addEventListener('error', finishArt, { once: true });
    }
  }

  if (!reduceMotion.matches && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('has-entered');
        observer.unobserve(entry.target);
      }
    }, { threshold: 0.12 });
    document.querySelectorAll('[data-reveal]').forEach((section) => {
      // Leave the content currently on screen in place.
      if (section.getBoundingClientRect().top >= window.innerHeight) observer.observe(section);
    });
  }

  const progress = document.createElement('div');
  progress.className = 'site-progress';
  progress.setAttribute('aria-hidden', 'true');
  document.body.prepend(progress);
  const pages = new Set(['index.html', 'guide.html', 'archive.html', 'atlas.html', 'schedule.html', 'item.html', 'enchant.html', 'resources.html']);
  let delay;
  let reset;

  function clearProgress() {
    window.clearTimeout(delay);
    window.clearTimeout(reset);
    root.removeAttribute('data-navigating');
  }

  document.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest?.('a[href]');
    if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
    const destination = new URL(link.href);
    if (destination.origin !== location.origin || destination.pathname === location.pathname) return;
    if (!pages.has(destination.pathname.split('/').pop())) return;

    clearProgress();
    // Native navigation starts immediately. Surface progress only if waiting.
    delay = window.setTimeout(() => { root.dataset.navigating = 'true'; }, 140);
    reset = window.setTimeout(clearProgress, 10000);
  });

  window.addEventListener('pagehide', clearProgress);
  window.addEventListener('pageshow', clearProgress);
})();
