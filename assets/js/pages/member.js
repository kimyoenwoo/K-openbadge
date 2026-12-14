// ─────────────────────────────────────────────────────────────────────────────
// pages/member.js — 회원 화면 (스타일 assets/css/pages/member.css)
//   1. 로그인          views/login
//   2. 회원가입        views/signup   (APP 설치하기 팝업은 common.js 의 공통 팝업)
//   3. 아이디 · 비밀번호 찾기  views/find-id, views/find-pw
// ※ 실제 로그인 · 본인인증 · 가입은 K-OpenBadge 서비스와 연동해야 합니다. 지금은 화면 동작만 있습니다.
// ─────────────────────────────────────────────────────────────────────────────

// ── 1. 로그인: 빈 칸 확인, 아이디 기억하기
(function () {
  var form = document.querySelector('.lg-form');
  if (!form) return;
  var id = form.querySelector('input[name="id"]'), pw = form.querySelector('input[name="password"]');
  var qr = document.querySelector('.lg-qr-gen');
  if (qr) qr.addEventListener('click', function () {
    if (window.KOBTip) KOBTip.show('QR 로그인은 실제 서비스에서 이용할 수 있습니다.');
  });
  var remember = form.querySelector('input[name="remember"]');
  // 아이디 기억하기: 이 브라우저에만 아이디를 저장 (비밀번호는 저장하지 않음)
  try { var saved = localStorage.getItem('kob-login-id'); if (saved) { id.value = saved; remember.checked = true; } } catch (e) {}
  KOB.clearErrorOnInput([id, pw]);
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    try { if (remember.checked && id.value.trim()) localStorage.setItem('kob-login-id', id.value.trim()); else localStorage.removeItem('kob-login-id'); } catch (x) {}
    var idMissing = id.value.trim() === '', pwMissing = pw.value === '';
    id.parentNode.classList.toggle('is-invalid', idMissing);
    pw.parentNode.classList.toggle('is-invalid', pwMissing);
    if (idMissing || pwMissing) {
      e.preventDefault();
      if (idMissing) KOB.fieldError(id, '아이디를 입력해 주세요.'); else KOB.fieldError(pw, '비밀번호를 입력해 주세요.');
      return;
    }
    if (window.KOBTip) KOBTip.show('로그인 화면 체험이 완료되었습니다.');
  });
})();

// ── 2. 회원가입 (아이디/패스워드 방식): 입력 확인
//    ※ 인증요청 → 휴대폰 본인인증 · 가입 처리는 서비스 연동이 필요합니다. 아래 "보내기" 부분을 교체해 주세요.
(function () {
  var form = document.querySelector('.su-form');
  if (!form) return;
  var birth = form.querySelector('input[name="birth"]');
  KOB.digitsOnly(birth, 8);
  var rules = [
    [form.querySelector('input[name="name"]'), function (v) { return v.trim() !== ''; }, '이름을 입력해 주세요.'],
    [birth, function (v) { return /^(19|20)\d{2}(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])$/.test(v); }, '생년월일 8자리를 입력해 주세요. (예: 19900101)'],
    [form.querySelector('input[name="email"]'), function (v, el) { return v.trim() !== '' && el.checkValidity(); }, '아이디(이메일)를 확인해 주세요.']
  ];
  KOB.clearErrorOnInput(rules.map(function (r) { return r[0]; }));
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var first = null;
    rules.forEach(function (r) {
      var ok = r[1](r[0].value, r[0]);
      r[0].parentNode.classList.toggle('is-invalid', !ok);
      if (!ok && !first) first = r;
    });
    if (first) { KOB.fieldError(first[0], first[2]); return; }
    // ── 보내기 (개발 시 교체: 본인인증 요청 → 가입)
    if (window.KOBTip) KOBTip.show('인증요청은 서비스 연동 후 이용할 수 있습니다.');
  });
})();

// ── 3. 아이디 찾기 · 비밀번호 찾기
//    ※ 휴대폰 본인인증(PASS)은 인증 업체(NICE · KCB 등) 연동이 필요합니다.
//      연동 시 아래 openPass() 에서 업체가 준 본인인증 창(팝업)을 열고, 결과를 받아 아이디 표시 / 비밀번호 재설정으로 넘기면 됩니다.
(function () {
  function openPass(kind) {
    // ── 개발 시 교체: 예) window.open(인증 업체 주소, 'pass', 'width=480,height=720')
    if (window.KOBTip) KOBTip.show('휴대폰 본인인증(PASS)은 서비스 연동 후 이용할 수 있습니다.');
  }
  document.querySelectorAll('[data-verify]').forEach(function (b) {
    b.addEventListener('click', function () { openPass(b.getAttribute('data-verify')); });
  });

  // 비밀번호 찾기: 1단계(아이디) → 2단계(본인인증)
  var step1 = document.querySelector('.fd-step[data-step="1"]');
  if (!step1) return;
  var step2 = document.querySelector('.fd-step[data-step="2"]');
  var steps = document.querySelectorAll('.fd-steps li');
  var id = step1.querySelector('input[name="id"]');
  function go(n) {
    step1.hidden = n !== 1; step2.hidden = n !== 2;
    steps.forEach(function (li, i) { li.classList.toggle('is-on', i < n); });
  }
  KOB.clearErrorOnInput([id]);
  step1.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!id.value.trim()) { KOB.fieldError(id, '아이디를 입력해 주세요.'); return; }
    step2.querySelector('.fd-id').textContent = id.value.trim();
    go(2);
  });
  step2.querySelector('.fd-back').addEventListener('click', function () { go(1); id.focus({ preventScroll: true }); });
})();
