(() => {
  'use strict';
  const id = 'deokbae:renew:2h:v1';
  const period = 2 * 60 * 60 * 1000;
  const root = document.documentElement;
  const panel = document.createElement('aside');
  panel.id = 'renew';
  panel.hidden = true;
  panel.tabIndex = -1;
  panel.setAttribute('aria-labelledby','renew-title');
  panel.setAttribute('aria-describedby','renew-desc');
  panel.innerHTML = `
    <div class="renew-brand"><img src="crest.svg" width="31" height="33" alt="">2.0 덕배서버 공지</div>
    <button type="button" class="renew-x" aria-label="공지 닫기">
      <svg width="20" height="20" aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path d="m4 4 16 16M20 4 4 20"/></svg>
    </button>
    <h2 id="renew-title">홈페이지 리뉴얼 공사 중입니다.</h2>
    <p id="renew-desc"><strong>아이템 정보와 인챈트, 합성 정보</strong>는 <br>실제 게임과 무관합니다.</p>
    <div class="renew-actions">
      <label><input type="checkbox">2시간 동안 보지 않기</label>
      <button class="btn btn-ghost" type="button">확인</button>
    </div>`;
  const bell = document.createElement('button');
  bell.className = 'renew-bell';
  bell.type = 'button';
  bell.hidden = true;
  bell.setAttribute('aria-controls','renew');
  bell.setAttribute('aria-label','공지 다시 열기');
  bell.textContent = '공지';
  document.body.append(panel, bell);
  const checkbox = panel.querySelector('input');
  const ok = panel.querySelector('.btn');
  let until = 0, timer, lastOpener, memoryOnly = false;
  const updateSize = () => {
    const height = panel.hidden ? 0 : panel.offsetHeight;
    root.style.setProperty('--notice-height', height + 'px');
  };
  function readExpiry() {
    if (memoryOnly) return until;
    let latest = 0, readable = false;
    for (const storage of ['localStorage','sessionStorage']) {
      try {
        latest = Math.max(latest, Number(window[storage].getItem(id)) || 0);
        readable = true;
      } catch {}
    }
    return readable ? latest : until;
  }
  function writeExpiry() {
    for (const storage of ['localStorage','sessionStorage']) {
      try { window[storage].setItem(id, String(until)); return; } catch {}
    }
    memoryOnly = true;
  }
  function render(open) {
    panel.hidden = !open;
    bell.hidden = open || until > Date.now();
    if (open) {
      checkbox.checked = false;
      ok.textContent = '확인';
    }
    updateSize();
  }
  function refresh() {
    clearTimeout(timer);
    until = readExpiry();
    const left = until - Date.now();
    if (left > 0 && left <= period) {
      render(false);
      timer = setTimeout(refresh, left+30);
    } else if (!root.hasAttribute('data-gate-intro')) {
      until = 0;
      render(true);
    }
  }
  function dismiss() {
    const focusInside = panel.contains(document.activeElement);
    if (checkbox.checked) {
      until = Date.now()+period;
      writeExpiry();
      clearTimeout(timer);
      timer = setTimeout(refresh,period+30);
    }
    render(false);
    if (focusInside) {
      const target = lastOpener && !lastOpener.hidden ? lastOpener :
        (!bell.hidden ? bell : document.querySelector('main'));
      target?.focus({preventScroll:true});
    }
    lastOpener = null;
  }
  function reopen(e) {
    lastOpener = e.currentTarget;
    render(true);
    panel.focus({preventScroll:true});
  }
  checkbox.addEventListener('change', () => {ok.textContent = checkbox.checked ? '숨기기' : '확인';});
  panel.querySelector('.renew-x').addEventListener('click', dismiss);
  ok.addEventListener('click', dismiss);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !e.defaultPrevented && !panel.hidden && !document.querySelector('dialog[open]')) {
      e.preventDefault();
      dismiss();
    }
  });
  bell.addEventListener('click', reopen);
  document.querySelector('.renew-open')?.addEventListener('click', reopen);
  if ('ResizeObserver' in window) new ResizeObserver(updateSize).observe(panel);
  window.addEventListener('storage', e => { if (e.key === id || e.key === null) refresh(); });
  window.addEventListener('pageshow', e => {if (e.persisted) refresh();});
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && until && Date.now() >= until) refresh();
  });
  if (root.hasAttribute('data-gate-intro')) document.addEventListener('deokbae:intro-end', refresh, {once:true});
  else refresh();
})();
