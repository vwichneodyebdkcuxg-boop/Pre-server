(() => {
  'use strict';
  if (location.hash === '#items' && !location.search) { location.replace('item.html'); return; }
  const data={
    items:[
      {id:'ash-compass',name:'재빛 나침반',kind:'탐사 도구',level:7,text:'바늘 대신 잿가루가 높낮이를 알려줍니다. 바람이 꺼진 곳에서 더 정확합니다.',stats:{'길찾기':'+4','등급':'희귀'},links:['ember-grove']},
      {id:'twilight-cord',name:'황혼매듭 팔찌',kind:'장신구',level:15,text:'희미한 빛을 머금는 세 겹 매듭입니다. 오래된 주인만이 아는 표시가 남아 있습니다.',stats:{'회복력':'+6','등급':'특수'},links:['veil-ibis','dusk-shelf']},
      {id:'frost-bar',name:'서리결 파쇄봉',kind:'무기',level:24,text:'극지에서 굳은 광석을 짧은 팔 길이로 깎은 무기입니다. 마른 얼음의 결을 따라 잘 갈라집니다.',stats:{'충격':'+31','등급':'특수'},links:['echo-cairn','brass-mole']},
      {id:'sunless-coat',name:'무일극 망토',kind:'방어구',level:34,text:'오래 빛을 받지 않으면 겉감이 열기를 되돌려주는 방한 망토입니다.',stats:{'냉기 방호':'+20','등급':'서사'},links:['north-well','hush-lynx']}
    ],
    magic:[
      {id:'fleck-lantern',name:'가루등 띄우기',kind:'탐색',level:5,text:'소금처럼 흩어지는 빛가루로 발자국과 함몰된 지면을 표시합니다.',stats:{'준비 시간':'1초','지속':'12초'},links:['ember-grove']},
      {id:'tide-knot',name:'물결 고정매듭',kind:'보호',level:13,text:'발밑의 물길을 잠시 묶어 대열이 흐트러지지 않도록 돕습니다.',stats:{'재사용':'18초','지속':'6초'},links:['dusk-shelf']},
      {id:'mirror-shear',name:'거울결 절단',kind:'공격',level:22,text:'빛의 얇은 면을 접어 전방의 단단한 결을 베어냅니다.',stats:{'재사용':'14초','사거리':'7m'},links:['echo-cairn','brass-mole']},
      {id:'night-thimble',name:'긴밤의 골무',kind:'회복',level:32,text:'손끝에 남은 체온을 모아 가까운 원정대원을 보호합니다.',stats:{'회복':'16','재사용':'24초'},links:['north-well']}
    ],
    zones:[
      {id:'ember-grove',name:'잿바람 수풀',kind:'삼림',level:6,text:'낡은 야영지와 바람에 누운 잎이 길을 둘로 가르는 저지대입니다.',stats:{'예상 소요':'12분','구성':'개인'},links:['ash-compass','fleck-lantern','ember-hare']},
      {id:'dusk-shelf',name:'긴노을 절벽길',kind:'해안',level:14,text:'조수간만에 따라 길이 열립니다. 날개 그림자가 사라지기 전에 돌아오는 편이 좋습니다.',stats:{'예상 소요':'18분','구성':'1–2인'},links:['twilight-cord','tide-knot','veil-ibis']},
      {id:'echo-cairn',name:'반향 돌무덤',kind:'동굴',level:23,text:'돌먼지가 겹친 동굴로, 발소리가 가장 먼저 위험을 알려줍니다.',stats:{'예상 소요':'25분','구성':'2–3인'},links:['frost-bar','mirror-shear','brass-mole']},
      {id:'north-well',name:'북극성 우물',kind:'설원',level:33,text:'바람이 정오에도 얼음을 놓지 않는 움푹한 설원입니다. 쉼터 표시를 놓치지 마세요.',stats:{'예상 소요':'31분','구성':'3인'},links:['sunless-coat','night-thimble','hush-lynx']}
    ],
    bestiary:[
      {id:'ember-hare',name:'숯귀 산토',kind:'일반',level:8,text:'재가 얇게 쌓인 길을 잘 다닙니다. 몸을 낮추면 먼저 달아나는 경우가 많습니다.',stats:{'활동':'낮','약점':'바람'},links:['ember-grove','ash-compass']},
      {id:'veil-ibis',name:'반월의 갯부리',kind:'정예',level:17,text:'조수가 낮을 때 바위 사이를 순찰하며 은빛 깃을 남깁니다.',stats:{'활동':'해질녘','약점':'빛'},links:['dusk-shelf','twilight-cord']},
      {id:'brass-mole',name:'동면 갑각두더지',kind:'정예',level:26,text:'몸체가 구리빛 껍질로 덮여 있습니다. 땅의 울림이 멈출 때 방향을 잡습니다.',stats:{'활동':'저녁','약점':'균열'},links:['echo-cairn','frost-bar','mirror-shear']},
      {id:'hush-lynx',name:'침묵의 청발톱',kind:'우두머리',level:36,text:'발자국이 눈 위에 오래 남지 않는 야행성 수호자입니다.',stats:{'활동':'밤','약점':'체온'},links:['north-well','sunless-coat']}
    ]
  };
  const tabs={
    items:{name:'예시 장비',glyph:'✦'},
    magic:{name:'마법',glyph:'◇'},
    zones:{name:'사냥터',glyph:'⊕'},
    bestiary:{name:'몬스터',glyph:'♢'}
  };
  const tabIds=Object.keys(tabs);
  const rows=new Map(tabIds.flatMap(tab=>data[tab].map(row=>[row.id,{...row,tab}])));
  const levels={'1-10':[1,10],'11-20':[11,20],'21-30':[21,30],'31+':[31,Infinity]};
  const q=id=>document.getElementById('atlas-'+id);
  const buttons=[...document.querySelectorAll('.atlas-tabs [role=tab]')];
  const node=(tag,text='',css)=>{
    const element=document.createElement(tag);
    if(text)element.textContent=text;
    if(css)element.className=css;
    return element;
  };
  const normal=str=>str.normalize('NFKC').toLocaleLowerCase('ko-KR').trim();
  const isTab=value=>Object.hasOwn(tabs,value);
  let view,copyAttempt=0,clipboardPending=false;
  function readUrl() {
    const url=new URL(location.href);
    const tab=url.hash==='#samples'?'items':isTab(url.hash.slice(1))?url.hash.slice(1):'zones';
    const category=url.searchParams.get('category')||'';
    const level=url.searchParams.get('level')||'';
    const entry=url.searchParams.get('entry')||'';
    return {
      tab,query:(url.searchParams.get('q')||'').slice(0,100),
      category:data[tab].some(row=>row.kind===category)?category:'',
      level:Object.hasOwn(levels,level)?level:'',
      entry:rows.get(entry)?.tab===tab?entry:''
    };
  }
  function makeURL(state) {
    const url=new URL(location.href);
    url.search='';
    if(state.query)url.searchParams.set('q',state.query);
    if(state.category)url.searchParams.set('category',state.category);
    if(state.level)url.searchParams.set('level',state.level);
    if(state.entry)url.searchParams.set('entry',state.entry);
    url.hash=state.tab==='items'?'samples':state.tab;
    return url;
  }
  const initialCopyNotice=()=>location.protocol==='file:'?'로컬 파일 주소입니다. 다른 사람에게 보내려면 사이트 배포 주소가 필요합니다.':'';
  function syncLink({opened=false,next=makeURL(view)}={}) {
    if(q('link-box').hidden)return;
    const address=q('link'), state=q('copy-state');
    if(opened || address.value!==next.href) {
      ++copyAttempt; // Previous clipboard operations cannot report success for a changed view.
      const hadFeedback=!opened && Boolean(state.textContent) && location.protocol!=='file:';
      address.value=next.href;
      state.textContent=hadFeedback?'보기 조건이 바뀌었습니다. 현재 주소를 다시 복사해 주세요.':initialCopyNotice();
    }
  }
  function storeURL(method) {
    const next=makeURL(view);
    try { if(next.href!==location.href)history[method](null,'',next); } catch {}
    syncLink({next});
  }
  function drawFilters() {
    const values=[...new Set(data[view.tab].map(row=>row.kind))];
    q('category').replaceChildren(new Option('전체 분류',''),...values.map(value=>new Option(value,value)));
    q('category').value=view.category;
    q('level').value=view.level;
    q('search').value=view.query;
  }
  function matches(row) {
    const words=normal(view.query).split(/\s+/u).filter(Boolean);
    const haystack=normal([row.name,row.text,row.kind,...row.links.map(id=>rows.get(id)?.name||'')].join(' '));
    const range=levels[view.level];
    return words.every(word=>haystack.includes(word))&&(!view.category||row.kind===view.category)&&(!range||row.level>=range[0]&&row.level<=range[1]);
  }
  function hrefFor(row) {
    const keepFilters=row.tab===view.tab;
    const state=keepFilters?{...view,entry:row.id}:{tab:row.tab,query:'',category:'',level:'',entry:row.id};
    return makeURL(state).href;
  }
  function entryLink(row,label) {
    const a=node('a',label);
    a.href=hrefFor(row);a.dataset.entry=row.id;
    return a;
  }
  function drawDetail(row) {
    const box=q('detail');
    box.replaceChildren();
    if(!row) {box.hidden=true;return;}
    box.hidden=false;
    const art = {'ember-grove':'cinders','dusk-shelf':'tide','echo-cairn':'crypt','north-well':'aurora'};
    const region = [row.id,...row.links].find(id=>Object.hasOwn(art,id));
    if (region) {
      const landscape = node('img','','atlas-land');
      landscape.alt = '';
      landscape.src = 'realm-'+art[region]+'-small.webp';
      box.append(landscape);
    }
    const tab=tabs[row.tab],icon=node('span',tab.glyph,'atlas-detail-icon'),name=node('h3',row.name);
    icon.setAttribute('aria-hidden','true');name.tabIndex=-1;name.id='atlas-current-detail';
    const stats=node('dl');
    for(const [label,value] of Object.entries(row.stats)) {
      const wrapper=node('div');wrapper.append(node('dt',label),node('dd',value));stats.append(wrapper);
    }
    const linked=node('ul');
    for(const id of row.links) {
      const other=rows.get(id); if(!other)continue;
      const listItem=node('li');
      listItem.append(entryLink(other,tabs[other.tab].name+' · '+other.name));
      linked.append(listItem);
    }
    const heading=node('div','','atlas-detail-header'), title=node('div');
    title.append(name,node('p',row.kind+' · 권장 Lv. '+row.level,'atlas-detail-sub'));
    heading.append(icon,title);
    const returnButton=node('button','검색 결과로 돌아가기','atlas-btn atlas-detail-return');
    returnButton.type='button';
    returnButton.addEventListener('click',()=>q('results').querySelector('[aria-current="true"]')?.focus());
    box.append(heading,node('p',row.text,'atlas-detail-description'),stats,
      node('p',row.tab==='items'||row.tab==='magic'?'획득처 및 관련 기록':'연관 장비·마법 및 기록','atlas-detail-note'),linked,returnButton);
  }
  function drawActiveFilters() {
    const list=q('active-filters');
    list.replaceChildren();
    const terms=[
      ['query','search','검색어',view.query.trim()],
      ['category','category','분류',view.category],
      ['level','level','레벨',view.level ? q('level').selectedOptions[0].textContent : '']
    ];
    for(const [key,id,label,value] of terms) {
      if(!value)continue;
      const item=node('li'), chip=node('button','','atlas-filter-chip');
      chip.type='button';
      chip.setAttribute('aria-label',label+' '+value+' 해제');
      const close=node('span','×','atlas-chip-close');
      close.setAttribute('aria-hidden','true');
      chip.append(node('span',value,'atlas-chip-value'),close);
      chip.addEventListener('click',()=>{
        view={...view,[key]:'',entry:''};
        paint({filters:true,highlightResults:true});
        storeURL('replaceState');
        q(id).focus();
      });
      item.append(chip);
      list.append(item);
    }
    list.hidden=list.children.length===0;
  }
  function paint({filters=false,detailFocus=false,highlightResults=false}={}) {
    const current=tabs[view.tab];
    for(let i=0;i<buttons.length;i++){
      const selected=tabIds[i]===view.tab;
      buttons[i].setAttribute('aria-selected',String(selected));
      buttons[i].tabIndex=selected?0:-1;
    }
    q('panel').setAttribute('aria-labelledby','atlas-tab-'+view.tab);
    q('section-title').textContent=current.name+' 도감';
    if(filters)drawFilters();
    drawActiveFilters();
    const found=data[view.tab].filter(matches);
    const active=found.find(row=>row.id===view.entry)||found[0];
    const slots=q('results');
    slots.replaceChildren();
    q('count').textContent='검색 결과 '+found.length+'건';
    q('empty').hidden=found.length>0;
    for(const row of found) {
      const record=rows.get(row.id),li=node('li','','atlas-card'),a=entryLink(record,'');
      if(highlightResults)li.classList.add('atlas-card-enter');
      const glyph=node('span',current.glyph,'atlas-card-glyph'),center=node('span'),level=node('span','Lv. '+row.level,'atlas-card-level');
      glyph.setAttribute('aria-hidden','true');
      center.append(node('span',row.name,'atlas-card-name'),node('span',row.kind,'atlas-card-meta'));
      a.append(glyph,center,level);
      if(row.id===active?.id) {
        li.dataset.selected='true';
        a.setAttribute('aria-current','true');
      }
      li.append(a);slots.append(li);
    }
    if(view.entry && view.entry!==active?.id)view.entry='';
    drawDetail(active?rows.get(active.id):null);
    if(detailFocus) {
      document.getElementById('atlas-current-detail')?.focus();
      if(!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
        q('detail').animate?.([{opacity:.8,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}],{duration:170,easing:'ease-out'});
      }
    }
  }
  function activateTab(tab) {
    if(!isTab(tab)||view.tab===tab)return;
    view={tab,query:'',category:'',level:'',entry:''};
    paint({filters:true,highlightResults:true});storeURL('pushState');
  }
  for(let i=0;i<buttons.length;i++) {
    const button=buttons[i];
    button.addEventListener('click',event=>{event.preventDefault();activateTab(tabIds[i]);});
    button.addEventListener('keydown',event=>{
      let index;
      if(event.key==='ArrowRight')index=(i+1)%buttons.length;
      else if(event.key==='ArrowLeft')index=(i+buttons.length-1)%buttons.length;
      else if(event.key==='Home')index=0;
      else if(event.key==='End')index=buttons.length-1;
      else if(event.key===' '){event.preventDefault();activateTab(tabIds[i]);return;}
      else return;
      event.preventDefault();activateTab(tabIds[index]);buttons[index].focus();
    });
  }
  q('panel').addEventListener('click',event=>{
    if(event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
    const a=event.target.closest('a[data-entry]');
    const row=a&&rows.get(a.dataset.entry);
    if(!row)return;
    event.preventDefault();
    const changed=row.tab!==view.tab;
    view=changed?{tab:row.tab,query:'',category:'',level:'',entry:row.id}:{...view,entry:row.id};
    paint({filters:changed,detailFocus:true});storeURL('pushState');
  });
  function trackFilters(event) {
    view={...view,query:q('search').value.slice(0,100),category:q('category').value,level:q('level').value,entry:''};
    paint({highlightResults:event?.type==='change'});storeURL('replaceState');
  }
  q('controls').addEventListener('submit',event=>{event.preventDefault();trackFilters();});
  q('search').addEventListener('input',trackFilters);
  q('category').addEventListener('change',trackFilters);
  q('level').addEventListener('change',trackFilters);
  function resetFilters() {
    view={tab:view.tab,query:'',category:'',level:'',entry:''};
    paint({filters:true,highlightResults:true});storeURL('replaceState');q('search').focus();
  }
  q('clear').addEventListener('click',resetFilters);
  q('empty-reset').addEventListener('click',resetFilters);
  q('share').setAttribute('aria-controls','atlas-link-box');
  q('share').setAttribute('aria-expanded','false');
  q('share').addEventListener('click',()=>{
    q('link-box').hidden=!q('link-box').hidden;
    q('share').setAttribute('aria-expanded',String(!q('link-box').hidden));
    if(q('link-box').hidden){++copyAttempt;return;}
    syncLink({opened:true});
    q('link').focus();q('link').select();
  });
  q('copy').addEventListener('click',async()=>{
    if(q('link-box').hidden||clipboardPending)return;
    syncLink();
    const address=q('link'), state=q('copy-state'), copy=q('copy');
    const href=address.value, attempt=++copyAttempt;
    const isCurrent=()=>attempt===copyAttempt&&!q('link-box').hidden&&href===makeURL(view).href;
    clipboardPending=true;copy.disabled=true;
    state.textContent='현재 주소를 복사하는 중입니다.';
    try {
      await navigator.clipboard.writeText(href);
      if(!isCurrent())return;
      state.textContent=location.protocol==='file:'?'복사했습니다. 로컬 파일 주소는 다른 기기에서 열 수 없습니다.':'현재 도감 보기 링크를 복사했습니다.';
    } catch {
      if(!isCurrent())return;
      address.focus();address.select();
      state.textContent='브라우저가 자동 복사를 허용하지 않아 주소를 선택했습니다. 직접 복사해 주세요.';
    } finally {
      clipboardPending=false;copy.disabled=false;
    }
  });
  const back=()=>{
    if(location.hash==='#main')return;
    view=readUrl();paint({filters:true});syncLink();
  };
  window.addEventListener('hashchange',back);
  window.addEventListener('popstate',back);
  view=readUrl();paint({filters:true});
})();
