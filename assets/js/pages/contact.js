// ─────────────────────────────────────────────────────────────────────────────
// pages/contact.js — 문의하기 (views/contact)
// ─────────────────────────────────────────────────────────────────────────────
// 문의하기 (views/contact/index.jsp, 스타일은 assets/css/pages/contact.css)
// 1) 문의하기 버튼: 빈 칸 · 형식 확인 → 빠진 칸에 빨간 안내, 첫 번째 칸으로 이동
// 2) 개인정보처리방침 모달: 동의 문구의 링크로 열고, X · 바깥 클릭 · Esc 로 닫음. '동의하고 닫기'는 동의 체크까지
// ※ 실제 전송(메일 · DB)은 아직 연결되지 않았습니다. 아래 "보내기" 부분을 개발 시 실제 접수 요청으로 바꿔 주세요.
(function () {
  var form = document.getElementById('ct-form');
  if (!form) return;
  var done = document.getElementById('ct-done');
  var msg = document.getElementById('ct-msg'), count = document.getElementById('ct-count');
  var tel = document.getElementById('ct-tel');

  // 연락처: 숫자 말고는 입력되지 않게 ('-' 자동 제거)
  KOB.digitsOnly(tel);
  // 글자 수
  msg.addEventListener('input', function () { count.textContent = msg.value.length; });

  function wrapOf(el) { return el.closest('.ct-field, .ct-agree'); }
  function check(el) {
    var ok;
    if (el.type === 'radio') ok = !!form.querySelector('input[name="' + el.name + '"]:checked');
    else if (el.type === 'checkbox') ok = el.checked;
    else ok = el.value.trim() !== '' && el.checkValidity();
    var w = wrapOf(el); if (w) w.classList.toggle('is-invalid', !ok);
    return ok;
  }
  // 화면 위에서 아래 순서 (문의유형 → 성함 → 연락처 → 이메일 → 문의내용 → 동의): 첫 번째 빠진 칸이 토스트에 나옴
  var typeInput = form.querySelector('input[name="type"]');
  var fields = [typeInput].concat(['ct-name', 'ct-tel', 'ct-email'].map(function (id) { return document.getElementById(id); }))
    .concat([msg, document.getElementById('ct-agree')]);

  // 한 번 틀린 칸은 고치는 즉시 안내가 사라지게
  form.addEventListener('input', function (e) { var w = wrapOf(e.target); if (w && w.classList.contains('is-invalid')) check(e.target.type === 'radio' ? typeInput : e.target); });
  form.addEventListener('change', function (e) { var w = wrapOf(e.target); if (w && w.classList.contains('is-invalid')) check(e.target.type === 'radio' ? typeInput : e.target); });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var first = null;
    fields.forEach(function (el) { if (!check(el) && !first) first = el; });
    // 빠진 칸으로 이동: 먼저 부드럽게 스크롤한 뒤 focus(preventScroll) — 키보드가 뜨면서 화면이 한 번 더 튀지 않게
    if (first) {
      first.scrollIntoView({ behavior: 'smooth', block: 'center' }); first.focus({ preventScroll: true });
      // 화면 아래 검은 토스트: 첫 번째 빠진 칸의 안내 문구 (빨간 글씨와 같은 문구)
      var w = wrapOf(first), msgEl = w && w.querySelector('.ct-err');
      if (window.KOBTip && msgEl) KOBTip.show(msgEl.textContent);
      return;
    }
    // ── 보내기 (개발 시 실제 접수 요청으로 교체) ──
    form.hidden = true; done.hidden = false; done.focus();
  });

  // 개인정보처리방침 팝업: 열고 닫기는 공통 common.js. 여기서는 '동의하고 닫기'만 (동의 체크 후 닫기)
  var modal = document.getElementById('ct-privacy');
  if (!modal) return;
  modal.querySelector('[data-agree]').addEventListener('click', function () {
    var agree = document.getElementById('ct-agree'); agree.checked = true; check(agree);
    if (window.KOBPopup) KOBPopup.close(modal); else modal.close();
  });
})();
