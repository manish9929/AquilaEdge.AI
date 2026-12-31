/* interactive effects: particle network, card glow/tilt, magnetic buttons, click ripples */
(function () {
  var reduced = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var finePointer = matchMedia('(hover:hover) and (pointer:fine)').matches;
  if (reduced) return;
  var root = document.documentElement;
  var mouse = { x: -9999, y: -9999, active: false };

  function el(tag, cls, parent) { var e = document.createElement(tag); if (cls) e.className = cls; (parent || document.body).appendChild(e); return e; }

  /* dynamic responsive background stage: cycles & drifts horizontal images on desktop, vertical on mobile, with pointer/scroll parallax */
  var mqMob = matchMedia('(max-width:760px),(orientation:portrait)');
  var DESK = ['/assets/img/bg/bg-desktop.jpg?v=3'];
  var MOB = ['/assets/img/bg/bg-mobile.jpg?v=3', '/assets/img/bg/bg-mobile-2.jpg?v=3'];
  function pickList() { return mqMob.matches ? MOB : DESK; }
  var stage = el('div', 'bg-stage'); stage.setAttribute('aria-hidden', 'true');
  document.body.insertBefore(stage, document.body.firstChild);
  var bgA = el('div', 'bg-layer on', stage), bgB = el('div', 'bg-layer', stage);
  var earthEl = el('div', 'earth-bg'); earthEl.setAttribute('aria-hidden', 'true');
  earthEl.innerHTML = '<img src="/assets/img/bg/earth-light.webp?v=3" alt="" decoding="async">';
  document.body.insertBefore(earthEl, stage.nextSibling);
  var activeLayer = bgA, backLayer = bgB, bgList = pickList(), bgIdx = 0, bx = 0, by = 0;

  function showBg(url, instant) {
    if (instant) { activeLayer.style.backgroundImage = 'url("' + url + '")'; activeLayer.classList.add('on'); return; }
    var pre = new Image();
    pre.onload = function () {
      backLayer.style.backgroundImage = 'url("' + url + '")';
      backLayer.classList.add('on');
      activeLayer.classList.remove('on');
      var t = activeLayer; activeLayer = backLayer; backLayer = t;
    };
    pre.src = url;
  }
  showBg(bgList[0], true);
  setInterval(function () {
    if (document.hidden || bgList.length < 2) return;
    bgIdx = (bgIdx + 1) % bgList.length;
    showBg(bgList[bgIdx], false);
  }, 8500);
  var onMediaSwitch = function () {
    var nextList = pickList();
    if (nextList === bgList) return;
    bgList = nextList; bgIdx = 0;
    showBg(bgList[0], false);
  };
  if (mqMob.addEventListener) mqMob.addEventListener('change', onMediaSwitch);
  else if (mqMob.addListener) mqMob.addListener(onMediaSwitch);
  new MutationObserver(onMediaSwitch).observe(root, { attributes: true, attributeFilter: ['data-theme'] });

  /* particle network behind the page; nodes react to the cursor */
  var cv = el('canvas'); cv.id = 'fx'; cv.setAttribute('aria-hidden', 'true');
  document.body.insertBefore(cv, document.body.firstChild);
  var g = cv.getContext('2d'), W = 0, H = 0, dpr = 1, pts = [];
  var LINK = 130, REACH = 180, remScale = 1;
  var PAL = {
    dark: { link: 'rgba(250,250,250,', la: .10, reach: 'rgba(163,114,242,', near: '#A372F2', dotA: 'rgba(250,250,250,.42)', dotB: 'rgba(185,143,248,.48)' },
    light: { link: 'rgba(11,11,13,', la: .10, reach: 'rgba(94,51,140,', near: '#5E338C', dotA: 'rgba(11,11,13,.38)', dotB: 'rgba(163,114,242,.45)' }
  };
  function resize() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = innerWidth; H = innerHeight;
    remScale = Math.max(1, (parseFloat(getComputedStyle(root).fontSize) || 16) / 16);
    LINK = 130 * remScale;
    REACH = 180 * remScale;
    cv.width = W * dpr; cv.height = H * dpr;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    var n = Math.round(Math.min(140, Math.max(36, (W / remScale) * (H / remScale) / 15000)));
    while (pts.length < n) pts.push(spawn());
    pts.length = n;
  }
  function spawn() {
    var a = Math.random() * 6.283, s = .12 + Math.random() * .25;
    return { x: Math.random() * W, y: Math.random() * H, vx: Math.cos(a) * s, vy: Math.sin(a) * s, bx: Math.cos(a) * s, by: Math.sin(a) * s, r: .8 + Math.random() * 1.6, hue: Math.random() < .6 ? 0 : 1 };
  }
  /* natural flock of silhouette birds gliding & flapping across the light-theme sky */
  var birds = [], birdT = 0;
  function initBirds() {
    birds = [];
    var flock = [
      { rx: .08, ry: .22, s: 1.05, sp: .36, ph: 0.2, op: .82 },
      { rx: .14, ry: .28, s: .78, sp: .31, ph: 1.4, op: .68 },
      { rx: .20, ry: .19, s: .92, sp: .34, ph: 2.6, op: .76 },
      { rx: .26, ry: .25, s: .66, sp: .28, ph: 3.7, op: .60 },
      { rx: .34, ry: .16, s: 1.00, sp: .35, ph: 0.9, op: .80 },
      { rx: .40, ry: .23, s: .84, sp: .32, ph: 4.5, op: .72 },
      { rx: .48, ry: .31, s: .72, sp: .29, ph: 2.1, op: .64 },
      { rx: .57, ry: .20, s: .96, sp: .35, ph: 5.2, op: .78 },
      { rx: .65, ry: .26, s: .80, sp: .31, ph: 1.8, op: .70 },
      { rx: .74, ry: .17, s: 1.08, sp: .37, ph: 3.3, op: .84 },
      { rx: .83, ry: .24, s: .74, sp: .30, ph: 4.9, op: .66 },
      { rx: .91, ry: .15, s: .90, sp: .33, ph: 0.5, op: .74 }
    ];
    for (var k = 0; k < flock.length; k++) {
      var b = flock[k];
      birds.push({
        x: b.rx * (W || 1200),
        yFrac: b.ry,
        s: b.s,
        sp: b.sp,
        ph: b.ph,
        op: b.op,
        rate: .048 + (k % 4) * .007
      });
    }
  }
  initBirds();
  function drawBird(bx, by, sc, flap, op) {
    var span = 14 * sc * remScale;
    var wy = -flap * 6.2 * sc * remScale;
    var midY = -flap * 3.4 * sc * remScale - 1.5 * sc * remScale;
    var bob = flap * 1.4 * sc * remScale;
    g.save();
    g.translate(bx, by + bob);
    g.fillStyle = 'rgba(15,23,42,' + op + ')';
    /* left & right arched gull wings + tapered body */
    g.beginPath();
    g.moveTo(0, 0);
    g.quadraticCurveTo(-span * .45, midY - 2.2 * sc, -span, wy);
    g.quadraticCurveTo(-span * .50, midY + 1.4 * sc, -1.6 * sc, 1.5 * sc);
    g.lineTo(0, 2.2 * sc);
    g.lineTo(1.6 * sc, 1.5 * sc);
    g.quadraticCurveTo(span * .50, midY + 1.4 * sc, span, wy);
    g.quadraticCurveTo(span * .45, midY - 2.2 * sc, 0, 0);
    g.closePath();
    g.fill();
    g.restore();
  }
  addEventListener('resize', function () { resize(); initBirds(); }); resize();

  function frame() {
    if (document.hidden) { requestAnimationFrame(frame); return; }
    g.clearRect(0, 0, W, H);
    var i, j, p, q, dx, dy, d;
    for (i = 0; i < pts.length; i++) {
      p = pts[i];
      if (mouse.active) {
        dx = p.x - mouse.x; dy = p.y - mouse.y; d = Math.sqrt(dx * dx + dy * dy);
        if (d < REACH && d > .1) {
          var f = (1 - d / REACH) * .6;
          p.vx += dx / d * f; p.vy += dy / d * f;
        }
      }
      p.vx += (p.bx - p.vx) * .04; p.vy += (p.by - p.vy) * .04;
      p.x += p.vx; p.y += p.vy;
      if (p.x < -20) p.x = W + 20; else if (p.x > W + 20) p.x = -20;
      if (p.y < -20) p.y = H + 20; else if (p.y > H + 20) p.y = -20;
    }
    var C = root.getAttribute('data-theme') === 'light' ? PAL.light : PAL.dark;
    g.lineWidth = 1;
    for (i = 0; i < pts.length; i++) {
      p = pts[i];
      for (j = i + 1; j < pts.length; j++) {
        q = pts[j]; dx = p.x - q.x; dy = p.y - q.y;
        if (Math.abs(dx) > LINK || Math.abs(dy) > LINK) continue;
        d = Math.sqrt(dx * dx + dy * dy);
        if (d < LINK) { g.strokeStyle = C.link + (C.la * (1 - d / LINK)) + ')'; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(q.x, q.y); g.stroke(); }
      }
    }
    for (i = 0; i < pts.length; i++) {
      p = pts[i];
      var near = mouse.active && Math.abs(p.x - mouse.x) < REACH && Math.abs(p.y - mouse.y) < REACH;
      g.fillStyle = near ? C.near : (p.hue ? C.dotB : C.dotA);
      g.beginPath(); g.arc(p.x, p.y, (near ? p.r + 1 : p.r) * remScale, 0, 6.283); g.fill();
    }
    if (root.getAttribute('data-theme') === 'light') {
      birdT += 1;
      for (i = 0; i < birds.length; i++) {
        var b = birds[i];
        b.x += b.sp * remScale;
        if (b.x > W + 50) b.x = -50;
        /* gentle flap cycle with natural brief glide pauses */
        var wave = Math.sin(birdT * b.rate + b.ph);
        var glide = Math.sin(birdT * 0.012 + b.ph) > 0.45 ? 0.35 : 1;
        drawBird(b.x, b.yFrac * H + Math.sin(birdT * 0.015 + b.ph) * 6, b.s, wave * glide, b.op);
      }
    }
    var tx = mouse.active ? ((mouse.x / (W || 1)) - .5) * -28 : 0;
    var ty = (mouse.active ? ((mouse.y / (H || 1)) - .5) * -20 : 0) - Math.min(48, (window.scrollY || 0) * .045);
    bx += (tx - bx) * .06; by += (ty - by) * .06;
    stage.style.transform = 'translate3d(' + bx.toFixed(2) + 'px,' + by.toFixed(2) + 'px,0)';
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  /* track pointer for every effect */
  addEventListener('pointermove', function (e) {
    mouse.x = e.clientX; mouse.y = e.clientY; mouse.active = e.pointerType === 'mouse';
    root.style.setProperty('--mx', e.clientX + 'px');
    root.style.setProperty('--my', e.clientY + 'px');
  }, { passive: true });
  document.addEventListener('pointerleave', function () { mouse.active = false; });
  addEventListener('blur', function () { mouse.active = false; });
  /* glow follows the pointer inside each surface */
  var GLOW = '.card,.tile,.reason,.stat,.person,.panel,.flow,.faq details';
  document.addEventListener('pointermove', function (e) {
    var t = e.target.closest && e.target.closest(GLOW);
    if (!t) return;
    var r = t.getBoundingClientRect();
    t.style.setProperty('--x', (e.clientX - r.left) + 'px');
    t.style.setProperty('--y', (e.clientY - r.top) + 'px');
  }, { passive: true });

  if (!finePointer) return;

  /* click ripple */
  addEventListener('pointerdown', function (e) {
    if (e.pointerType !== 'mouse') return;
    var r = el('span', 'ripple');
    r.style.left = e.clientX + 'px'; r.style.top = e.clientY + 'px';
    setTimeout(function () { r.remove(); }, 650);
  });

  /* 3D tilt on cards */
  var TILT = '.card,.tile,.reason,.stat';
  document.querySelectorAll(TILT).forEach(function (c) {
    c.addEventListener('pointermove', function (e) {
      if (c.classList.contains('rv') && !c.classList.contains('in')) return;
      var r = c.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
      c.classList.add('tilting');
      c.style.transform = 'perspective(900px) rotateX(' + (-py * 6) + 'deg) rotateY(' + (px * 8) + 'deg) translateY(-4px)';
    });
    c.addEventListener('pointerleave', function () {
      c.style.transform = '';
      setTimeout(function () { c.classList.remove('tilting'); }, 150);
    });
  });

  /* magnetic buttons */
  document.querySelectorAll('.btn').forEach(function (b) {
    b.addEventListener('pointermove', function (e) {
      var r = b.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
      b.style.transform = 'translate(' + x * .22 + 'px,' + y * .3 + 'px)';
    });
    b.addEventListener('pointerleave', function () { b.style.transform = ''; });
  });

  /* hero demo window leans toward the cursor (skipped on interactive 3D canvas containers) */
  document.querySelectorAll('.feed').forEach(function (f) {
    var ready = function () { f.style.animation = 'none'; f.style.opacity = 1; };
    f.addEventListener('animationend', ready);
    if (getComputedStyle(f).animationName === 'none') ready();
    if (f.querySelector('canvas[data-k]')) return;
    var host = f.closest('.hero,.band,section') || f;
    host.addEventListener('pointermove', function (e) {
      if (f.style.animation !== 'none') return;
      var r = f.getBoundingClientRect(), px = (e.clientX - (r.left + r.width / 2)) / innerWidth, py = (e.clientY - (r.top + r.height / 2)) / innerHeight;
      f.style.transform = 'perspective(1200px) rotateY(' + (px * 10) + 'deg) rotateX(' + (-py * 8) + 'deg)';
    });
    host.addEventListener('pointerleave', function () { f.style.transform = ''; });
  });
})();
