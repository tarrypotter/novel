var OLDV='../../../medical-archive/index.html',KS='disease-notes-';
function ls(k){return localStorage.getItem(KS+k)}
TESTS.old=async function(){
  Object.keys(localStorage).filter(k=>k.indexOf(KS)===0).forEach(k=>localStorage.removeItem(k));
  var a=await frame('390x844',OLDV+'#/disease');await wait(1200);
  await a.tap('.bm');a.w.location.hash='#/post/dz-dka';await wait(500);await a.type('#memo','예전 메모',800);await a.tap('.hdr [data-act="bm"]');
  a.w.location.hash='#/write/paper';await wait(500);await a.type('#f-title_ko','내 노트');await a.tap('[data-act="step-next"]');await a.type('#f-body_ko','## 정리\n첫 문장이다. 둘째 **굵은** 문장이다. 값은 1.5배다.');await a.tap('[data-act="save-ed"]',700);
  a.w.location.hash='#/write/disease';await wait(500);await a.type('#f-title_ko','쓰다 만',1200);
  window.B4={};['v1','bookmarks','memos','recent','drafts','settings'].forEach(k=>B4[k]=ls(k));log('예전 기록',Object.keys(B4).map(k=>k+':'+(B4[k]||'').length));a.i.remove();
};
TESTS.keep=async function(){
  var a=await frame('390x844','index.html#/');await wait(1200);
  ['bookmarks','memos'].forEach(k=>a.ok('그대로 '+k,!window.B4||B4[k]===ls(k),ls(k)));
  var p=JSON.parse(ls('v1')).posts;a.ok('글 수',p.length===284,p.length);a.ok('내 노트',p.some(x=>x.title_ko==='내 노트'));
  a.ok('최근 본 글',/당뇨병성/.test(a.txt('#hbody')));a.w.location.hash='#/library';await wait(400);a.ok('북마크',a.qa('.card').length===2,a.txt('#libtabs'));
  await a.tap('[data-v="memo"]');a.ok('메모 모음',/예전 메모/.test(a.txt('#lres')));a.w.location.hash='#/write/disease';await wait(400);a.ok('임시 저장',!!a.q('#draftbar'));a.w.location.hash='#/';await wait(400);
  var o=JSON.parse(ls('v1'));if(window.B4)a.ok('본문 그대로',JSON.stringify(JSON.parse(B4.v1).posts)===JSON.stringify(o.posts));a.i.remove();
};
TESTS.feat=async function(){
  var a=await frame('390x844','index.html#/');await wait(1200);a.audit('홈');
  await a.type('#hq','ㄷㄴㅂ',500);a.ok('초성',/당뇨병/.test(a.txt('#hbody')),a.qa('#hbody .row').length);await a.type('#hq','두통',1900);a.ok('검색',a.qa('#hbody .row').length>3);await a.tap('[data-act="clear-hq"]',400);a.ok('최근 검색어',/두통/.test(a.txt('.hist')||''),a.txt('.hist'));
  a.w.location.hash='#/disease';await wait(500);a.audit('목록');await a.tap('.ixbar [data-v="ㅎ"]',500);var f=a.q('.flash');a.ok('첫 글자',!!f&&f.getBoundingClientRect().top<260,f&&Math.round(f.getBoundingClientRect().top));await a.tap('[data-act="list-look"]',400);a.ok('목록 모양',a.qa('#llist .row').length>=30);a.audit('목록 줄');
  a.w.location.hash='#/post/dz-dka';await wait(500);a.audit('상세');a.ok('문장',a.qa('.st').length>=5,a.qa('.st').length);await a.tap('.st');a.ok('색 고르기',a.vis('#pick'));a.audit('고르기');await a.tap('#pick .s2');a.ok('칠함',!!a.q('.st.hl2')&&/dka/.test(ls('highlights')||''));
  await a.tap(a.qa('.st')[2]);await a.tap('[data-act="st-memo"]',400);a.ok('메모에 담김',/예전 메모\n“/.test(a.q('#memo').value),a.q('#memo').value);
  await a.tap('[data-act="more-menu"]',400);a.audit('더보기');await a.tap('[data-ov="fold"]',700);a.ok('모음 창',a.vis('#fsn'));await a.type('#fsnm','공부할 것');await a.tap('#fsn button',400);if(!a.w.localStorage.getItem(KS+'folders'))await a.run(function(){a.q('#fsn').requestSubmit()});await wait(300);a.ok('모음',/공부할/.test(ls('folders')||''),ls('folders'));await a.tap('[data-ov-close]',700);a.ok('창 닫힘 같은 글',!a.q('.ov')&&/dz-dka/.test(a.w.location.hash),a.w.location.hash);
  await a.tap('[data-act="d-cmp"]');a.w.location.hash='#/compare';await wait(500);await a.tap('[data-act="cmp-add"]',500);a.ok('추천',a.qa('#ppr .opt').length>3);await a.type('#ppq','ㅈㅎㄷ',400);a.ok('초성 고르기',/저혈당/.test(a.txt('#ppr')),a.txt('#ppr'));await a.tap('#ppr .opt',800);a.ok('비교 둘',a.qa('.ct1:not(.add)').length===2);a.audit('비교');
  a.w.location.hash='#/symptom';await wait(500);await a.tap('.chip[data-v="두통"]');await a.tap('.chip[data-v="열"]');a.ok('증상',a.qa('#symres .row').length>5,a.txt('#symres h2'));a.audit('증상');log(a.txt('#symres').slice(0,260));
  a.w.location.hash='#/study';await wait(500);a.audit('학습');await a.tap('[data-act="q-n"][data-v="5"]');for(const k of ['mix','flip','ko']){await a.tap('[data-act="q-kind"][data-v="'+k+'"]');await a.tap('[data-act="study-go"]',400);a.audit('문제 '+k);for(var i=0;i<5;i++){if(k==='flip'){await a.tap('[data-act="q-flip"]',120);await a.tap('[data-act="q-know"][data-v="'+(i%2)+'"]',120)}else{await a.tap(a.qa('.qo')[i%4],120);if(i===0)a.audit('답 '+k);await a.tap('[data-act="q-next"]',120)}}a.ok('결과 '+k,!!a.q('.ring'),a.txt('.ring'));if(k==='mix')a.audit('결과');await a.tap('[data-act="q-quit"]',400)}
  a.ok('기록',JSON.parse(ls('study')).days&&/15/.test(a.txt('.kpis')),a.txt('.kpis'));
  a.w.location.hash='#/library';await wait(400);for(const v of ['folder','hl','memo','recent','all']){await a.tap('#libtabs [data-v="'+v+'"]');a.audit('보관함 '+v)}
  await a.tap('#libtabs [data-v="hl"]');await a.tap('.quote',800);a.ok('칠한 자리로',!!a.q('.st.hl2')&&/dka/.test(a.w.location.hash));
  a.w.location.hash='#/settings';await wait(500);a.audit('설정');await a.tap('[data-act="toggle-raw"]');var j=JSON.parse(a.q('#rawjson').value);a.ok('백업에 새 기록',!!j.extras.highlights&&j.extras.folders.length===1&&j.posts.length===284);
  a.i.remove();
};
TESTS.restore=async function(){
  var a=await frame('390x844','index.html#/settings');await wait(1000);await a.tap('[data-act="toggle-raw"]');var t=a.q('#rawjson').value;
  var h=ls('highlights'),n=ls('folders');['highlights','folders','memos','bookmarks'].forEach(k=>localStorage.removeItem(KS+k));a.i.remove();
  a=await frame('390x844','index.html#/settings');await wait(1000);await a.type('#rtext',t,300);await a.tap('[data-act="r-replace"]',600);await a.tap('.ov .danger',1200);a.ok('되살림',ls('highlights')===h&&ls('folders')===n&&a.w.location.hash==='#/',[a.w.location.hash,a.txt('#toast')]);
  a.w.location.hash='#/write/paper';await wait(500);await a.tap('[data-act="step"][data-i="2"]');await a.type('#f-link','https://doi.org/10.1056/NEJM199801153380307');await a.tap('[data-act="doi"]',3500);log('DOI',a.txt('#toast'),a.q('#f-title_orig').value,a.q('#f-authors').value,a.q('#f-journal').value,a.q('#f-year').value);
  a.w.location.hash='#/';await wait(300);a.i.remove();
};
TESTS.doi2=async function(){var a=await frame('390x844','index.html#/write/paper');await wait(900);a.w.console.warn=function(e){log('이유',String(e&&e.stack||e))};await a.tap('[data-act="step"][data-i="2"]');await a.type('#f-link','https://doi.org/10.1056/NEJM199801153380307');await a.tap('[data-act="doi"]',4000);log(a.txt('#toast'),a.q('#f-title_orig').value,'|',a.q('#f-authors').value,'|',a.q('#f-journal').value,'|',a.q('#f-year').value);a.w.location.hash='#/';await wait(300);await a.tap('.ov .danger');a.i.remove()};
TESTS.doi=async function(){for(const u of ['https://api.crossref.org/works/10.1056/NEJM199801153380307','https://api.crossref.org/works/10.1056%2FNEJM199801153380307']){try{var r=await fetch(u);log(r.status,(await r.text()).slice(0,200))}catch(e){log('실패',String(e))}}};
TESTS.sizes=async function(){
  for(const z of (Q.get('z')||'320x568,360x740,820x1180,1180x820,884x1104,844x390,1440x900').split(',')){var a=await frame(z,'index.html#/');await wait(900);
    for(const v of ['','disease','post/dz-dka','post/stress-mcewen-1998','library','symptom','study','compare','settings','write/paper']){a.w.location.hash='#/'+v;await wait(260);a.audit(v||'홈')}a.i.remove()}
};
TESTS.dark=async function(){localStorage.setItem(KS+'settings',JSON.stringify({theme:'dark'}));for(const z of ['390x844','1280x800']){var a=await frame(z,'index.html#/');await wait(900);for(const v of ['','disease','post/dz-dka','library','symptom','study','compare','settings']){a.w.location.hash='#/'+v;await wait(260);a.audit(v||'홈')}a.i.remove()}localStorage.setItem(KS+'settings','{}')};
TESTS.v=async function(){var i=Q.get('dk')==='1';localStorage.setItem(KS+'settings',JSON.stringify({theme:i?'dark':'light'}));for(const z of (Q.get('z')||'390x844').split(','))for(const h of (Q.get('h')||'').split(',')){var a=await frame(z,'index.html#/'+h.replace(/~/g,'/'));await wait(700);if(Q.get('c'))for(const c of Q.get('c').split(','))await a.tap(c.replace(/~/g,'"'),400);if(Q.get('y'))a.w.scrollTo(0,+Q.get('y'))}};
