(() => {
  'use strict';

  const options = document.querySelector('.home-route-options');
  const detail = document.querySelector('#home-route-detail');
  if (!options || !detail) return;

  const tabs = Array.from(options.querySelectorAll('[data-route]'));
  const name = document.querySelector('#home-route-name');
  const meta = document.querySelector('#home-route-meta');
  const note = document.querySelector('#home-route-note');
  const link = document.querySelector('#home-route-link');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let active = -1;
  let animation;

  function select(index, focus = false) {
    const tab = tabs[index];
    if (index !== active) {
      active = index;
      for (const option of tabs) {
        const selected = option === tab;
        option.setAttribute('aria-selected', String(selected));
        option.tabIndex = selected ? 0 : -1;
      }
      name.textContent = tab.dataset.route;
      meta.textContent = tab.dataset.kind + ' · 권장 레벨 ' + tab.dataset.level;
      note.textContent = tab.dataset.note;
      link.href = tab.href;
      detail.setAttribute('aria-labelledby', tab.id);
      detail.hidden = false;
      animation?.cancel();
      if (!reducedMotion.matches && detail.animate) {
        animation = detail.animate(
          [{ opacity: .65, transform: 'translateX(5px)' }, { opacity: 1, transform: 'none' }],
          { duration: 170, easing: 'ease-out' }
        );
      }
    }
    if (focus) tab.focus();
  }

  options.setAttribute('role', 'tablist');
  detail.setAttribute('role', 'tabpanel');
  for (const [index, tab] of tabs.entries()) {
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', detail.id);
    tab.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      select(index);
    });
    tab.addEventListener('keydown', (event) => {
      let target;
      if (event.key === 'ArrowRight') target = (index + 1) % tabs.length;
      else if (event.key === 'ArrowLeft') target = (index + tabs.length - 1) % tabs.length;
      else if (event.key === 'Home') target = 0;
      else if (event.key === 'End') target = tabs.length - 1;
      else if (event.key === ' ') target = index;
      else return;
      event.preventDefault();
      select(target, true);
    });
  }
  select(0);
})();
