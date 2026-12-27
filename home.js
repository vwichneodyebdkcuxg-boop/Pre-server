(() => {
  'use strict';
  const dialog = document.getElementById('renew');
  const trigger = document.querySelector('.renew-open');
  const key = 'deokbae:renew-notice:1';
  const hideKey = key + ':hide-date';
  // Follow the visitor's calendar day, including timezone and DST changes.
  function localDay() {
    const date = new Date();
    return [date.getFullYear(), date.getMonth()+1, date.getDate()].join('-');
  }
  function showNotice() {
    if (!dialog.open) dialog.showModal();
  }
  if (dialog?.showModal) {
    trigger.addEventListener('click', showNotice);
    // Only an explicit choice persists across tabs. Escape never repeats a previous choice.
    dialog.querySelector('form').addEventListener('submit', event => {
      if (event.submitter?.value !== 'today') return;
      try { localStorage.setItem(hideKey, localDay()); } catch {}
    });
    dialog.addEventListener('close', () => {
      try { sessionStorage.setItem(key, localDay()); } catch {}
    });
    const today = localDay();
    let seen = false;
    try { seen = localStorage.getItem(hideKey) === today; } catch {}
    try { seen ||= sessionStorage.getItem(key) === today; } catch {}
    if (!seen) {
      if (document.documentElement.hasAttribute('data-gate-intro')) {
        document.addEventListener('deokbae:intro-end', showNotice, { once: true });
      } else showNotice();
    }
  } else {
    trigger?.addEventListener('click', () => alert('홈페이지 리뉴얼 공사 중입니다. 아이템 정보와 인챈트, 합성 정보는 실제 게임과 무관합니다.'));
  }

  const wilds = document.getElementById('routes');
  const copy = document.getElementById('field-description');
  const menu = wilds.querySelector('.field-options');
  const tabs = [...menu.querySelectorAll('[data-key]')];
  const panels = [...wilds.querySelectorAll('.wilds-art picture')];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const move = i => (i + tabs.length) % tabs.length;
  let selected = 0;
  let request = 0;
  async function choose(index, focus = false) {
    const tab = tabs[index];
    const info = tab.dataset;
    const id = ++request;
    selected = index;
    for (const entry of tabs) {
      entry.setAttribute('aria-selected', String(entry === tab));
      entry.tabIndex = entry === tab ? 0 : -1;
    }
    if (focus) tab.focus({preventScroll: true});
    copy.setAttribute('aria-labelledby', tab.id);
    copy.querySelector('[data-geo]').textContent = info.geo;
    copy.querySelector('[data-lv]').textContent = info.level;
    copy.querySelector('h3').textContent = tab.textContent.trim();
    const [line, next] = info.note.split('|');
    copy.querySelector('p').replaceChildren(line, document.createElement('br'), next);
    copy.querySelector('a').href = tab.href;
    wilds.dataset.land = info.key;
    if (!motion.matches && copy.animate) {
      copy.animate([{opacity:.42, transform:'translateY(10px)'}, {opacity:1, transform:'none'}],
        {duration:460, easing:'cubic-bezier(.22,.66,.28,1)'});
    }
    const image = panels[index].querySelector('img');
    image.loading = 'eager';
    try { await image.decode?.(); } catch {}
    if (id !== request) return;
    panels.forEach((panel, i) => panel.classList.toggle('lit', i === index && image.naturalWidth > 0));
  }
  menu.setAttribute('role','tablist');
  copy.setAttribute('role','tabpanel');
  copy.setAttribute('aria-labelledby', tabs[0].id);
  tabs.forEach((tab, i) => {
    tab.setAttribute('role','tab');
    tab.setAttribute('aria-controls', copy.id);
    tab.setAttribute('aria-selected', String(i === 0));
    tab.tabIndex = i === 0 ? 0 : -1;
    tab.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      choose(i);
    });
    tab.addEventListener('keydown', event => {
      const keys = {ArrowLeft: move(i-1), ArrowRight: move(i+1), Home:0, End:tabs.length-1, ' ':i};
      if (!(event.key in keys)) return;
      event.preventDefault();
      choose(keys[event.key], true);
    });
  });
  for (const button of wilds.querySelectorAll('[data-step]')) {
    button.hidden = false;
    button.addEventListener('click', () => choose(move(selected + Number(button.dataset.step))));
  }
  let start;
  wilds.addEventListener('touchstart', e => {
    start = e.touches.length === 1 ? e.touches[0] : null;
  }, {passive:true});
  wilds.addEventListener('touchend', e => {
    if (!start) return;
    const dx = e.changedTouches[0].clientX - start.clientX;
    const dy = e.changedTouches[0].clientY - start.clientY;
    start = null;
    if (Math.abs(dx) > Math.max(48, 1.6*Math.abs(dy))) choose(move(selected + (dx < 0 ? 1 : -1)));
  }, {passive:true});
  if (motion.matches || !('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    entry.target.classList.toggle('in-view', entry.isIntersecting);
  }));
  for (const section of [document.querySelector('.home-hero'), wilds]) {
    const sparks = document.createElement('div');
    sparks.className = 'sparks';
    sparks.setAttribute('aria-hidden','true');
    for (let n=0; n<21; n++) {
      const spark = document.createElement('i');
      spark.style.left = (n*37%100) + '%';
      spark.style.top = (30+n*19%70) + '%';
      spark.style.animationDelay = -(n*2.36) + 's';
      spark.style.animationDuration = (6+n%6) + 's';
      sparks.append(spark);
    }
    section.append(sparks);
    observer.observe(section);
  }
})();
