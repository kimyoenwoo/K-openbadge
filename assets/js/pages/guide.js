// ─────────────────────────────────────────────────────────────────────────────
// pages/guide.js — 이용가이드 (views/guide)
// ─────────────────────────────────────────────────────────────────────────────
// 이용가이드: 단락(.gd-row)마다 흐림 → 또렷하게 나타나기 (스타일은 assets/css/pages/guide.css)
// - 단락이 화면에 들어오면 그 단락 안의 내용이 "화면에 보이는 순서대로" 하나씩 나타납니다.
//   제목(글자 하나씩) → 설명 줄 → 참고 문구 → 영상 → 단계 카드
//   (휴대폰 · PC 배치가 달라도 CSS order 를 읽어 실제 보이는 순서를 따름)
// - 늦게 나오는 시간은 단락 안에서만 계산하므로, 아래 단락도 들어오자마자 바로 시작합니다.
// - 단락의 어느 부분이든 화면에 들어오면 시작 → 아래에서 위로 거슬러 올라와도 빈 칸으로 남지 않음
// ※ 서비스소개(pages/about.js)는 따로 동작합니다.
document.documentElement.classList.add('blur-in-ready'); // 이 스크립트가 실행됐을 때만 흐림 효과용으로 숨김 (pages/guide.css)
(function () {
  var root = document.documentElement;
  var rows = Array.prototype.slice.call(document.querySelectorAll('.gd-row'));
  if (!rows.length) return;
  var CHAR = 0.04;   // 제목 글자 사이 (초)
  var GAP = 0.22;    // 다음 내용까지 (초)

  // 제목 글자를 하나씩 span 으로 감쌈 (--i: 제목 안에서의 순서). 줄바꿈 <br> 은 그대로, 강조 요소는 한 덩어리
  function splitTitle(el) {
    var n = 0;
    el.setAttribute('aria-label', el.textContent);
    Array.prototype.slice.call(el.childNodes).forEach(function (node) {
      if (node.nodeType === 3) {
        var frag = document.createDocumentFragment();
        Array.prototype.forEach.call(node.textContent, function (ch) {
          if (ch === ' ') { frag.appendChild(document.createTextNode(' ')); return; }
          var span = document.createElement('span');
          span.className = 'br-char'; span.setAttribute('aria-hidden', 'true');
          span.style.setProperty('--i', n++); span.textContent = ch;
          frag.appendChild(span);
        });
        el.replaceChild(frag, node);
      } else if (node.nodeType === 1 && node.tagName !== 'BR') {
        node.classList.add('br-char'); node.setAttribute('aria-hidden', 'true');
        node.style.setProperty('--i', n); n += 3;
      }
    });
    return n;
  }

  // 단락마다 보이는 순서(CSS order → 마크업 순서)대로 늦출 시간(--d)을 정함
  function schedule(row) {
    var items = Array.prototype.slice.call(row.querySelectorAll('[data-blur-reveal],[data-blur-reveal-line],[data-blur-in]'));
    items.forEach(function (el, i) { el.__dom = i; });
    items.sort(function (a, b) {
      var oa = parseInt(getComputedStyle(a).order, 10) || 0, ob = parseInt(getComputedStyle(b).order, 10) || 0;
      return oa - ob || a.__dom - b.__dom;
    });
    var t = 0;
    items.forEach(function (el) {
      el.style.setProperty('--d', t.toFixed(2) + 's');
      if (el.hasAttribute('data-blur-reveal')) t += splitTitle(el) * CHAR + 0.25;
      else if (el.hasAttribute('data-blur-in')) t += 0.45; // 영상은 조금 더 머문 뒤 다음 내용
      else t += GAP;
    });
    return items;
  }

  var plan = rows.map(function (row) { return { row: row, items: schedule(row) }; });
  function show(p) {
    p.items.forEach(function (el) { el.classList.add(el.hasAttribute('data-blur-in') ? 'is-in' : 'is-revealed'); });
  }
  function hide(p) {
    p.items.forEach(function (el) { el.classList.remove('is-in', 'is-revealed'); });
  }
  var io = null, ready = false;

  // 서브페이지 시작 장면(큰 제목 → 작은 제목)이 끝난 뒤에 시작
  function introBusy() { return root.classList.contains('pt-intro') || (root.classList.contains('pt-ready') && !root.classList.contains('pt-play')); }
  function whenReady(fn) {
    if (!introBusy()) { setTimeout(fn, root.classList.contains('pt-play') ? 900 : 0); return; }
    var mo = new MutationObserver(function () { if (!introBusy()) { mo.disconnect(); setTimeout(fn, 900); } });
    mo.observe(root, { attributes: true, attributeFilter: ['class'] });
  }

  whenReady(function () {
    ready = true;
    if (!('IntersectionObserver' in window)) { plan.forEach(show); return; }
    io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        plan.forEach(function (p) { if (p.row === e.target) show(p); });
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0 });
    rows.forEach(function (row) { io.observe(row); });
  });

  // ── 가이드 탭: ALL 이면 전부, 아니면 고른 가이드 한 단락만 보여 줌 (views/guide/index.jsp .gd-tabs)
  // - 바꿀 때마다 보이는 단락의 나타나기 효과를 처음부터 다시 재생
  // - 주소에 #gd-wallet 처럼 단락 id 가 있으면 그 탭으로 시작. 탭을 누르면 주소 # 도 바뀜 (공유 · 새로고침 시 유지)
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.gd-tab'));
  var bar = document.querySelector('.gd-tabbar');
  // 휴대폰용 드롭다운 (버튼 + 펼치는 목록)
  var dd = document.querySelector('.gd-select-wrap'), ddBtn = document.getElementById('gd-select'), ddList = document.getElementById('gd-select-list');
  var ddOpts = ddList ? Array.prototype.slice.call(ddList.querySelectorAll('[role=option]')) : [];
  var ddFocus = 0;
  function setPicker(id) {
    ddOpts.forEach(function (o, i) {
      var on = o.getAttribute('data-value') === id;
      o.setAttribute('aria-selected', on ? 'true' : 'false');
      if (on && ddBtn) {
        var no = o.querySelector('.gd-opt-no').textContent;
        ddBtn.querySelector('.gd-select-no').textContent = no;
        ddBtn.querySelector('.gd-select-label').textContent = o.textContent.replace(no, '');
        ddFocus = i;
      }
    });
  }
  function focusOpt(i) {
    ddFocus = (i + ddOpts.length) % ddOpts.length;
    ddOpts.forEach(function (o, k) { o.classList.toggle('is-focus', k === ddFocus); });
    ddList.setAttribute('aria-activedescendant', ddOpts[ddFocus].id);
  }
  function openDD() {
    ddList.hidden = false;
    requestAnimationFrame(function () { dd.classList.add('is-open'); });
    ddBtn.setAttribute('aria-expanded', 'true');
    focusOpt(ddFocus); ddList.focus({ preventScroll: true });
  }
  function closeDD(toButton) {
    if (!dd.classList.contains('is-open')) return;
    dd.classList.remove('is-open');
    ddBtn.setAttribute('aria-expanded', 'false');
    setTimeout(function () { if (!dd.classList.contains('is-open')) ddList.hidden = true; }, 250);
    if (toButton) ddBtn.focus({ preventScroll: true });
  }
  function rowId(row) { return row.getAttribute('aria-labelledby'); }
  function select(id, scroll) {
    if (id !== 'all' && !rows.some(function (r) { return rowId(r) === id; })) id = 'all';
    tabs.forEach(function (t) {
      var on = t.getAttribute('data-tab') === id;
      t.classList.toggle('is-active', on); t.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    setPicker(id);
    var first = true;
    plan.forEach(function (p) {
      var visible = id === 'all' || rowId(p.row) === id;
      p.row.hidden = !visible;
      p.row.classList.toggle('is-first', visible && first);
      if (visible) first = false;
      if (!ready) return;
      hide(p);
      if (!visible) return;
      if (io) { io.unobserve(p.row); requestAnimationFrame(function () { io.observe(p.row); }); }
      else show(p);
    });
    // 탭 바로 아래부터 보이도록 (이미 그보다 위에 있으면 그대로)
    if (scroll && bar) {
      var top = bar.parentNode.getBoundingClientRect().top + window.scrollY - (parseInt(getComputedStyle(bar).top, 10) || 0);
      if (window.scrollY > top) window.scrollTo({ top: top, behavior: 'auto' });
    }
  }
  function choose(id) {
    select(id, true);
    if (history.replaceState) {
      var url = new URL(location.href);
      url.hash = id === 'all' ? '' : id;
      history.replaceState(null, '', url.href);
    }
  }
  tabs.forEach(function (t) { t.addEventListener('click', function () { choose(t.getAttribute('data-tab')); }); });
  if (dd && ddBtn && ddList) {
    ddOpts.forEach(function (o, i) {
      o.id = 'gd-opt-' + i;
      o.addEventListener('click', function () { closeDD(true); choose(o.getAttribute('data-value')); });
    });
    ddBtn.addEventListener('click', function () { if (dd.classList.contains('is-open')) closeDD(); else openDD(); });
    ddBtn.addEventListener('keydown', function (e) { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); openDD(); } });
    ddList.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); focusOpt(ddFocus + 1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); focusOpt(ddFocus - 1); }
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ddOpts[ddFocus].click(); }
      else if (e.key === 'Escape') { e.preventDefault(); closeDD(true); }
      else if (e.key === 'Tab') closeDD();
    });
    document.addEventListener('click', function (e) { if (!dd.contains(e.target)) closeDD(); });
  }
  var start = (location.hash || '').slice(1);
  if (start) { select(start, false); window.scrollTo(0, 0); }
  // 같은 페이지에서 주소 # 만 바뀌어도 (예: 다른 곳의 #gd-wallet 링크) 그 탭으로
  window.addEventListener('hashchange', function () { select((location.hash || '').slice(1) || 'all', true); });
})();

// 안내 영상 (스타일은 assets/css/pages/guide.css "영상 크게 보기")
// - 처음 화면에 보이면(흐림 효과가 끝난 뒤) "클릭하면 영상을 크게 보실 수 있습니다" 안내가 잠깐 뜨고, 사라지면서 재생 시작
// - 오른쪽 아래 확대 아이콘은 계속 보이고, 영상 어디를 눌러도 크게 보기 창이 열림 (휴대폰도 같음, 문구는 "누르면")
// - 크게 보기 창: 같은 영상을 보던 지점부터, 재생 막대 · 전체 화면 버튼 포함. 닫으면 작은 영상이 이어서 재생
// - 화면 밖에 있는 영상은 일시정지해 성능 절약
(function () {
  var medias = Array.prototype.filter.call(document.querySelectorAll('.gd-media'), function (m) { return m.querySelector('video'); });
  if (!medias.length) return;
  var touch = window.matchMedia && matchMedia('(hover: none), (pointer: coarse)').matches;
  var HINT = (touch ? '누르면' : '클릭하면') + ' 영상을 크게 보실 수 있습니다';
  var ICON = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>';
  function play(v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
  function inView(el) { var r = el.getBoundingClientRect(); return r.height > 0 && r.bottom > innerHeight * 0.2 && r.top < innerHeight * 0.8; }

  // 크게 보기 창 (하나를 만들어 같이 씀)
  var viewer = null, big, bigTitle, current = null;
  function openViewer(small, title) {
    if (!viewer) {
      viewer = document.createElement('dialog');
      viewer.className = 'popup gd-viewer';
      viewer.setAttribute('aria-label', '안내 영상 크게 보기');
      viewer.innerHTML = '<p class="gd-viewer-title"></p>' +
        '<button type="button" class="gd-viewer-close" data-close aria-label="닫기"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
        '<video controls playsinline loop muted preload="auto"></video>';
      document.body.appendChild(viewer);
      big = viewer.querySelector('video'); bigTitle = viewer.querySelector('.gd-viewer-title');
      viewer.addEventListener('close', function () {
        big.pause();
        if (current && current.__state === 'playing' && inView(current)) play(current);
      });
    }
    current = small; small.pause();
    bigTitle.textContent = title;
    var src = small.currentSrc || small.querySelector('source').src, at = small.currentTime || 0;
    big.poster = small.poster;
    if (big.getAttribute('src') !== src) {
      big.src = src;
      big.addEventListener('loadedmetadata', function once() { big.removeEventListener('loadedmetadata', once); try { big.currentTime = at; } catch (e) {} });
    } else { try { big.currentTime = at; } catch (e) {} }
    KOBPopup.open(viewer);
    play(big);
  }

  medias.forEach(function (m) {
    var video = m.querySelector('video');
    var row = m.closest('.gd-row'), titleEl = row && row.querySelector('.gd-title');
    var title = titleEl ? (titleEl.getAttribute('aria-label') || titleEl.textContent) : '안내 영상';
    var btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'gd-zoom';
    btn.setAttribute('aria-label', title + ' 영상 크게 보기');
    btn.innerHTML = '<span class="gd-zoom-hint" aria-hidden="true">' + ICON + HINT + '</span><span class="gd-zoom-icon" aria-hidden="true">' + ICON + '</span>';
    m.appendChild(btn);
    btn.addEventListener('click', function () { m.classList.remove('is-hint'); video.__state = 'playing'; openViewer(video, title); });

    video.__state = 'new'; // new → hint(안내 중) → playing
    var visible = false;
    function revealed() { return !document.documentElement.classList.contains('blur-in-ready') || m.classList.contains('is-in'); }
    function startHint() {
      video.__state = 'hint';
      (function wait() {
        if (!revealed() || (row && row.hidden)) { setTimeout(wait, 200); return; }
        setTimeout(function () {
          if (video.__state !== 'hint') return;
          m.classList.add('is-hint');
          setTimeout(function () {
            m.classList.remove('is-hint');
            if (video.__state !== 'hint') return;
            video.__state = 'playing';
            if (visible && !(viewer && viewer.open)) play(video);
          }, 2600);
        }, 1000); // 흐림 → 또렷 효과가 끝날 즈음
      })();
    }
    if (!('IntersectionObserver' in window)) { video.__state = 'playing'; play(video); return; }
    new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        visible = e.isIntersecting && e.intersectionRatio >= 0.35;
        if (visible) {
          if (video.__state === 'new') startHint();
          else if (video.__state === 'playing' && !(viewer && viewer.open)) play(video);
        } else video.pause();
      });
    }, { threshold: [0, 0.35] }).observe(video);
  });
})();
