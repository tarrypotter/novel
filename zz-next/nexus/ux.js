/* NEXUS · 2026 refit: command palette, quick nav, PWA */
(function () {
  'use strict';
  var E = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

  /* ---------- palette ---------- */
  var wrap = document.createElement('div');
  wrap.className = 'ux-palette';
  wrap.innerHTML = '<div class="ux-pal-box" role="dialog" aria-modal="true" aria-label="명령 팔레트">' +
    '<div class="ux-pal-input"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#7c8aa6" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>' +
    '<input id="uxPalInput" type="search" placeholder="프로젝트 · 업무 · 직원 검색" autocomplete="off"><kbd>ESC</kbd></div>' +
    '<div class="ux-pal-list" id="uxPalList"></div>' +
    '<div class="ux-pal-foot"><span>↑↓ 이동</span><span>↵ 열기</span><span>⌘K 닫기</span></div></div>';
  document.body.appendChild(wrap);
  var input = wrap.querySelector('#uxPalInput'), list = wrap.querySelector('#uxPalList');
  var items = [], sel = 0;

  function navItems() {
    return [
      { ic: '<svg class="gi" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11.5 12 5l8 6.5V20h-5v-5H9v5H4z"/></svg>', label: '오늘', meta: '이동', run: function () { navigate('home'); } },
      { ic: '<svg class="gi" viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 7.5h6l2 2.5h9v9h-17z"/></svg>', label: '프로젝트', meta: '이동', run: function () { navigate('projects'); } },
      { ic: '<svg class="gi" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6.5h11M9 12h11M9 17.5h11M4 6.5h.01M4 12h.01M4 17.5h.01"/></svg>', label: '업무', meta: '이동', run: function () { navigate('work'); } },
      { ic: '<svg class="gi" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 20v-8M12 20V5M19 20v-11"/></svg>', label: '분석', meta: '이동', run: function () { navigate('report'); } },
      { ic: '<svg class="gi" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 12a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M2.5 20c.5-4 3-6 6.5-6s6 2 6.5 6M17 14.5c2.400.5 3.800 2.500 4.200 5.500"/></svg>', label: '직원', meta: '이동', run: function () { navigate('people'); } },
      { ic: '<svg class="gi" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>', label: '새 프로젝트', meta: '만들기', run: function () { editProject(); } },
      { ic: '<svg class="gi" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19h3L19 8l-3-3L5 16z"/></svg>', label: '새 업무', meta: '만들기', run: function () { editTask(''); } },
      { ic: '<svg class="gi" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 12a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7M5 20c.5-4 3-6 7-6s6.500 2 7 6"/></svg>', label: '보조 직원 추가', meta: '만들기', run: function () { editMember(''); } },
      { ic: '<svg class="gi" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16M12 4v16"/></svg>', label: '테마 전환', meta: '설정', run: function () { toggleTheme(); } },
      { ic: '<svg class="gi" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4"/></svg>', label: '설정과 백업', meta: '이동', run: function () { navigate('more'); } }
    ];
  }

  function build(q) {
    var ql = (q || '').trim().toLowerCase();
    var groups = [];
    var navs = navItems().filter(function (n) { return !ql || n.label.toLowerCase().indexOf(ql) >= 0; });
    if (navs.length) groups.push({ title: '명령', rows: navs });

    if (typeof data !== 'undefined' && data) {
      var ps = (data.projects || []).filter(function (p) { return !ql || (p.name || '').toLowerCase().indexOf(ql) >= 0; }).slice(0, 6);
      if (ps.length) groups.push({
        title: '프로젝트', rows: ps.map(function (p) {
          return { ic: '<svg class="gi" viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 7.5h6l2 2.5h9v9h-17z"/></svg>', label: p.name, meta: p.status === 'completed' ? '완료' : '진행', run: function () { homeSelectProject(p.id, 'work'); } };
        })
      });
      var ts = (data.tasks || []).filter(function (t) { return !ql || (t.title || '').toLowerCase().indexOf(ql) >= 0; })
        .sort(function (a, b) { return String(a.due || '9999').localeCompare(String(b.due || '9999')); }).slice(0, 7);
      if (ts.length) groups.push({
        title: '업무', rows: ts.map(function (t) {
          var p = (data.projects || []).filter(function (x) { return x.id === t.projectId; })[0];
          return { ic: '<svg class="gi" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6.5h11M9 12h11M9 17.5h11M4 6.5h.01M4 12h.01M4 17.5h.01"/></svg>', label: t.title, meta: (p ? p.name + ' · ' : '') + (t.due || '기한 없음'), run: function () { pref.activeId = t.projectId; persist(); editTask(t.id); } };
        })
      });
      var ms = (data.members || []).filter(function (m) { return !ql || (m.name || '').toLowerCase().indexOf(ql) >= 0; }).slice(0, 5);
      if (ms.length) groups.push({
        title: '직원', rows: ms.map(function (m) {
          return { ic: '<svg class="gi" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 12a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M2.5 20c.5-4 3-6 6.5-6s6 2 6.5 6M17 14.5c2.400.5 3.800 2.500 4.200 5.500"/></svg>', label: m.name, meta: m.role || '직원', run: function () { editMember(m.id); } };
        })
      });
    }
    items = [];
    groups.forEach(function (g) { g.rows.forEach(function (r) { items.push(r); }); });
    if (sel >= items.length) sel = 0;
    if (!items.length) { list.innerHTML = '<div class="ux-pal-empty">일치하는 항목이 없어요.<br><span style="font-size:11.5px">프로젝트 이름, 업무 제목, 직원 이름으로 찾을 수 있어요.</span></div>'; return; }
    var html = '', n = 0;
    groups.forEach(function (g) {
      html += '<div class="ux-pal-sec">' + g.title + '</div>';
      g.rows.forEach(function (r) {
        html += '<button class="ux-pal-item' + (n === sel ? ' sel' : '') + '" data-i="' + n + '"><span class="ic">' + r.ic + '</span>' +
          '<span class="tx">' + E(r.label) + '</span><span class="meta">' + E(r.meta) + '</span></button>';
        n++;
      });
    });
    list.innerHTML = html;
  }
  function open() { if (!(history.state && history.state.pal)) history.pushState(Object.assign({}, history.state || {}, { pal: 1 }), ''); wrap.classList.add('on'); input.value = ''; sel = 0; build(''); setTimeout(function () { input.focus(); }, 30); }
  function close() { wrap.classList.remove('on'); setTimeout(function () { if (history.state && history.state.pal && !wrap.classList.contains('on')) history.back(); }, 0); }
  function run(i) {
    var it = items[i];
    if (!it) return;
    close();
    setTimeout(function () { try { it.run(); } catch (e) { console.warn(e); } }, 10);
  }
  function paintSel() {
    Array.prototype.forEach.call(list.querySelectorAll('.ux-pal-item'), function (b, i) { b.classList.toggle('sel', i === sel); });
  }
  input.addEventListener('input', function () { sel = 0; build(input.value); });
  list.addEventListener('click', function (e) {
    var b = e.target.closest('.ux-pal-item');
    if (b) run(Number(b.dataset.i));
  });
  list.addEventListener('mousemove', function (e) {
    var b = e.target.closest('.ux-pal-item');
    if (b && Number(b.dataset.i) !== sel) { sel = Number(b.dataset.i); paintSel(); }
  });
  wrap.addEventListener('click', function (e) { if (e.target === wrap) close(); });
  document.addEventListener('keydown', function (e) {
    var openNow = wrap.classList.contains('on');
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openNow ? close() : open(); return; }
    if (!openNow) return;
    if (e.key === 'Escape') { close(); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(items.length - 1, sel + 1); paintSel(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, sel - 1); paintSel(); }
    else if (e.key === 'Enter') { e.preventDefault(); run(sel); }
  });

  /* ---------- top bar trigger ---------- */
  function addTrigger() {
    var top = document.querySelector('.topright');
    if (!top || top.querySelector('.ux-cmd-btn')) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'ux-cmd-btn';
    b.setAttribute('aria-label', '검색');
    b.innerHTML = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><span>검색</span><kbd>⌘K</kbd>';
    b.addEventListener('click', open);
    top.insertBefore(b, top.firstChild);
  }

  /* ---------- PWA ---------- */
  function pwa() {
    var chip = document.createElement('div');
    chip.className = 'ux-chip';
    chip.innerHTML = '<span>오프라인 · 저장된 프로젝트는 그대로 보여요</span>';
    document.body.appendChild(chip);
    function net() { chip.classList.toggle('offline', !navigator.onLine); chip.classList.toggle('on', !navigator.onLine); }
    window.addEventListener('online', net); window.addEventListener('offline', net); net();

    if ('serviceWorker' in navigator) {
      window.addEventListener('load', function () {
        navigator.serviceWorker.register('./sw.js').then(function (reg) {
          function watch(w) {
            w.addEventListener('statechange', function () {
              if (w.state === 'installed' && navigator.serviceWorker.controller && typeof toast === 'function') toast('새 버전이 있어요. 다시 열면 바뀌어요');
            });
          }
          if (reg.installing) watch(reg.installing);
          reg.addEventListener('updatefound', function () { if (reg.installing) watch(reg.installing); });
        }).catch(function (e) { console.warn('SW', e); });
      });
    }

    var deferred = null, btn = null;
    window.addEventListener('beforeinstallprompt', function (e) {
      e.preventDefault(); deferred = e;
      if (btn) return;
      btn = document.createElement('button');
      btn.className = 'ux-install';
      btn.innerHTML = '앱으로 설치';
      btn.addEventListener('click', function () {
        if (!deferred) return;
        deferred.prompt();
        deferred.userChoice.finally(function () { deferred = null; if (btn) { btn.remove(); btn = null; } });
      });
      document.body.appendChild(btn);
    });
    window.addEventListener('appinstalled', function () { if (btn) { btn.remove(); btn = null; } });
  }

  /* ---------- 뒤로 가기: 창, 검색, 다른 메뉴 순서로 닫고 홈으로 ---------- */
  /* 휴대폰 뒤로 가기: 열린 창 → 이전 화면 → 앱 밖 순서로 물러난다.
     depth()는 지금 몇 겹 들어와 있는지, closeTop()은 맨 위 한 겹을 닫는 함수.
     settled()는 겹을 줄인 뒤 주소(#…)를 지금 화면에 맞출 때만 쓴다.
     포트폴리오 같은 다른 화면 안에 끼워 열렸을 때는 바깥 쪽 뒤로 가기에 맡긴다. */
  function backNav(depth, closeTop, settled){
    if(window.top!==window) return function(){};
    function lv(s){ return (s&&s.bn)|0; }
    var n=lv(history.state), wait=0;
    function sync(){
      if(wait) return;
      var d=depth();
      if(d>n){ while(n<d) history.pushState({bn:++n},''); }
      else if(d<n){
        var k=n-d; n=d;
        wait=setTimeout(function(){ wait=0; sync(); },700);
        history.go(-k);
      }
    }
    window.addEventListener('popstate',function(e){
      n=lv(e.state);
      if(wait){ clearTimeout(wait); wait=0; if(settled) settled(); sync(); return; }
      var g=0;
      while(depth()>n && g++<8) closeTop();
      sync();
    });
    function later(){ setTimeout(sync,0); setTimeout(sync,90); }
    ['click','keyup','change','submit'].forEach(function(t){ document.addEventListener(t,later,true); });
    later();
    return sync;
  }
  function bindBack() {
    var m = document.getElementById('modal');
    backNav(function () {
      return (page !== 'home' ? 1 : 0) + (m.classList.contains('open') ? 1 : 0) + (wrap.classList.contains('on') ? 1 : 0);
    }, function () {
      if (wrap.classList.contains('on')) close();
      else if (m.classList.contains('open')) closeModal();
      else navigate('home');
    });
  }

  var origRender = window.render;
  window.render = function () {
    var r = origRender.apply(this, arguments);
    try { addTrigger(); } catch (e) {}
    return r;
  };
  function boot() {
    try { addTrigger(); } catch (e) {}
    try { bindBack(); } catch (e) {}
    pwa();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
