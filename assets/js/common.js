// ─────────────────────────────────────────────────────────────────────────────
// common.js — 모든 페이지 공통 도구 (views/common/header.jsp 에서 layout.js 보다 먼저 불러옴)
//
//   KOB.reducedMotion          사용자가 '동작 줄이기'를 켰는지 (true 면 효과 생략)
//   KOB.isFullPage()           HOME 넓은 화면에서 fullPage 로 한 화면씩 넘기는 중인지
//   KOB.isPastFirstScreen()    fullPage 첫 화면이 아닌지
//   KOB.themeAt(y)             화면 높이 y 위치에 걸친 섹션의 data-theme ('dark' | 'light' | null)
//   KOB.onViewChange(fn)       스크롤 · 화면 크기 · fullPage 화면 이동 때마다 fn 실행
//   KOB.fieldError(input, 문구)  입력 칸 빨간 표시 + 커서 이동 + 화면 아래 토스트
//   KOB.clearErrorOnInput(칸들)  다시 입력하면 그 칸의 빨간 표시를 바로 지움
//   KOB.digitsOnly(input, 길이)  숫자만 입력되게 (길이를 주면 그 자리수까지만)
//
//   KOBPopup.open(el) / KOBPopup.close(el)   공통 팝업 (assets/css/components/popup.css)
//   KOBTip.show('문구')                       화면 아래 검은 토스트
// ─────────────────────────────────────────────────────────────────────────────
(function () {
  var root = document.documentElement;
  var KOB = window.KOB = {};

  KOB.reducedMotion = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  KOB.isFullPage = function () {
    return root.classList.contains('fp-enabled') && !document.body.classList.contains('fp-responsive');
  };
  // fullPage 는 body 에 fp-viewing-<현재 화면 anchor> 를 붙임
  KOB.isPastFirstScreen = function () {
    return !/(^|\s)fp-viewing-(home|0)(\s|$)/.test(document.body.className);
  };

  KOB.themeAt = function (y) {
    var theme = null;
    Array.prototype.some.call(document.querySelectorAll('[data-theme]'), function (sec) {
      var b = sec.getBoundingClientRect();
      if (b.height && b.top <= y && b.bottom > y) { theme = sec.getAttribute('data-theme'); return true; }
      return false;
    });
    return theme;
  };

  KOB.onViewChange = function (fn) {
    window.addEventListener('scroll', fn, { passive: true });
    window.addEventListener('resize', fn);
    // fullPage 화면 이동: body 의 class 가 바뀌고, transform 이동이 끝나면 한 번 더 확인
    new MutationObserver(fn).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    document.addEventListener('transitionend', function (e) {
      var t = e.target;
      if (t === document.getElementById('main') || (t.classList && t.classList.contains('fp-section'))) fn();
    }, true);
    fn();
  };

  // 휴대폰에서 화면이 튀지 않게 focus 는 preventScroll
  KOB.fieldError = function (input, message) {
    var wrap = input.closest('.lg-field') || input.parentNode;
    wrap.classList.add('is-invalid');
    input.focus({ preventScroll: true });
    if (message && window.KOBTip) KOBTip.show(message);
  };
  KOB.clearErrorOnInput = function (inputs) {
    Array.prototype.forEach.call(inputs, function (input) {
      input.addEventListener('input', function () { (input.closest('.lg-field') || input.parentNode).classList.remove('is-invalid'); });
    });
  };
  KOB.digitsOnly = function (input, maxLength) {
    input.addEventListener('input', function () {
      var v = input.value.replace(/\D/g, '');
      if (maxLength) v = v.slice(0, maxLength);
      if (v !== input.value) input.value = v;
    });
  };
})();

// ── 공통 팝업 · 토스트
// 공통 팝업 열기 · 닫기 (스타일은 assets/css/components/popup.css)
// - 여는 버튼: data-popup-open="팝업 id"  /  닫는 버튼: 팝업 안의 data-close
// - 닫을 때는 내려가는 효과가 끝난 뒤 실제로 닫음 (Esc · 바깥 클릭도 같음)
// - 다른 스크립트에서: KOBPopup.open(el) / KOBPopup.close(el). 닫힌 뒤에는 팝업에서 'close' 이벤트가 발생
(function () {
  var reduce = KOB.reducedMotion;
  var opener = new WeakMap();
  function open(el) {
    if (!el || el.open) return;
    opener.set(el, document.activeElement);
    el.classList.remove('is-closing');
    if (el.showModal) el.showModal(); else el.setAttribute('open', '');
    document.documentElement.style.overflow = 'hidden';
    document.dispatchEvent(new CustomEvent('kob:popup', { detail: { open: true, el: el } }));
  }
  function finish(el) {
    el.classList.remove('is-closing');
    if (el.close) el.close(); else { el.removeAttribute('open'); el.dispatchEvent(new Event('close')); }
  }
  function close(el) {
    if (!el || !el.open || el.classList.contains('is-closing')) return;
    if (reduce) { finish(el); return; }
    el.classList.add('is-closing');
    var done = false;
    function end(e) {
      if (e && e.target !== el) return;
      if (done) return; done = true;
      el.removeEventListener('animationend', end);
      finish(el);
    }
    el.addEventListener('animationend', end);
    setTimeout(end, 500); // 혹시 animationend 가 오지 않으면
  }
  function wire(el) {
    if (el.__popup) return; el.__popup = true;
    el.addEventListener('cancel', function (e) { e.preventDefault(); close(el); }); // Esc
    el.addEventListener('click', function (e) {
      if (e.target === el) close(el); // 바깥(어두운 배경)
      else if (e.target.closest('[data-close]')) close(el);
    });
    el.addEventListener('close', function () {
      document.documentElement.style.overflow = '';
      document.dispatchEvent(new CustomEvent('kob:popup', { detail: { open: false, el: el } }));
      var o = opener.get(el); if (o && o.focus) o.focus();
    });
  }
  Array.prototype.forEach.call(document.querySelectorAll('dialog.popup'), wire);
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-popup-open]');
    if (!b) return;
    var el = document.getElementById(b.getAttribute('data-popup-open'));
    if (!el) return;
    e.preventDefault(); wire(el); open(el);
  });
  window.KOBPopup = { open: function (el) { wire(el); open(el); }, close: close };
})();

// 들어오면 자동으로 뜨는 팝업 (예: 서비스 안내 views/common/service-popup.jsp)
// - <dialog class="popup" data-popup-auto data-popup-key="저장 이름">  → 페이지가 다 뜬 뒤 열림
// - 안의 data-popup-hide-today 버튼: 이 브라우저에서 오늘 자정까지 다시 안 뜸
//   (미리보기 data-popup-preview 에서는 저장하지 않고 닫기만 함. 주소에 ?popup=reset 을 붙이면 저장한 '오늘 하루 보지 않기'를 지움)
// - 문 열림 · 닫힘은 document 의 'kob:popup' 이벤트로 알려줌 (HOME 은 이때 한 화면씩 넘기기를 멈춤: pages/home.js)
(function () {
  function today() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function load(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function save(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function drop(k) { try { localStorage.removeItem(k); } catch (e) {} }
  var reset = /[?&]popup=reset(?:&|$)/.test(location.search);
  Array.prototype.forEach.call(document.querySelectorAll('dialog.popup[data-popup-auto]'), function (el) {
    var key = el.getAttribute('data-popup-key') || el.id;
    var preview = el.hasAttribute('data-popup-preview');
    if (reset) drop(key);
    if (!preview && load(key) === today()) return;
    el.addEventListener('click', function (e) {
      if (!e.target.closest('[data-popup-hide-today]')) return;
      if (!preview) save(key, today());
      KOBPopup.close(el);
    });
    function show() { setTimeout(function () { KOBPopup.open(el); }, 500); }
    if (document.readyState === 'complete') show(); else window.addEventListener('load', show);
  });
})();

// 검은 토스트 안내: KOBTip.show('문구') (예전처럼 KOBTip.show(칸, '문구') 도 됨) → 화면 아래 가운데에 2.4초 동안
(function () {
  var tip = null, timer = null;
  function hide() { if (!tip) return; var t = tip; tip = null; t.classList.remove('is-show'); setTimeout(function () { t.remove(); }, 400); }
  function keyboard() { // 휴대폰 키보드에 가려지지 않게 그 높이만큼 띄움
    var v = window.visualViewport;
    return v ? Math.max(0, window.innerHeight - v.height - v.offsetTop) : 0;
  }
  function show(a, b) {
    var text = typeof a === 'string' ? a : b;
    hide(); clearTimeout(timer);
    tip = document.createElement('div');
    tip.className = 'kob-tip'; tip.setAttribute('role', 'alert'); tip.textContent = text;
    tip.style.setProperty('--kb', keyboard() + 'px');
    document.body.appendChild(tip);
    var t = tip; requestAnimationFrame(function () { requestAnimationFrame(function () { t.classList.add('is-show'); }); });
    timer = setTimeout(hide, 2400);
  }
  if (window.visualViewport) visualViewport.addEventListener('resize', function () { if (tip) tip.style.setProperty('--kb', keyboard() + 'px'); });
  window.KOBTip = { show: show, hide: hide };
})();
