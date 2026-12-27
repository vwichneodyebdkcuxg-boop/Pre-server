(() => {
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const runningAnimations = new WeakMap();

  function turnPage(element, index = 0) {
    if (reducedMotion?.matches || !element.animate) return;
    runningAnimations.get(element)?.cancel();
    const animation = element.animate(
      [{ opacity: 0.72, transform: 'translateY(6px)' }, { opacity: 1, transform: 'translateY(0)' }],
      { duration: 230, delay: Math.min(index, 4) * 14, easing: 'cubic-bezier(.22,.61,.36,1)' },
    );
    runningAnimations.set(element, animation);
  }

  const tabbox = document.querySelector('[data-jr-tabs]');
  if (tabbox) {
    const nav = tabbox.querySelector('nav');
    const tabs = [...nav.querySelectorAll('a')];
    const ids = tabs.map(tab => tab.getAttribute('href').slice(1));
    const panels = ids.map(id => document.getElementById(id));
    let activeIndex = -1;
    nav.setAttribute('role', 'tablist');

    tabs.forEach((tab, index) => {
      tab.setAttribute('role', 'tab');
      tab.setAttribute('aria-controls', ids[index]);
      panels[index].setAttribute('role', 'tabpanel');
      panels[index].setAttribute('aria-labelledby', tab.id);
      panels[index].tabIndex = 0;
    });

    function select(index, focus = false) {
      if (index !== activeIndex) {
        tabs.forEach((tab, i) => {
          const active = i === index;
          tab.setAttribute('aria-selected', String(active));
          tab.tabIndex = active ? 0 : -1;
          panels[i].hidden = !active;
        });
        if (activeIndex !== -1) turnPage(panels[index]);
        activeIndex = index;
      }
      if (focus) tabs[index].focus();
    }

    function sync() {
      const index = ids.indexOf(location.hash.slice(1));
      select(index >= 0 ? index : 0);
    }

    function activate(index, focus = false) {
      const hash = '#' + ids[index];
      if (location.hash !== hash) history.replaceState(null, '', hash);
      select(index, focus);
    }

    tabs.forEach((tab, index) => {
      tab.addEventListener('click', event => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        activate(index);
      });
      tab.addEventListener('keydown', event => {
        if (event.key === ' ') {
          event.preventDefault();
          activate(index);
          return;
        }
        const target = {
          ArrowRight: (index + 1) % tabs.length,
          ArrowLeft: (index + tabs.length - 1) % tabs.length,
          Home: 0,
          End: tabs.length - 1,
        }[event.key];
        if (target === undefined) return;
        event.preventDefault();
        activate(target, true);
      });
    });

    window.addEventListener('hashchange', sync);
    sync();
  }

  for (const group of document.querySelectorAll('[data-jr-filter]')) {
    const buttons = [...group.querySelectorAll('[data-jr-choice]')];
    const items = [...group.querySelectorAll('[data-jr-item]')];
    const count = group.querySelector('[data-jr-count]');
    let selectedChoice;

    function filter(choice) {
      if (selectedChoice === choice) return;
      let total = 0;
      for (const item of items) {
        item.hidden = choice !== 'all' && item.dataset.jrItem !== choice;
        if (!item.hidden) {
          if (selectedChoice !== undefined) turnPage(item, total);
          total++;
        }
      }
      for (const button of buttons) {
        button.setAttribute('aria-pressed', String(choice === button.dataset.jrChoice));
      }
      count.textContent = total + '개 기록';
      selectedChoice = choice;
    }

    buttons.forEach(button => button.addEventListener('click', () => filter(button.dataset.jrChoice)));

    function sync() {
      const match = items.find(item => '#' + item.id === location.hash);
      if (match) {
        filter(match.dataset.jrItem);
        match.open = true;
      } else if (selectedChoice === undefined) {
        filter('all');
      }
    }

    window.addEventListener('hashchange', sync);
    sync();
  }
})();
