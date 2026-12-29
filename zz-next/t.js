/* 예전 버전으로 기록을 만들고 새 버전에서 이어지는지 */
TESTS.old=async function(){
  indexedDB.deleteDatabase('abyssal-grimoire'); ['ag.settings.v1','ag.seedVersion','ag.recent','ag.last','ag.hint','ag.drafts'].forEach(function(k){localStorage.removeItem(k)});
  var a=await frame('390x844','../index.html#/home'); await wait(2500);
  await a.tap('[data-open="cat"]'); await a.tap('[data-fav="cat"]'); await a.tap('[data-star="4"]',600);
  a.w.location.hash='#/read/cat/2'; await wait(700);
  await a.tap('.r-p[data-p="1"]'); await a.tap('#rSel .sw[data-hl="2"]'); await a.tap('#selMemo',500); await a.type('#memoTa','예전 메모'); await a.tap('[data-dlg="1"]',700);
  await a.tap('#rBm'); a.q('#rBody').scrollTop=260; await wait(700); await a.tap('#rBack',500);
  a.w.location.hash='#/studio'; await wait(500); await a.tap('#fabNew'); await a.type('#edTitle','시험 단편'); await a.type('[data-field="ctext"]','첫 문단이다.\n\n둘째 **문단**이다.'); await a.tap('#edSave',900);
  var d=await idbAll('abyssal-grimoire'); window.OLD=d;
  log('예전 기록', {progress:d.progress.length,marks:d.marks.length,bm:d.bookmarks.length,shelf:d.shelf.length,ratings:d.ratings.length,works:d.works.length}); a.i.remove();
};
TESTS.keep=async function(){
  var before=await idbAll('abyssal-grimoire');
  var a=await frame('390x844','index.html#/library'); await wait(1600);
  a.ok('서재 읽는 중',/고양이의 심사/.test(a.txt('#libBody')),a.txt('#libBody').slice(0,140));
  await a.tap('[data-lib="quotes"]'); a.ok('문장',a.qa('.hl-card').length===1&&/예전 메모/.test(a.txt('#libBody')));
  await a.tap('[data-lib="bm"]'); a.ok('책갈피',a.qa('.hl-card').length===1);
  await a.tap('[data-lib="fav"]'); a.ok('찜',a.qa('.wk').length===1);
  await a.tap('[data-lib="stats"]'); a.ok('기록 달력',a.qa('.cal b').length>27);
  await a.tap('[data-lib="reading"]'); await a.tap('.lib-row',700); a.ok('이어 읽기 자리',a.q('#rBody').scrollTop>150,a.q('#rBody').scrollTop);
  a.ok('형광펜 보임',!!a.q('.hl-2')&&!!a.q('.memo-dot')); a.ok('책갈피 켜짐',a.q('#rBm').classList.contains('is-on'));
  await a.tap('#rBack',500); a.w.location.hash='#/studio'; await wait(400); a.ok('내 단편',/시험 단편/.test(a.txt('#studioBody')));
  var after=await idbAll('abyssal-grimoire');
  ['marks','bookmarks','shelf','ratings','works'].forEach(function(s){a.ok('저장 같음 '+s,JSON.stringify(before[s])===JSON.stringify(after[s]))}); a.i.remove();
};
TESTS.page=async function(){
  for(const z of Q.get('z')?Q.get('z').split(','):['390x844','320x568','820x1180','884x1104','1180x820','1440x900','844x390']){
    var a=await frame(z,'index.html#/home'); await wait(1300); a.w.AG.SET().flow='page'; a.w.AG.SET().chrome=false; a.w.AG.saveSettings();
    a.w.location.hash='#/read/voice/0'; await wait(900);
    var R=a.w.AG.reader, seen={}, pages=[], g=0, bad=0;
    while(g++<80){ var P=R.page(), key=a.w.AG.S.reader.ch+':'+P.i; if(seen[key])break; seen[key]=1; pages.push(key);
      var clip=a.q('.r-clip').getBoundingClientRect(), wl=a.q('.r-wrap').getBoundingClientRect().left;
      a.qa('.r-p').forEach(function(p){[].forEach.call(p.getClientRects(),function(r){ var x=(r.left-wl+2)%P.step-2; if(x+r.width>clip.width+3||r.bottom>clip.bottom+3) bad++; })});
      if(P.i>=P.n-1&&a.w.AG.S.reader.ch>=4) break; await a.key('ArrowRight',a.d.body,70); }
    a.ok('끝까지 넘김 '+pages.length+'쪽',a.w.AG.S.reader.ch===4&&bad===0,{bad:bad,ch:a.w.AG.S.reader.ch});
    await wait(500); var pr=a.w.AG.S.progress.voice; a.ok('완독 처리',pr&&pr.finished===true,pr&&pr.percent);
    var vis=a.q('.r-end').getBoundingClientRect(); a.ok('끝 화면 보임',vis.left>=0&&vis.right<=a.w.innerWidth&&vis.bottom<=a.w.innerHeight,[vis.left,vis.right,vis.bottom,a.w.innerHeight].map(Math.round));
    for(var k=0;k<3;k++){await a.key('ArrowLeft',a.d.body,70)} var an=R.anchor(); a.w.AG.SET().fs=24; R.reflow(R.applySettings); await wait(120); var bn=R.anchor(); a.ok('글자 키워도 같은 문단',an&&bn&&Math.abs(an.p-bn.p)<=1,[an,bn]);
    a.w.AG.SET().flow='scroll'; R.reflow(R.applySettings); await wait(150); var cn=R.anchor(); a.ok('스크롤로 바꿔도 같은 문단',cn&&Math.abs(cn.p-bn.p)<=1,[bn,cn]); a.w.AG.SET().fs=18; a.w.AG.saveSettings();
    a.w.location.hash='#/home'; await wait(300); a.i.remove(); await new Promise(async function(r){var q=indexedDB.open('abyssal-grimoire');q.onsuccess=function(){var t=q.result.transaction('progress','readwrite');t.objectStore('progress').delete('voice');t.oncomplete=function(){q.result.close();r()}}});
  }
};
TESTS.feat=async function(){
  var a=await frame('390x844','index.html#/search'); await wait(1300);
  await a.type('#q','이장님',500); a.ok('찾기 자리들',a.qa('.s-hit').length>3,a.qa('.s-hit').length); await a.tap('.s-hit',700); a.ok('그 문단으로',!!a.q('.r-p.is-flash')&&/이장님/.test(a.txt('.r-p.is-flash')),a.w.location.hash);
  a.audit('읽기');
  await a.tap('#rFind',700); await a.type('#fq','합격',300); a.ok('본문 찾기',a.qa('#findBody .s-hit').length>0,a.txt('#findBody')); a.audit('본문 찾기'); await a.tap('#findBody .s-hit',900); a.ok('뛰기',/합격/.test(a.txt('.r-p.is-flash')||''),a.w.AG.S.reader.ch);
  await a.tap('.r-p[data-p="3"]'); a.audit('문단 고름'); await a.tap('#selCard',1200); var px=a.q('#qcv').getContext('2d').getImageData(540,600,1,1).data; a.ok('카드 그림',px[3]===255,[].slice.call(px)); a.audit('문장 카드'); await a.tap('[data-qs="paper"]'); await a.tap('[data-qz="square"]'); a.ok('정사각',a.q('#qcv').height===1080); await a.tap('#shCard [data-bs-dismiss]',600);
  await a.tap('.r-p[data-p="4"]'); await a.tap('#rSel .sw[data-hl="3"]',500); await a.tap('.r-p[data-p="4"]');
  await a.tap('#rToc',600); a.audit('목차'); await a.tap('[data-toc="marks"]'); a.ok('목차 형광펜',a.qa('.toc-m').length>=1); await a.tap('[data-toc="toc"]'); await a.tap('#shToc [data-bs-dismiss]',600);
  await a.tap('#rSet',600); a.audit('읽기 설정'); await a.tap('#shSet [data-bs-dismiss]',600);
  await a.tap('#rListen',900); log('듣기',a.w.AG.reader.tts.at(),a.txt('#toastTxt'),'음성',(a.w.speechSynthesis?a.w.speechSynthesis.getVoices().length:'없음')); a.audit('듣기'); if(a.w.AG.reader.tts.on()){ await a.tap('[data-tts="next"]'); await a.tap('[data-tts="rate"]'); await a.tap('[data-tts="timer"]'); log(a.txt('#rTts'),a.w.AG.reader.tts.at()); await a.tap('[data-tts="stop"]'); }
  await a.tap('#rBack',500);
  a.w.location.hash='#/studio'; await wait(400); a.audit('공방'); await a.tap('#fabNew',500); await a.type('#edTitle','쓰다 만 글'); await a.type('[data-field="ctext"]','아직 다 못 썼다.'); await a.tap('[data-act="addChap"]'); a.qa('[data-field="ctext"]').length; a.audit('편집'); await a.tap('[data-motif="ring"]'); a.ok('표지 무늬',!!a.q('#edCov .m-ring'));
  await a.tap('[data-mvchap="0"]'); a.ok('장 순서',a.qa('[data-field="ctext"]')[1].value==='아직 다 못 썼다.'); await wait(600); await a.tap('#edCancel',500); a.ok('쓰던 글 남음',/쓰다 만 글/.test(a.txt('#studioBody')),a.txt('#toastTxt'));
  a.i.src=a.i.src.replace('#','&r=1#'); await wait(2200); a.w.location.hash='#/studio'; await wait(400); await a.tap('[data-act="draftOpen"]',500); a.ok('새로 열어도 이어 씀',a.q('#edTitle').value==='쓰다 만 글'); await a.tap('#edSave',900); a.ok('봉인',/쓰다 만 글/.test(a.txt('#dtBody'))); a.w.location.hash='#/studio'; await wait(400); a.ok('쓰던 글 비움',!a.q('[data-act="draftOpen"]'));
  a.w.AG.studio.fromText('불러온 글','제목 아님\n둘째 줄\n\n1장 시작\n가나다\n라마바\n2장 끝\n마지막'); await wait(500); a.ok('글 파일',a.qa('.chap-box').length===3,a.qa('[data-field="ctitle"]').map(function(x){return x.value})); a.w.AG.studio.dropDraft(a.w.AG.S.editor.dk); a.w.AG.S.editor.chapters=[{title:'',text:''}]; a.w.AG.S.editor.title=''; await a.tap('#edCancel',400);
  for(const v of ['home','search','library','settings','detail/cat']){ a.w.location.hash='#/'+v; await wait(500); a.audit(v); }
  a.w.location.hash='#/library'; await wait(300); for(const t of ['fav','done','quotes','bm','stats']){ await a.tap('[data-lib="'+t+'"]'); a.audit('서재 '+t); }
  /* 백업과 복원 */
  var before=await idbAll('abyssal-grimoire'), blob=null, U=a.w.URL; var orig=U.createObjectURL; U.createObjectURL=function(b){blob=b;return orig.call(U,b)}; a.w.AG.studio.exportJSON(); await wait(700); var j=JSON.parse(await blob.text()); a.ok('백업',j.works.length>=2&&j.marks.length>=2,{w:j.works.length,m:j.marks.length});
  var mine=before.works.filter(function(w){return w.title==='쓰다 만 글'})[0]; if(mine){ await new Promise(function(r){var q=indexedDB.open('abyssal-grimoire');q.onsuccess=function(){var t=q.result.transaction('works','readwrite');t.objectStore('works').delete(mine.id);t.oncomplete=function(){q.result.close();r()}}}); }
  a.i.remove();
};
TESTS.dark=async function(){ for(const z of ['390x844','1280x800','700x840']){ var a=await frame(z,'index.html#/home'); await wait(1300); a.w.AG.SET().uiTheme='dark'; a.w.AG.applyUiTheme(); for(const v of ['home','library','studio','settings','detail/cat','search']){ a.w.location.hash='#/'+v; await wait(400); a.audit('어둡게 '+v); } a.w.location.hash='#/library'; await wait(300); await a.tap('[data-lib="stats"]'); a.audit('어둡게 기록'); a.i.remove(); } };

/* 눈으로 볼 화면 */
TESTS.v1=async function(){ var a=await frame('390x844','index.html#/home'),b=await frame('390x844','index.html#/home'),c=await frame('390x844','index.html#/library'); await wait(1500); b.w.AG.SET().flow='page'; b.w.location.hash='#/read/doves/0'; await c.tap('[data-lib="stats"]'); await wait(600); await b.key('ArrowRight',b.d.body); await wait(500); };
TESTS.v2=async function(){ var a=await frame('390x844','index.html#/read/voice/1'),b=await frame('390x844','index.html#/detail/cat'),c=await frame('390x844','index.html#/library'); await wait(1500); await a.tap('.r-p[data-p="2"]'); await a.tap('#selCard',900); await c.tap('[data-lib="quotes"]'); };
TESTS.v3=async function(){ var a=await frame('1270x880','index.html#/'+(Q.get('h')||'home')); await wait(1500); if(Q.get('dk')){a.w.AG.SET().uiTheme='dark';a.w.AG.applyUiTheme();} if(Q.get('c')) await a.tap(Q.get('c')); };
TESTS.v4=async function(){ var a=await frame('844x390','index.html#/home'),b=await frame('390x844','index.html#/studio'); await wait(1500); await b.tap('#fabNew'); };
