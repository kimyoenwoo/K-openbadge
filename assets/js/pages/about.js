// ─────────────────────────────────────────────────────────────────────────────
// pages/about.js — 서비스소개 (views/about)
//   1. 숫자 카운트업 ([data-count])
//   2. 서비스소개 화면 효과
// ─────────────────────────────────────────────────────────────────────────────

// ── 1. 숫자 카운트업
// 숫자 카운트업: [data-count] 요소가 화면에 들어오면 0 부터 data-count 값까지 차르륵 올라갑니다 (한 번).
// 사용처: views/about/index.jsp 운영 성과
(function () {
  var nums = Array.prototype.slice.call(document.querySelectorAll('[data-count]'));
  if (!nums.length) return;
  var reduced = KOB.reducedMotion;
  var fmt = function (n) { return Math.round(n).toLocaleString('ko-KR'); };

  function run(group) {
    if (reduced) return; // 처음부터 최종 숫자가 적혀 있으므로 그대로 둠
    var start = null, duration = 2200;
    group.forEach(function (el) { el.textContent = '0'; });
    function step(t) {
      if (start === null) start = t;
      var p = Math.min((t - start) / duration, 1);
      var eased = p === 1 ? 1 : 1 - Math.pow(2, -10 * p); // 처음엔 빠르게, 끝으로 갈수록 천천히
      group.forEach(function (el) { el.textContent = fmt(+el.getAttribute('data-count') * eased); });
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  if (!('IntersectionObserver' in window)) return;
  // 같은 목록(dl)의 숫자는 함께 올라감
  var lists = [];
  nums.forEach(function (el) { var l = el.closest('dl') || el; if (lists.indexOf(l) < 0) lists.push(l); });
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      run(Array.prototype.slice.call(e.target.matches('[data-count]') ? [e.target] : e.target.querySelectorAll('[data-count]')));
    });
  }, { threshold: 0.4 });
  lists.forEach(function (l) { io.observe(l); });
})();

// ── 2. 서비스소개 화면 효과
// 서비스소개: "오픈배지(Open Badges)란?" 제목은 글자 하나씩 흐림 → 또렷하게(차르륵), 설명은 이어서 줄 단위로 나타남.
// 스타일은 assets/css/pages/about.css. 서브페이지 시작 장면(layout.js)이 끝날 즈음 시작합니다.
document.documentElement.classList.add('blur-in-ready'); // 이 스크립트가 실행됐을 때만 흐림 효과용으로 숨김 (pages/about.css)
(function () {
  var root = document.documentElement;
  var titles = document.querySelectorAll('[data-blur-reveal]');
  var lines = document.querySelectorAll('[data-blur-reveal-line]');
  if (!titles.length && !lines.length) return;

  // 제목 글자를 하나씩 span 으로 감쌈. 강조(<em>, 그라데이션 글씨)는 글자를 나누면 그라데이션이 끊기므로 한 덩어리로 둠
  var count = 0;
  Array.prototype.forEach.call(titles, function (el) {
    var nodes = Array.prototype.slice.call(el.childNodes);
    el.setAttribute('aria-label', el.textContent);
    nodes.forEach(function (node) {
      if (node.nodeType === 3) {
        var frag = document.createDocumentFragment();
        Array.prototype.forEach.call(node.textContent, function (ch) {
          if (ch === ' ') { frag.appendChild(document.createTextNode(' ')); return; }
          var span = document.createElement('span');
          span.className = 'br-char'; span.setAttribute('aria-hidden', 'true');
          span.style.setProperty('--i', count++); span.textContent = ch;
          frag.appendChild(span);
        });
        el.replaceChild(frag, node);
      } else if (node.nodeType === 1 && node.tagName !== 'BR') { // 줄바꿈 <br> 은 그대로 둠
        node.classList.add('br-char'); node.setAttribute('aria-hidden', 'true');
        node.style.setProperty('--i', count); count += 3;
      }
    });
  });
  // 설명 줄: 제목 글자가 다 나온 뒤부터 차례로
  Array.prototype.forEach.call(lines, function (el, i) {
    el.style.setProperty('--d', (count * 0.045 + 0.2 + i * 0.25).toFixed(2) + 's');
  });

  var targets = Array.prototype.slice.call(titles).concat(Array.prototype.slice.call(lines));
  function reveal() { targets.forEach(function (el) { el.classList.add('is-revealed'); }); }

  // 서브페이지 시작 장면이 진행 중이면 본문이 나타난 뒤에 시작
  function introBusy() { return root.classList.contains('pt-intro') || (root.classList.contains('pt-ready') && !root.classList.contains('pt-play')); }
  function whenReady(fn) {
    if (!introBusy()) { setTimeout(fn, root.classList.contains('pt-play') ? 900 : 0); return; }
    var mo = new MutationObserver(function () {
      if (!introBusy()) { mo.disconnect(); setTimeout(fn, 900); }
    });
    mo.observe(root, { attributes: true, attributeFilter: ['class'] });
  }

  whenReady(function () {
    if (!('IntersectionObserver' in window)) { reveal(); return; }
    var io = new IntersectionObserver(function (entries) {
      if (entries.some(function (e) { return e.isIntersecting; })) { reveal(); io.disconnect(); }
    }, { threshold: 0.2 });
    io.observe(titles[0] || lines[0]);
  });
})();

// 소개 영상: 화면에 보일 때만 재생 (화면 밖에서는 일시정지해 성능 절약)
(function () {
  var video = document.querySelector('.ob-video');
  if (!video || !('IntersectionObserver' in window)) return;
  new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { var p = video.play(); if (p && p.catch) p.catch(function () {}); }
      else video.pause();
    });
  }, { threshold: 0.1 }).observe(video);
})();

// K-OpenBadge 소개 등 [data-blur-in]: 화면에 들어오면 흐림 → 또렷하게 (같은 구역 안에서는 차례로)
(function () {
  var els = document.querySelectorAll('[data-blur-in]');
  if (!els.length) return;
  Array.prototype.forEach.call(els, function (el) {
    var sec = el.closest('section');
    var sib = sec ? sec.querySelectorAll('[data-blur-in]') : [el];
    el.style.setProperty('--d', (Array.prototype.indexOf.call(sib, el) * (el.classList.contains('ob-card') ? 0.15 : 0.18)).toFixed(2) + 's');
  });
  if (!('IntersectionObserver' in window)) { Array.prototype.forEach.call(els, function (el) { el.classList.add('is-in'); }); return; }
  function observe() {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { threshold: 0.2, rootMargin: '0px 0px -8% 0px' });
    Array.prototype.forEach.call(els, function (el) { io.observe(el); });
  }
  // 서브페이지 시작 장면(큰 제목 → 작은 제목)이 끝나고, 오픈배지란? 설명까지 나온 뒤에 시작 (첫 화면에 보이는 카드도 차례로 보이게)
  var root = document.documentElement;
  function busy() { return root.classList.contains('pt-intro') || root.classList.contains('pt-ready'); }
  if (!busy()) { observe(); return; }
  var mo = new MutationObserver(function () {
    if (root.classList.contains('pt-play') || !busy()) { mo.disconnect(); setTimeout(observe, 1900); }
  });
  mo.observe(root, { attributes: true, attributeFilter: ['class'] });
})();

// 주요 기능 목록: 화면에 들어온 항목부터 위에서 아래로 0.22초 간격으로 하나씩 나타남
(function () {
  var msgs = Array.prototype.slice.call(document.querySelectorAll('.kob-feat'));
  if (!msgs.length) return;
  if (!('IntersectionObserver' in window)) { msgs.forEach(function (m) { m.classList.add('is-in'); }); return; }
  var queue = [], timer = null;
  function next() {
    var m = queue.shift();
    if (!m) { timer = null; return; }
    m.classList.add('is-in');
    timer = setTimeout(next, 220);
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      queue.push(e.target);
      queue.sort(function (a, b) { return msgs.indexOf(a) - msgs.indexOf(b); });
    });
    if (!timer) next();
  }, { threshold: 0.4, rootMargin: '0px 0px -6% 0px' });
  msgs.forEach(function (m) { io.observe(m); });
})();

// K-OpenBadge 로고 입자 효과: 로고 그림을 점으로 쪼개 화면 여기저기 흩뿌린 뒤, 왼쪽부터 차례로 날아와 로고 모양으로 모임.
// 다 모이면 진짜 로고(img)가 나타나고 점은 사라짐. 화면에 들어올 때 한 번 재생.
(function () {
  var h = document.querySelector('.kob-logo');
  var img = h && h.querySelector('img');
  var cv = h && h.querySelector('.kob-logo-fx');
  if (!h || !img || !cv || !cv.getContext) return;
  if (KOB.reducedMotion) { cv.remove(); return; }
  if (!('IntersectionObserver' in window)) { cv.remove(); return; }
  h.classList.add('fx-on');

  function ready(cb) { if (img.complete && img.naturalWidth) cb(); else img.addEventListener('load', cb, { once: true }); }

  function play() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var iw = img.clientWidth, ih = img.clientHeight;
    var cw = cv.clientWidth, ch = cv.clientHeight;
    if (!iw || !cw) { h.classList.add('fx-done'); return; }
    cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr);
    var ctx = cv.getContext('2d');
    ctx.scale(dpr, dpr);
    // 로고 위치 (캔버스 기준)
    var ox = img.offsetLeft - cv.offsetLeft, oy = img.offsetTop - cv.offsetTop;
    // 로고를 작은 캔버스에 그려 점 위치 · 색 뽑기
    var gap = iw > 360 ? 3 : 2.5;
    var off = document.createElement('canvas');
    off.width = Math.ceil(iw); off.height = Math.ceil(ih);
    var octx = off.getContext('2d');
    octx.drawImage(img, 0, 0, iw, ih);
    var data;
    try { data = octx.getImageData(0, 0, off.width, off.height).data; } catch (e) { h.classList.add('fx-done'); cv.remove(); return; }
    var pts = [];
    for (var y = 0; y < off.height; y += gap) {
      for (var x = 0; x < off.width; x += gap) {
        var i = ((y | 0) * off.width + (x | 0)) * 4;
        if (data[i + 3] < 130) continue;
        var tx = ox + x, ty = oy + y;
        // 처음 위치: 로고 주변으로 넓게 흩어짐 (가운데가 더 촘촘)
        var ang = Math.random() * Math.PI * 2, rad = Math.pow(Math.random(), .7);
        pts.push({
          tx: tx, ty: ty,
          sx: cw / 2 + Math.cos(ang) * rad * cw * .55,
          sy: ch / 2 + Math.sin(ang) * rad * ch * .55,
          c: 'rgb(' + data[i] + ',' + data[i + 1] + ',' + data[i + 2] + ')',
          d: (x / off.width) * 900 + Math.random() * 500, // 왼쪽부터 차례로
          w: Math.random() * 6 + 2 // 흔들림 크기
        });
      }
    }
    var DUR = 1300, start = null, end = 900 + 500 + DUR;
    function ease(t) { return 1 - Math.pow(1 - t, 3); }
    function frame(now) {
      if (start === null) start = now;
      var el = now - start;
      ctx.clearRect(0, 0, cw, ch);
      var size = gap * .8;
      for (var k = 0; k < pts.length; k++) {
        var p = pts[k];
        var t = Math.min(1, Math.max(0, (el - p.d) / DUR));
        var e = ease(t);
        var wob = (1 - e) * p.w * Math.sin(el / 180 + k);
        var px = p.sx + (p.tx - p.sx) * e + wob;
        var py = p.sy + (p.ty - p.sy) * e + wob * .6;
        ctx.globalAlpha = .35 + .65 * e;
        ctx.fillStyle = p.c;
        ctx.fillRect(px, py, size, size);
      }
      if (el < end) requestAnimationFrame(frame);
      else h.classList.add('fx-done');
    }
    requestAnimationFrame(frame);
  }

  var io = new IntersectionObserver(function (es) {
    if (!es[0].isIntersecting) return;
    io.disconnect();
    ready(play);
  }, { threshold: 0.6 });
  io.observe(img);
})();

// 점 지구 + 연결선
// 1) 지구: 구 표면에 점 수천 개를 고르게 뿌리고, 무작위 '대륙' 자리는 촘촘·밝게, 나머지는 성기게·어둡게. 천천히 자전하며
//    앞쪽 점은 밝고 크게, 뒤쪽 점은 흐리게 그려 입체감을 냄. 화면 밖에 있으면 멈춤.
// 2) 연결선: 각 기능 글자 끝에서 지구 표면까지 꺾인 선 경로를 계산 (창 크기가 바뀌면 다시 계산).
(function () {
  var wrap = document.querySelector('.kob-globe');
  var cv = wrap && wrap.querySelector('.kob-globe-cv');
  if (!cv || !cv.getContext) return;
  var ctx = cv.getContext('2d');
  var reduce = KOB.reducedMotion;

  // 대륙 중심 (구 위의 무작위 방향)
  function rnd(seed) { return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }
  var R = rnd(7);
  function unit() { var u = R() * 2 - 1, t = R() * Math.PI * 2, r = Math.sqrt(1 - u * u); return [r * Math.cos(t), u, r * Math.sin(t)]; }
  var blobs = []; for (var k = 0; k < 14; k++) blobs.push({ v: unit(), s: .18 + R() * .34 });
  var pts = [], N = 9000, GA = Math.PI * (3 - Math.sqrt(5));
  for (var i = 0; i < N; i++) {
    var y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = GA * i;
    var v = [Math.cos(th) * r + (R() - .5) * .03, y + (R() - .5) * .03, Math.sin(th) * r + (R() - .5) * .03];
    var vl = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]); v[0] /= vl; v[1] /= vl; v[2] /= vl;
    var land = 0;
    for (var b = 0; b < blobs.length; b++) {
      var d = Math.acos(Math.max(-1, Math.min(1, v[0] * blobs[b].v[0] + v[1] * blobs[b].v[1] + v[2] * blobs[b].v[2])));
      land = Math.max(land, 1 - d / blobs[b].s);
    }
    land += (R() - .5) * .35;
    if (land <= 0 && R() > .12) continue; // 바다는 아주 일부만
    if (land > 0 && R() > .62 + land) continue; // 대륙 가장자리는 성기게
    var isLand = land > 0;
    var c = isLand ? (R() < .12 ? [235, 250, 255] : (R() < .45 ? [74, 140, 240] : [60, 214, 240])) : [24, 150, 190];
    pts.push({ x: v[0], y: v[1], z: v[2], c: c, a: isLand ? .6 + Math.min(.4, land) : .2, s: isLand ? 1 + R() * 1.1 : .8 });
  }

  var size = 0, dpr = 1, rot = 0, tilt = .38, raf = null, visible = false;
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    size = cv.clientWidth;
    cv.width = Math.round(size * dpr); cv.height = Math.round(size * dpr);
  }
  function draw() {
    var cx = size / 2, cy = size / 2, rad = size * .46;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);
    ctx.globalCompositeOperation = 'lighter';
    var ca = Math.cos(rot), sa = Math.sin(rot), ct = Math.cos(tilt), st = Math.sin(tilt);
    for (var i = 0; i < pts.length; i++) {
      var p = pts[i];
      var x = p.x * ca + p.z * sa, z = -p.x * sa + p.z * ca;
      var y2 = p.y * ct - z * st, z2 = p.y * st + z * ct;
      var front = (z2 + 1) / 2; // 0 = 뒤, 1 = 앞
      var al = p.a * (.12 + .88 * front * front);
      var sz = p.s * (.6 + .7 * front);
      ctx.fillStyle = 'rgba(' + p.c[0] + ',' + p.c[1] + ',' + p.c[2] + ',' + al.toFixed(3) + ')';
      ctx.fillRect(cx + x * rad - sz / 2, cy + y2 * rad - sz / 2, sz, sz);
    }
    // 가장자리 빛 테두리
    ctx.globalCompositeOperation = 'source-over';
    var g = ctx.createRadialGradient(cx, cy, rad * .86, cx, cy, rad * 1.06);
    g.addColorStop(0, 'rgba(60,214,240,0)'); g.addColorStop(.7, 'rgba(60,214,240,.16)'); g.addColorStop(1, 'rgba(60,214,240,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, rad * 1.06, 0, Math.PI * 2); ctx.fill();
  }
  function loop() { rot += .0028; draw(); raf = visible ? requestAnimationFrame(loop) : null; }
  resize(); draw();
  if (!reduce && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      visible = es[0].isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(loop);
    }).observe(cv);
  }

  // 연결선
  var feats = Array.prototype.slice.call(document.querySelectorAll('.kob-feat'));
  function connect() {
    var gr = wrap.getBoundingClientRect();
    if (!gr.width) return;
    var gx = gr.left + gr.width / 2, gy = gr.top + gr.height / 2, gr2 = gr.width * .46;
    feats.forEach(function (li) {
      var svg = li.querySelector('.kf-line');
      if (!svg || getComputedStyle(svg).display === 'none') return;
      var lr = li.getBoundingClientRect();
      var left = li.classList.contains('is-l');
      var sy = lr.top + 20;                        // 번호 줄 높이
      var sx = left ? lr.right + 14 : lr.left - 14; // 글자 끝에서 살짝 띄움
      var dx = sx - gx, dy = sy - gy, len = Math.sqrt(dx * dx + dy * dy) || 1;
      var ex = gx + dx / len * gr2 * .97, ey = gy + dy / len * gr2 * .97; // 지구 표면 위 점
      var mx = sx + (ex - sx) * .45;
      var o = function (x, y) { return (x - lr.left).toFixed(1) + ' ' + (y - lr.top).toFixed(1); };
      svg.querySelector('path').setAttribute('d', 'M' + o(sx, sy) + ' L' + o(mx, sy) + ' L' + o(ex, ey));
      var ca = svg.querySelector('.kf-a'), cb = svg.querySelector('.kf-b');
      ca.setAttribute('cx', (sx - lr.left).toFixed(1)); ca.setAttribute('cy', (sy - lr.top).toFixed(1));
      cb.setAttribute('cx', (ex - lr.left).toFixed(1)); cb.setAttribute('cy', (ey - lr.top).toFixed(1));
    });
  }
  var t = null;
  window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(function () { resize(); draw(); connect(); }, 150); });
  connect();
  window.addEventListener('load', connect);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(connect);
})();

// 이용 후기 3D 카드: 마우스를 올리면 커서 쪽으로 카드가 기울고(최대 10도), 반짝이는 빛이 커서를 따라감. 마우스를 떼면 제자리로.
(function () {
  if (window.matchMedia && (matchMedia('(prefers-reduced-motion: reduce)').matches || !matchMedia('(hover: hover)').matches)) return;
  Array.prototype.forEach.call(document.querySelectorAll('.rv-in'), function (card) {
    card.addEventListener('pointermove', function (e) {
      var r = card.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      card.classList.add('is-hover');
      card.style.setProperty('--ty', ((x - .5) * 20).toFixed(2) + 'deg');
      card.style.setProperty('--tx', ((.5 - y) * 16).toFixed(2) + 'deg');
      card.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
      card.style.setProperty('--my', (y * 100).toFixed(1) + '%');
    });
    card.addEventListener('pointerleave', function () {
      card.classList.remove('is-hover');
      card.style.setProperty('--tx', '0deg'); card.style.setProperty('--ty', '0deg');
    });
  });
})();
