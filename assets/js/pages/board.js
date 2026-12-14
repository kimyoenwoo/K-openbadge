// ─────────────────────────────────────────────────────────────────────────────
// pages/board.js — 공지사항 · FAQ 목록 (views/notices, views/faq)
// ─────────────────────────────────────────────────────────────────────────────
// 공지사항 · FAQ 페이지 목록(.news details): 메인 NEWS & FAQ 처럼 부드럽게 펼치고 닫기
// - 펼칠 때: 높이가 부드럽게 늘어나며 내용이 아래에서 떠오름 / 다른 열린 항목은 부드럽게 닫힘
// - 닫을 때: 높이가 부드럽게 줄어들며 내용이 흐려짐
// (메인 화면의 같은 동작은 assets/js/pages/home.js. 모든 페이지에서 불러오지만 .news 목록이 있을 때만 동작)
(function () {
  var lists = document.querySelectorAll('.news');
  if (!lists.length) return;
  var reduced = KOB.reducedMotion;
  var EASE = 'cubic-bezier(.16,.84,.3,1)';

  function bodyOf(item) { return Array.prototype.filter.call(item.children, function (el) { return el.tagName !== 'SUMMARY'; }); }

  function closeItem(item) {
    if (!item.open || item.classList.contains('is-closing')) return;
    if (reduced || !item.animate) { item.open = false; return; }
    var from = item.offsetHeight, to = item.querySelector('summary').offsetHeight;
    item.classList.add('is-closing');
    item.style.overflow = 'hidden';
    bodyOf(item).forEach(function (el) { el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250, fill: 'forwards' }); });
    var anim = item.animate([{ height: from + 'px' }, { height: to + 'px' }], { duration: 450, easing: EASE });
    anim.onfinish = function () {
      item.open = false; item.classList.remove('is-closing'); item.style.overflow = '';
      bodyOf(item).forEach(function (el) { el.getAnimations().forEach(function (a) { a.cancel(); }); });
    };
  }

  function openItem(item) {
    var from = item.offsetHeight;
    item.open = true;
    if (reduced || !item.animate) return;
    var to = item.offsetHeight;
    item.style.overflow = 'hidden';
    var anim = item.animate([{ height: from + 'px' }, { height: to + 'px' }], { duration: 600, easing: EASE });
    anim.onfinish = function () { item.style.overflow = ''; };
    bodyOf(item).forEach(function (el, i) {
      el.animate([{ opacity: 0, transform: 'translateY(20px)' }, { opacity: 1, transform: 'none' }],
        { duration: 650, delay: 100 + i * 80, easing: EASE, fill: 'backwards' });
    });
  }

  Array.prototype.forEach.call(lists, function (list) {
    Array.prototype.forEach.call(list.querySelectorAll('details'), function (item) {
      var summary = item.querySelector('summary');
      if (!summary) return;
      summary.addEventListener('click', function (e) {
        e.preventDefault();
        if (item.classList.contains('is-closing')) return;
        if (item.open) { closeItem(item); return; }
        Array.prototype.forEach.call(list.querySelectorAll('details[open]'), closeItem); // 한 번에 하나만
        openItem(item);
      });
    });
  });
})();
