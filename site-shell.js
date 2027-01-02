(() => {
  'use strict';
  const nav=[
    ['index.html','홈'],['guide.html','시작 가이드'],['archive.html','소식·패치'],
    ['item.html','아이템'],['schedule.html','보스'],['enchant.html','인챈트'],['atlas.html','세계 도감'],['resources.html','자료실']
  ];
  const glyph={
    compass:'<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5 5-2Z"/><path d="M12 1v2m0 18v2M1 12h2m18 0h2"/>',
    arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',
    external:'<path d="M8 16 16 8m-6 0h6v6"/>',
    menu:'<path d="M5 6h14M5 12h14M5 18h14"/>',
    close:'<path d="m6 6 12 12M6 18 18 6"/>',
    spread:'<path d="M12 5v14M3 6c4-2 7-1 9 1 2-2 5-3 9-1v12c-4-2-7-1-9 1-2-2-5-3-9-1Z"/>',
    sword:'<path d="m6 18 4-4m-6 2 4 4m1-10 5 5m-3-3 7-8h3v3l-8 7"/>',
    map:'<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3ZM9 3v15m6-12v15"/>',
    clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
    notice:'<path d="M4 10h4l9-4v12L8 14H4zm4 4 2 5h3l-2-4m8-6 2-1m-2 7 2 1"/>'
  };
  function icon(id,cls='site-icon'){return '<svg class="'+cls+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(glyph[id]||glyph.arrow)+'</svg>';}
  function mount(){
    const h=document.getElementById('site-header'), f=document.getElementById('site-footer');
    const segment=location.pathname.endsWith('/') ? 'index' : location.pathname.split('/').pop();
    const active=segment.endsWith('.html') ? segment : segment+'.html';
    if(h){
      h.classList.add('site-header');
      if(!document.querySelector('.site-skip')){
        const skip=document.createElement('a');skip.className='site-skip';skip.textContent='본문으로 건너뛰기';
        const main=document.querySelector('main'); if(main&&!main.id)main.id='main-content';skip.href='#'+(main?.id||'main-content');document.body.prepend(skip);
      }
      h.innerHTML='<div class="site-wrap site-header-inner"><a class="site-brand" href="index.html" aria-label="2.0 덕배서버 홈"><img class="crest" width="48" height="52" src="crest.svg" alt=""><span><strong>2.0 덕배서버</strong></span></a><nav class="site-nav" id="site-navigation" aria-label="주 메뉴"><ul>'+nav.map(([path,name])=>'<li><a href="'+path+'"'+(path===active?' aria-current="page"':'')+'>'+name+'</a></li>').join('')+'</ul></nav><div class="site-top-actions"><a class="top-download" href="resources.html"><svg class="site-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/></svg>다운로드</a><button type="button" class="site-menu-toggle" aria-expanded="false" aria-controls="site-navigation" aria-label="주 메뉴 열기">'+icon('menu')+'</button></div></div>';
      const button=h.querySelector('.site-menu-toggle'), n=h.querySelector('.site-nav');
      const set=(open,focus=false)=>{
        h.dataset.open=String(open);button.setAttribute('aria-expanded',String(open));button.setAttribute('aria-label',open?'주 메뉴 닫기':'주 메뉴 열기');button.innerHTML=icon(open?'close':'menu');
        if(open)n.querySelector('a[href]')?.focus({preventScroll:true});
        else if(focus)button.focus({preventScroll:true});
      };
      set(false);
      button.addEventListener('click',()=>{const open=button.getAttribute('aria-expanded')!=='true';set(open,!open);});
      h.addEventListener('keydown',e=>{if(e.key==='Escape'&&button.getAttribute('aria-expanded')==='true'){e.preventDefault();set(false,true);}});
      h.addEventListener('focusout',e=>{if(e.relatedTarget&&!h.contains(e.relatedTarget)&&button.getAttribute('aria-expanded')==='true')set(false);});
      n.addEventListener('click',e=>{if(e.target.closest('a'))set(false);});
      document.addEventListener('pointerdown',e=>{if(!h.contains(e.target)&&button.getAttribute('aria-expanded')==='true')set(false);});
      window.matchMedia?.('(min-width: 931px)').addEventListener?.('change',e=>{if(e.matches)set(false);});
    }
    if(f){
      f.classList.add('site-footer');
      f.innerHTML='<div class="site-wrap site-footer-inner"><div><a class="site-brand" href="index.html"><img class="crest" width="48" height="52" src="crest.svg" alt=""><span><strong>2.0 덕배서버</strong></span></a><p>세계 도감은 예시 자료입니다. 이 홈페이지는 게임 서버와 실시간으로 연결되지 않습니다.</p></div><nav aria-label="하단 메뉴"><a href="item.html">아이템 정보</a><a href="schedule.html">보스 정보</a><a href="enchant.html">인챈트 정보</a></nav><a class="up-link" href="#site-header" aria-label="맨 위로">↑</a></div>';
    }
  }
  document.addEventListener('click', e=>{
    if(!e.target.closest('.up-link')) return;
    e.preventDefault();
    window.scrollTo({top:0, behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
    document.querySelector('.site-header .site-brand')?.focus({preventScroll:true});
  });
  window.ExpeditionSite=Object.freeze({icon,mount});
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});
  else mount();
})();
