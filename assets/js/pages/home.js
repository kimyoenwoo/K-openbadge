// ─────────────────────────────────────────────────────────────────────────────
// pages/home.js — HOME (views/home). 먼저 vendor 의 swiper · jquery · fullpage 를 불러옵니다.
//   1. 첫 화면 배경 영상
//   2. 첫 화면 슬라이드 (Swiper)
//   3. NEWS & FAQ
//   4. 한 화면씩 넘기기 (fullPage) + 오른쪽 섹션 메뉴
// ─────────────────────────────────────────────────────────────────────────────

// ── 1. 첫 화면 배경 영상
// HOME 첫 화면 배경 영상: 자동 반복 재생, 재생이 시작되면 서서히 나타나게
(function () {
  var video = document.querySelector('.hero-video');
  if (!video) return;
  function show() { video.classList.add('is-playing'); }
  video.addEventListener('playing', show);
  if (!video.paused && video.readyState > 2) show();
  // 일부 브라우저는 loop 속성이 있어도 끝에서 멈추는 경우가 있어 한 번 더 보장합니다.
  video.addEventListener('ended', function () { video.currentTime = 0; video.play().catch(function () {}); });
  video.play().catch(function () {});
  // 자동재생이 막혀도 첫 프레임은 보이도록 3초 뒤에는 표시합니다.
  setTimeout(show, 3000);
})();

// ── 2. 첫 화면 슬라이드
// HOME 첫 화면 슬라이드 (Swiper 11, assets/js/vendor/swiper-bundle.min.js)
// - 페이드 전환, 무한 반복, 자동 넘김 (마우스를 올리면 잠시 멈춤)
// - 진행 막대(.slider-progress), 이전/다음(.slider-prev/.slider-next), 01 / 04 표시(.slider-current/.slider-total)
(function () {
  var root = document.querySelector('.hero-slider');
  if (!root) return;
  if (typeof Swiper === 'undefined') {
    // Swiper 를 못 불러오면 첫 슬라이드만 그대로 보여 줍니다.
    root.querySelector('.swiper-slide').classList.add('swiper-slide-active');
    return;
  }

  var bar = root.querySelector('.slider-progress span');
  var current = root.querySelector('.slider-current');
  var total = root.querySelector('.slider-total');
  var interval = parseInt(root.getAttribute('data-interval'), 10) || 6000;
  var reduced = KOB.reducedMotion;
  var count = root.querySelectorAll('.swiper-slide').length;

  function pad(n) { return n < 10 ? '0' + n : String(n); }
  if (total) total.textContent = pad(count);

  new Swiper(root.querySelector('.swiper'), {
    effect: 'fade',
    fadeEffect: { crossFade: true },
    loop: true,
    speed: reduced ? 0 : 900,
    autoplay: reduced ? false : { delay: interval, disableOnInteraction: false, pauseOnMouseEnter: true },
    navigation: { prevEl: root.querySelector('.slider-prev'), nextEl: root.querySelector('.slider-next') },
    keyboard: { enabled: true, onlyInViewport: true },
    a11y: {
      enabled: true,
      containerRoleDescriptionMessage: 'carousel',
      slideRole: 'group',
      slideLabelMessage: '{{index}} / {{slidesLength}}',
      prevSlideMessage: '이전 슬라이드',
      nextSlideMessage: '다음 슬라이드'
    },
    on: {
      init: function (swiper) {
        root.classList.add('is-ready');
        if (reduced && bar) bar.style.transform = 'scaleX(' + 1 / count + ')';
        if (current) current.textContent = pad(swiper.realIndex + 1);
      },
      slideChange: function (swiper) {
        if (current) current.textContent = pad(swiper.realIndex + 1);
        if (reduced && bar) bar.style.transform = 'scaleX(' + (swiper.realIndex + 1) / count + ')';
      },
      // 자동 넘김 남은 시간에 맞춰 진행 막대를 채웁니다. (멈추면 막대도 멈춥니다)
      autoplayTimeLeft: function (swiper, timeLeft, progress) {
        if (bar) bar.style.transform = 'scaleX(' + (1 - progress) + ')';
      }
    }
  });
})();

// ── 3. NEWS & FAQ
// HOME NEWS & FAQ
// - 탭: 누르면 해당 목록으로 바꾸고, 목록 줄들이 차례로 촥 떠오릅니다. 전체보기 버튼은 그 탭의 페이지로 이동합니다.
//   키보드: 탭에서 ←/→(↑/↓) 로 이동
// - 목록(+/−): 펼칠 때 높이가 부드럽게 늘어나며 내용이 떠오르고, 다른 항목은 부드럽게 닫힙니다.
(function () {
  var root = document.querySelector('.nf');
  if (!root) return;
  var reduced = KOB.reducedMotion;
  var tabs = Array.prototype.slice.call(root.querySelectorAll('.nf-tab'));
  var more = root.querySelector('.nf-all');

  // 목록 줄들이 차례로 떠오르는 애니메이션
  function riseItems(panel) {
    if (reduced || !panel || !panel.animate) return;
    Array.prototype.forEach.call(panel.querySelectorAll('.nf-item'), function (item, i) {
      item.animate([{ opacity: 0, transform: 'translateY(32px)' }, { opacity: 1, transform: 'none' }],
        { duration: 800, delay: i * 80, easing: 'cubic-bezier(.16,.84,.3,1)', fill: 'backwards' });
    });
  }

  function select(tab, focus) {
    if (tab.classList.contains('is-active')) { if (focus) tab.focus(); return; }
    var shown;
    tabs.forEach(function (t) {
      var on = t === tab;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
      var panel = document.getElementById(t.getAttribute('aria-controls'));
      if (panel) { panel.hidden = !on; if (on) shown = panel; }
    });
    if (more && tab.getAttribute('data-more')) more.href = tab.getAttribute('data-more');
    riseItems(shown);
    if (focus) tab.focus();
  }

  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () { select(tab); });
    tab.addEventListener('keydown', function (e) {
      var step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!step) return;
      e.preventDefault();
      e.stopPropagation(); // fullPage 의 키보드 화면 넘김이 함께 동작하지 않도록
      select(tabs[(i + step + tabs.length) % tabs.length], true);
    });
  });

  // 목록 펼치기/닫기: 높이를 부드럽게 바꾸고, 펼친 내용은 차례로 떠오름
  var EASE = 'cubic-bezier(.16,.84,.3,1)';
  function closeItem(item) {
    var body = item.querySelector('.nf-body');
    if (reduced || !body || !body.animate) { item.open = false; return; }
    var cs = getComputedStyle(body);
    var anim = body.animate([
      { height: body.offsetHeight + 'px', paddingTop: cs.paddingTop, paddingBottom: cs.paddingBottom, opacity: 1, boxSizing: 'border-box' },
      { height: '0px', paddingTop: '0px', paddingBottom: '0px', opacity: 0, boxSizing: 'border-box' }], { duration: 450, easing: EASE });
    item.classList.add('is-closing');
    anim.onfinish = function () { item.open = false; item.classList.remove('is-closing'); };
  }
  function openItem(item) {
    item.open = true;
    var body = item.querySelector('.nf-body');
    if (reduced || !body || !body.animate) return;
    var cs = getComputedStyle(body);
    body.animate([
      { height: '0px', paddingTop: '0px', paddingBottom: '0px', boxSizing: 'border-box' },
      { height: body.offsetHeight + 'px', paddingTop: cs.paddingTop, paddingBottom: cs.paddingBottom, boxSizing: 'border-box' }], { duration: 600, easing: EASE });
    Array.prototype.forEach.call(body.children, function (el, i) {
      el.animate([{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'none' }],
        { duration: 700, delay: 120 + i * 90, easing: EASE, fill: 'backwards' });
    });
  }
  Array.prototype.forEach.call(root.querySelectorAll('.nf-item'), function (item) {
    item.removeAttribute('name'); // 한 번에 하나만 펼치는 동작은 아래에서 직접 처리 (부드럽게 닫기 위해)
    var summary = item.querySelector('summary');
    summary.addEventListener('click', function (e) {
      e.preventDefault();
      if (item.classList.contains('is-closing')) return;
      if (item.open) { closeItem(item); return; }
      Array.prototype.forEach.call(item.parentNode.querySelectorAll('.nf-item[open]'), closeItem);
      openItem(item);
    });
  });
})();

// ── 4. fullPage + 섹션 메뉴
// HOME 한 화면씩 넘기기 (fullPage.js 2.9.7, MIT) + 오른쪽 섹션 이동 메뉴
// - #main 바로 아래 .section 이 한 화면씩 넘어갑니다.
//   data-anchor="home"   : 주소 (#home)
//   data-section="Main"  : 오른쪽 메뉴 이름
//   data-theme="dark|light" : 밝은 섹션이면 헤더와 메뉴 글자색을 어둡게 바꿉니다.
// - 창이 좁거나 낮으면 fullPage 의 반응형 모드로 일반 스크롤이 됩니다.
(function ($) {
  if (!$ || !$.fn.fullpage) return;
  var $container = $('#main');
  var nav = document.querySelector('.section-nav');
  if (!$container.length) return;

  // 공통 footer 를 fullPage 안 마지막 섹션(내용 높이만큼)으로 옮깁니다. 그렇지 않으면 footer 에 도달할 수 없습니다.
  var $footer = $('body > .footer');
  if ($footer.length) {
    // 도입 문의 배너(.home-cta)가 있으면 푸터 위에 함께 넣습니다
    // 도입 문의 배너(.home-cta)가 있으면 배너 + 푸터를 한 화면 전체로 (배너 가운데, 푸터 아래). 없으면 푸터 높이만큼만.
    var $cta = $('body > .home-cta');
    $('<div class="section fp-footer' + ($cta.length ? ' has-cta' : ' fp-auto-height') + '" data-anchor="footer"></div>').append($cta).append($footer).appendTo($container);
  }

  var $sections = $container.children('.section');
  var named = $sections.filter('[data-section]');
  var reduced = KOB.reducedMotion;
  var list = nav && nav.querySelector('ol');
  var fill = nav && nav.querySelector('.section-nav-line span');
  function pad(n) { return n < 10 ? '0' + n : String(n); }

  // 오른쪽 메뉴 만들기: 첫 섹션은 이름(Main), 나머지는 번호(02, 03 …). 현재 섹션은 이름으로 표시됩니다.
  var links = [];
  if (list) {
    named.each(function (i, section) {
      var name = section.getAttribute('data-section');
      var anchor = section.getAttribute('data-anchor');
      var li = document.createElement('li');
      li.setAttribute('data-menuanchor', anchor);
      var a = document.createElement('a');
      a.href = '#' + anchor;
      a.setAttribute('aria-label', name);
      a.innerHTML = '<span class="dot" aria-hidden="true"></span>' +
        '<span class="num" aria-hidden="true">' + (i === 0 ? name : pad(i + 1)) + '</span>' +
        '<span class="name" aria-hidden="true">' + name + '</span>';
      a.addEventListener('click', function (event) {
        event.preventDefault();
        $.fn.fullpage.moveTo(anchor);
      });
      li.appendChild(a);
      list.appendChild(li);
      links.push(a);
    });
  }

  var themeTimer;
  function heroSwiper() { var el = document.querySelector('#sec-main .swiper'); return el && el.swiper; }
  function update(index) { // index: 0부터, 전체 .section 기준
    var section = $sections.get(index);
    var namedIndex = named.index(section);
    if (namedIndex < 0) namedIndex = named.length - 1; // footer 는 마지막 메뉴(Contact)로 표시
    links.forEach(function (a, i) {
      var on = i === namedIndex;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
    var light = !section || section.getAttribute('data-theme') !== 'dark';
    // Use ↔ NEWS 처럼 바탕색이 원으로 퍼지며 바뀌는 화면은, 헤더·메뉴 글자색을 바탕이 바뀐 뒤에 바꿉니다
    clearTimeout(themeTimer);
    var wasLight = document.body.classList.contains('fp-theme-light');
    var applyTheme = function () {
      document.body.classList.toggle('fp-theme-light', light);
      if (nav) nav.classList.toggle('is-light', light);
    };
    var revealing = section && (section.classList.contains('is-from-dark') || section.classList.contains('is-from-light'));
    if (light !== wasLight && revealing && !reduced) themeTimer = setTimeout(applyTheme, 750);
    else applyTheme();
    if (fill) fill.style.transform = 'scaleY(' + ($sections.length > 1 ? index / ($sections.length - 1) : 0) + ')';
  }

  $container.fullpage({
    sectionSelector: '.section',
    // fullPage 의 가로 슬라이드 기능은 쓰지 않습니다. (기본값 '.slide' 가 첫 화면 Swiper 슬라이드와 겹침)
    slideSelector: '.fp-no-slides',
    controlArrows: false,
    verticalCentered: false,
    scrollingSpeed: reduced ? 0 : 800,
    easingcss3: 'cubic-bezier(.65,0,.35,1)',
    recordHistory: false,
    keyboardScrolling: true,
    fitToSection: true,
    responsiveWidth: 768,   // 이 폭보다 좁으면(휴대폰) 일반 스크롤. 768 이상(태블릿·PC)은 한 화면씩
    responsiveHeight: 700,  // 이 높이보다 낮으면 일반 스크롤
    // 화면을 벗어나면 fullPage 가 그 화면의 영상을 일시정지합니다(영상 디코딩 부담 감소). 돌아오면 afterLoad 에서 이어서 재생.
    onLeave: function (index, nextIndex) {
      // 바탕색 전환 효과 방향 표시 (assets/css/main.css)
      var from = $sections.get(index - 1), to = $sections.get(nextIndex - 1);
      $sections.removeClass('is-from-dark is-from-light');
      // 푸터(내용 높이만큼만 올라옴)로 갈 때는 바로 위 화면이 함께 보이므로, 그 화면 내용이 사라지지 않게 표시
      if (to && to.classList.contains('fp-footer') && from) from.classList.add('is-peek');
      else $sections.removeClass('is-peek');
      if (from && to && from.id === 'sec-use' && to.id === 'sec-news') to.classList.add('is-from-dark');
      if (from && to && from.id === 'sec-news' && to.id === 'sec-use') to.classList.add('is-from-light');
      update(nextIndex - 1);
      // 첫 화면 슬라이드는 다른 화면에 있을 때 자동 넘김(진행바 매 프레임 갱신)을 멈춥니다
      var swiper = heroSwiper();
      if (swiper && swiper.autoplay) { if (nextIndex === 1) swiper.autoplay.start(); else if (index === 1) swiper.autoplay.stop(); }
    },
    afterLoad: function (anchorLink, index) {
      update(index - 1);
      // 첫 화면으로 돌아오면 배경 영상이 멈춰 있지 않도록 다시 재생
      var video = $sections.eq(index - 1).find('video').get(0);
      if (video && video.paused) video.play().catch(function () {});
    },
    afterRender: function () {
      update($sections.index($sections.filter('.active')));
      if (nav) nav.hidden = false;
    }
  });

  // 팝업이 열려 있는 동안에는 휠 · 키보드로 뒤 화면이 넘어가지 않게 (assets/js/common.js 'kob:popup')
  document.addEventListener('kob:popup', function (e) {
    $.fn.fullpage.setAllowScrolling(!e.detail.open);
    $.fn.fullpage.setKeyboardScrolling(!e.detail.open);
  });

  // 첫 화면 SCROLL DOWN: 다음 화면으로
  $('.scroll-down').on('click', function (event) {
    event.preventDefault();
    $.fn.fullpage.moveSectionDown();
  });
})(window.jQuery);
