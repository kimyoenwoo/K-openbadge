// ─────────────────────────────────────────────────────────────────────────────
// layout.js — 모든 페이지의 틀(헤더 · 맨 위로 버튼 · 서브페이지 머리글 · 떠오르는 효과)
// views/common/header.jsp 에서 common.js 다음에 불러옵니다. (KOB 도구 사용)
//   1. 헤더           모바일 메뉴, 스크롤 시 배경, 헤더 아래 화면 밝기, 언어 메뉴   (layout.css)
//   2. 맨 위로 버튼    footer.jsp 의 .top-btn                                     (layout.css)
//   3. 서브페이지 머리글 시작 장면                                                (subpage.css)
//   4. 떠오르는 효과   .rise                                                      (components/rise.css)
// ─────────────────────────────────────────────────────────────────────────────

// ── 1. 헤더
(function () {
  var header = document.querySelector('.site-header');
  if (!header) return;
  var body = document.body;

  // 모바일 메뉴: 오른쪽에서 밀려 나오는 패널 (바깥 · 메뉴 클릭, Esc 로 닫힘)
  var toggle = header.querySelector('.menu-toggle');
  var panel = header.querySelector('.nav-panel');
  function setOpen(open) {
    header.classList.toggle('is-open', open);
    if (toggle) {
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
    }
    body.style.overflow = open ? 'hidden' : '';
    // HOME(fullPage): 메뉴가 열려 있는 동안 화면 넘김 멈춤
    if (window.jQuery && jQuery.fn.fullpage && document.documentElement.classList.contains('fp-enabled')) {
      try { jQuery.fn.fullpage.setAllowScrolling(!open); jQuery.fn.fullpage.setKeyboardScrolling(!open); } catch (e) {}
    }
  }
  if (toggle) toggle.addEventListener('click', function () { setOpen(!header.classList.contains('is-open')); });
  document.addEventListener('click', function (event) {
    if (!header.classList.contains('is-open')) return;
    if (toggle && toggle.contains(event.target)) return;
    if (panel && panel.contains(event.target) && !event.target.closest('a')) return;
    setOpen(false); // 패널 바깥(어두운 부분)이나 메뉴 링크를 누르면 닫힘
  });
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && header.classList.contains('is-open')) setOpen(false);
  });
  window.addEventListener('resize', function () {
    if (window.innerWidth > 900 && header.classList.contains('is-open')) setOpen(false);
  });

  // 스크롤하면 반투명 + 블러 배경(.is-scrolled), 헤더 바로 아래 화면이 밝으면 .on-light
  KOB.onViewChange(function () {
    // HOME(fullPage)은 첫 화면이 아니면, 일반 페이지는 조금이라도 내려가면 블러 배경
    header.classList.toggle('is-scrolled', KOB.isFullPage() ? KOB.isPastFirstScreen() : window.scrollY > 8);
    // data-theme 표시가 없는 곳(서브페이지 본문)은 밝은 화면으로 봄
    header.classList.toggle('on-light', KOB.themeAt(header.offsetHeight + 1) !== 'dark');
  });

  // 언어 메뉴: 바깥 클릭 · Esc 로 닫기
  var lang = header.querySelector('.lang');
  if (lang) {
    document.addEventListener('click', function (event) { if (lang.open && !lang.contains(event.target)) lang.open = false; });
    document.addEventListener('keydown', function (event) { if (event.key === 'Escape') lang.open = false; });
  }
})();

// ── 2. 맨 위로 버튼: 페이지 맨 위가 아니면 나타나고, 누르면 맨 위로 이동
//    HOME(fullPage)에서는 첫 화면이 아닐 때 나타나고, 누르면 첫 화면으로 이동
(function () {
  var btn = document.querySelector('.top-btn');
  if (!btn) return;
  KOB.onViewChange(function () {
    btn.classList.toggle('is-show', KOB.isFullPage() ? KOB.isPastFirstScreen() : window.scrollY > 300);
    // 버튼 바로 뒤가 어두운 섹션(data-theme="dark")이면 .on-dark → 반투명 흰색 버튼
    var r = btn.getBoundingClientRect();
    btn.classList.toggle('on-dark', KOB.themeAt(r.top + r.height / 2) === 'dark');
  });
  btn.addEventListener('click', function () {
    if (KOB.isFullPage() && window.jQuery && jQuery.fn.fullpage && jQuery.fn.fullpage.moveTo) { jQuery.fn.fullpage.moveTo(1); return; }
    window.scrollTo({ top: 0, behavior: KOB.reducedMotion ? 'auto' : 'smooth' });
  });
})();

// ── 3. 서브페이지 머리글 시작 장면 (스크롤과 상관없이 자동)
// 1) 화면 가운데에 제목을 크게 보여줌 → 2) 잠시 뒤 작아지며 왼쪽 위 제자리로 이동 → 3) 설명과 본문이 나타남
// 제목은 원래 작은 크기로 제자리에 있고, 처음에만 transform 으로 크게·가운데로 옮겨 두었다가 풀어 줍니다. (스타일: subpage.css)
(function () {
  var root = document.documentElement;
  var head = document.querySelector('.page-head');
  var h1 = head && head.querySelector('h1');
  if (!h1) return;

  var reduced = KOB.reducedMotion;
  // 동작 줄이기 설정이거나, 이미 스크롤된 위치로 열렸으면(뒤로 가기 등) 시작 장면 없이 바로 보여줌
  if (reduced || window.scrollY > 10) { root.classList.remove('pt-intro'); return; }
  root.classList.add('pt-intro'); // layout.jsp 에서 미리 붙여 두지만 혹시 없을 때를 대비

  function start() {
    var vw = root.clientWidth, vh = window.innerHeight;
    var headerH = (document.querySelector('.site-header') || {}).offsetHeight || 72;
    var r = h1.getBoundingClientRect();
    var small = parseFloat(getComputedStyle(h1).fontSize);
    var big = Math.min(140, Math.max(44, vw * 0.084));          // 큰 제목 글자 크기
    var s = Math.min(big / small, (vw - 48) / r.width);           // 화면 폭을 넘지 않게
    var x = (vw - r.width * s) / 2 - r.left;
    var y = (vh - r.height * s) / 2 + headerH / 3 - r.top;
    h1.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + s + ')';

    root.classList.add('pt-ready');
    root.classList.remove('pt-intro');
    // 큰 제목을 잠깐 보여준 뒤 이동
    setTimeout(function () {
      root.classList.add('pt-play');
      h1.style.transform = '';
      // 끝나면 정리 (본문 transform 이 남아 있으면 sticky 등 레이아웃에 영향을 줄 수 있음)
      setTimeout(function () { root.classList.remove('pt-ready', 'pt-play'); }, 2200);
    }, 750);
  }

  // 웹폰트가 적용된 뒤 크기를 재야 위치가 정확함 (너무 오래 걸리면 그냥 시작)
  var started = false;
  function go() { if (!started) { started = true; requestAnimationFrame(start); } }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(go);
  setTimeout(go, 600);
})();

// ── 4. 공통 "촥 올라오는" 효과: 아래 목록의 요소들에 .rise 를 붙이고, 같은 묶음 안에서 순서(--rise-i)대로 조금씩 늦게 떠오르게 합니다.
// 스타일은 assets/css/components/rise.css. 효과를 넣을 곳을 늘리려면 GROUPS 에 선택자를 추가하면 됩니다.
// 각 항목: [묶음 선택자, 묶음 안에서 떠오를 요소 선택자]
(function () {
  if (KOB.reducedMotion) return;
  var GROUPS = [
    // HOME
    ['#sec-about .brand-intro', '.brand-fill, .brand-desc, .brand-link'],
    ['#sec-use .uses-head', 'h2, .uses-side > *'],
    ['#sec-use .use-process', '.use-process-title'],
    ['#sec-news .nf-head', 'h2, .nf-all'],
    ['#sec-news .nf-grid', '.nf-tab, #nf-panel-news .nf-item'],
    ['#sec-contact .pt-head', ':scope > *'],
    ['#sec-contact', ':scope > .pt-marquee, :scope > .pt-links'],
    ['.home-cta .cta-card', '.cta-text > *, .cta-btn'],
    // 서브페이지
    // 서브페이지 머리글(.page-title)은 layout.js 가 직접 움직이므로 제외
    // 서비스소개 카드(.ob-card)는 pages/about.js 의 흐림 → 또렷하게 효과로 나타남
    ['main .intro', ':scope > *'],
    ['main .use-cases header', ':scope > *'],
    ['main .case-grid', ':scope > *'],
    ['main .showcase', ':scope > *'],
    ['main .page-body .news', ':scope > *'],
    ['main .page-body:not(.support)', ':scope > :not(.news):not(div:has(> .news))'],
    ['main .support.page-body', ':scope > *'],
    ['main .help-section', ':scope > *']
  ];
  var targets = [];
  GROUPS.forEach(function (g) {
    var groups;
    try { groups = document.querySelectorAll(g[0]); } catch (e) { return; }
    Array.prototype.forEach.call(groups, function (group) {
      var items;
      try { items = group.querySelectorAll(g[1]); } catch (e) { return; }
      Array.prototype.forEach.call(items, function (el, i) {
        if (el.classList.contains('rise')) return;
        el.classList.add('rise');
        el.style.setProperty('--rise-i', i);
        targets.push(el);
      });
    });
  });
  if (!targets.length) return;

  // 화면에 들어오면 .is-in (HOME 의 fullPage 넓은 화면에서는 CSS 가 .section.active 로 처리하므로 영향 없음)
  if (!('IntersectionObserver' in window)) { targets.forEach(function (el) { el.classList.add('is-in'); }); return; }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) { entry.target.classList.add('is-in'); io.unobserve(entry.target); }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
  targets.forEach(function (el) { io.observe(el); });
})();
