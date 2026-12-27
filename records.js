(() => {
  'use strict';
  const lookup = document.getElementById('lookup');
  const search = document.getElementById('query');
  const player = document.getElementById('class-filter');
  const reset = lookup.querySelector('.reset');
  const matchCount = lookup.querySelector('.match-count');
  const buttons = [...lookup.querySelectorAll('[data-scope]')];
  const blank = document.querySelector('.no-match');
  const backTop = document.querySelector('.back-top');
  const normalize = text => text.normalize('NFKC').toLowerCase().replace(/\s+/g, '').replace(/인첸/g,'인챈').replace(/악세/g,'액세');
  const groups = [...document.querySelectorAll('[data-group]')].map(group => ({
    element: group,
    key: group.dataset.group,
    sheets: [...group.querySelectorAll('.sheet')].map(sheet => {
      const header = [...sheet.querySelectorAll('th')].map(cell => cell.textContent);
      const title = [group.dataset.label,group.querySelector('h2').textContent,sheet.querySelector('h2,h3').textContent];
      const classIndex = header.indexOf('클래스');
      return {
        element: sheet,
        rows: [...sheet.querySelectorAll('tbody tr')].map(row => ({
          element: row,
          roles: row.cells[classIndex]?.textContent || '',
          content: [...title,...Array.from(row.cells, td => td.textContent)].map(normalize)
        }))
      };
    })
  }));
  let scope = 'all';
  function paint() {
    const terms = search.value.trim().split(/[\s,，]+/).filter(Boolean).map(normalize);
    if (player) {
      player.disabled = ['doll','rare','eye'].includes(scope);
      if (player.disabled) player.value = '';
    }
    const role = player?.value || '';
    let count = 0;
    for (const group of groups) {
      let visible = 0;
      if (scope === 'all' || scope === group.key) {
        for (const sheet of group.sheets) {
          let matches = 0;
          for (const row of sheet.rows) {
            const ok = (!role || row.roles === '올' || row.roles.includes(role)) &&
              terms.every(term => row.content.some(field => field.includes(term)));
            row.element.hidden = !ok;
            if (ok) matches++;
          }
          sheet.element.hidden = !matches;
          visible += matches;
        }
      }
      group.element.hidden = !visible;
      count += visible;
    }
    for (const btn of buttons) btn.setAttribute('aria-pressed', String(btn.dataset.scope === scope));
    matchCount.textContent = '검색 결과 ' + count + '건';
    reset.disabled = !search.value && !role && scope === 'all';
    blank.hidden = count > 0;
  }

  function update(method) {
    paint();
    const url = new URL(location.href);
    for (const [key, value] of [['type',scope === 'all' ? '' : scope],['q',search.value.trim()],['class',player?.value]]) {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    url.hash = '';
    try { if (url.href !== location.href) history[method](null, '', url); } catch {}
  }
  function restore() {
    const params = new URLSearchParams(location.search);
    scope = buttons.find(btn => btn.dataset.scope === params.get('type'))?.dataset.scope || 'all';
    search.value = (params.get('q') || '').slice(0,80);
    if (player) player.value = [...player.options].find(o => o.value === params.get('class'))?.value || '';
    paint();
  }
  function clear(e) {
    e.preventDefault();
    scope = 'all';
    search.value = '';
    if (player) player.value = '';
    update('pushState');
    search.focus();
  }
  for (const button of buttons) button.addEventListener('click', () => {
    scope = button.dataset.scope;
    if (player && ['doll','rare','eye'].includes(scope)) player.value = '';
    update('pushState');
  });
  search.addEventListener('input', e => { if (!e.isComposing) update('replaceState'); });
  search.addEventListener('compositionend', () => update('replaceState'));
  player?.addEventListener('change', () => update('pushState'));
  lookup.addEventListener('submit', e => { e.preventDefault(); update('replaceState'); search.blur(); });
  lookup.addEventListener('reset', clear);
  blank.querySelector('button').addEventListener('click', clear);
  window.addEventListener('popstate', restore);
  window.addEventListener('pageshow', restore);
  restore();
  lookup.hidden = false;

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      backTop.hidden = entry.isIntersecting || entry.boundingClientRect.top > 0;
    }).observe(lookup);
  }
})();
