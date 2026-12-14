// ─────────────────────────────────────────────────────────────────────────────
// pages/legal.js — 이용약관 · 개인정보처리방침 (views/terms, views/privacy)
// ─────────────────────────────────────────────────────────────────────────────
// 이용약관 · 개인정보처리방침 목차 (views/terms, views/privacy)
// - 목차를 누르면 해당 조항까지 부드럽게 스크롤 (주소 끝 #t1 등도 바뀜)
// - 스크롤하면 지금 보고 있는 조항이 목차에서 포인트색으로 표시됨
(function () {
  var links = Array.prototype.slice.call(document.querySelectorAll('.legal-toc a[href^="#"]'));
  if (!links.length) return;
  var reduced = KOB.reducedMotion;
  var header = document.querySelector('.site-header');
  links.forEach(function (a) {
    a.addEventListener('click', function (e) {
      var target = document.getElementById(a.getAttribute('href').slice(1));
      if (!target) return;
      e.preventDefault();
      var offset = (header ? header.offsetHeight : 72) + 24;
      window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - offset, behavior: reduced ? 'auto' : 'smooth' });
      history.replaceState(null, '', a.getAttribute('href'));
    });
  });
  if (!('IntersectionObserver' in window)) return;
  var current = null;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      var a = document.querySelector('.legal-toc a[href="#' + en.target.id + '"]');
      if (!a || a === current) return;
      if (current) current.classList.remove('is-current');
      current = a; a.classList.add('is-current');
    });
  }, { rootMargin: '-20% 0px -70% 0px' });
  links.forEach(function (a) { var s = document.getElementById(a.getAttribute('href').slice(1)); if (s) io.observe(s); });
})();
