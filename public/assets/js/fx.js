/* interactive effects: particle network, cursor spotlight + ring, card glow/tilt, magnetic buttons, click ripples */
(function () {
  var reduced = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var finePointer = matchMedia('(hover:hover) and (pointer:fine)').matches;
  if (reduced) return;
  var root = document.documentElement;
  var mouse = { x: -9999, y: -9999, active: false };

  function el(tag, cls, parent) { var e = document.createElement(tag); if (cls) e.className = cls; (parent || document.body).appendChild(e); return e; }

  /* particle network behind the page; nodes react to the cursor */
  var cv = el('canvas'); cv.id = 'fx'; cv.setAttribute('aria-hidden', 'true');
  document.body.insertBefore(cv, document.body.firstChild);
  var g = cv.getContext('2d'), W = 0, H = 0, dpr = 1, pts = [];
  var LINK = 130, REACH = 180, remScale = 1;
  var PAL = {
    dark: { link: 'rgba(229,231,235,', la: .12, reach: 'rgba(255,255,255,', near: '#FFFFFF', dotA: 'rgba(255,255,255,.45)', dotB: 'rgba(156,163,175,.55)' },
    light: { link: 'rgba(10,13,18,', la: .12, reach: 'rgba(10,13,18,', near: '#0A0D12', dotA: 'rgba(10,13,18,.42)', dotB: 'rgba(71,85,105,.38)' }
  };
  /* background eagle watermark reacts smoothly to pointer, scroll, and clicks */
  var eagle = { x: 0, y: 0, rx: 0, ry: 0, s: 1, glow: 0, pulse: 0, mx: -999, my: -999, left: 0, top: 0, w: 680, h: 680 };
  function measureEagle() {
    var cs = getComputedStyle(document.body, '::after');
    eagle.left = parseFloat(cs.left) || 0;
    eagle.top = parseFloat(cs.top) || 0;
    eagle.w = parseFloat(cs.width) || 680;
    eagle.h = parseFloat(cs.height) || eagle.w;
  }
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
    measureEagle();
  }
  function spawn() {
    var a = Math.random() * 6.283, s = .12 + Math.random() * .25;
    return { x: Math.random() * W, y: Math.random() * H, vx: Math.cos(a) * s, vy: Math.sin(a) * s, bx: Math.cos(a) * s, by: Math.sin(a) * s, r: .8 + Math.random() * 1.6, hue: Math.random() < .6 ? 0 : 1 };
  }
  addEventListener('resize', resize); addEventListener('load', measureEagle); resize();

  function updateEagle() {
    var maxScroll = Math.max(1, document.documentElement.scrollHeight - H);
    var scrollY = window.scrollY || document.documentElement.scrollTop || 0;
    var scrollShift = -(scrollY / maxScroll) * 28 * remScale;
    var tx = 0, ty = scrollShift, trx = 0, try_ = 0, prox = 0;

    if (mouse.active && W > 0 && H > 0) {
      var nx = Math.max(-1, Math.min(1, (mouse.x / W - .5) * 2));
      var ny = Math.max(-1, Math.min(1, (mouse.y / H - .5) * 2));
      tx = nx * 26 * remScale;
      ty += ny * 20 * remScale;
      trx = -ny * 7;
      try_ = nx * 9;

      var cx = eagle.left + eagle.x + eagle.w * .5;
      var cy = eagle.top + eagle.y + eagle.h * .5;
      var dist = Math.hypot(mouse.x - cx, mouse.y - cy);
      var reach = Math.max(eagle.w * 1.15, 540);
      prox = Math.pow(Math.max(0, 1 - dist / reach), 1.3);

      eagle.mx = mouse.x - (eagle.left + eagle.x);
      eagle.my = mouse.y - (eagle.top + eagle.y);
    }

    eagle.pulse *= .92;
    if (eagle.pulse < .005) eagle.pulse = 0;

    var ts = 1 + prox * .035 + eagle.pulse * .04;
    var tglow = Math.min(1, prox * .95 + eagle.pulse * .65);

    eagle.x += (tx - eagle.x) * .1;
    eagle.y += (ty - eagle.y) * .1;
    eagle.rx += (trx - eagle.rx) * .1;
    eagle.ry += (try_ - eagle.ry) * .1;
    eagle.s += (ts - eagle.s) * .12;
    eagle.glow += (tglow - eagle.glow) * .12;

    root.style.setProperty('--ex', eagle.x.toFixed(2) + 'px');
    root.style.setProperty('--ey', eagle.y.toFixed(2) + 'px');
    root.style.setProperty('--erx', eagle.rx.toFixed(2) + 'deg');
    root.style.setProperty('--ery', eagle.ry.toFixed(2) + 'deg');
    root.style.setProperty('--es', eagle.s.toFixed(4));
    root.style.setProperty('--eglow', eagle.glow.toFixed(3));
    if (mouse.active || eagle.glow > .01) {
      root.style.setProperty('--emx', eagle.mx.toFixed(1) + 'px');
      root.style.setProperty('--emy', eagle.my.toFixed(1) + 'px');
    } else {
      root.style.setProperty('--emx', '-999px');
      root.style.setProperty('--emy', '-999px');
    }
  }

  function frame() {
    if (document.hidden) { requestAnimationFrame(frame); return; }
    updateEagle();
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
      if (mouse.active) {
        dx = p.x - mouse.x; dy = p.y - mouse.y; d = Math.sqrt(dx * dx + dy * dy);
        if (d < REACH + 40) { g.strokeStyle = C.reach + (.45 * (1 - d / (REACH + 40))) + ')'; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(mouse.x, mouse.y); g.stroke(); }
      }
    }
    for (i = 0; i < pts.length; i++) {
      p = pts[i];
      var near = mouse.active && Math.abs(p.x - mouse.x) < REACH && Math.abs(p.y - mouse.y) < REACH;
      g.fillStyle = near ? C.near : (p.hue ? C.dotB : C.dotA);
      g.beginPath(); g.arc(p.x, p.y, (near ? p.r + 1 : p.r) * remScale, 0, 6.283); g.fill();
    }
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
  addEventListener('pointerdown', function () { eagle.pulse = 1; }, { passive: true });

  /* glow follows the pointer inside each surface */
  var GLOW = '.card,.tile,.reason,.stat,.lane,.person,.panel,.flow,.faq details';
  document.addEventListener('pointermove', function (e) {
    var t = e.target.closest && e.target.closest(GLOW);
    if (!t) return;
    var r = t.getBoundingClientRect();
    t.style.setProperty('--x', (e.clientX - r.left) + 'px');
    t.style.setProperty('--y', (e.clientY - r.top) + 'px');
  }, { passive: true });

  if (!finePointer) return;

  /* soft spotlight + cursor ring */
  el('div', 'spot');
  var ring = el('div', 'cur'), dot = el('div', 'cur-dot');
  var rx = -100, ry = -100;
  (function follow() {
    rx += (mouse.x - rx) * .18; ry += (mouse.y - ry) * .18;
    ring.style.transform = 'translate3d(' + rx + 'px,' + ry + 'px,0)';
    dot.style.transform = 'translate3d(' + mouse.x + 'px,' + mouse.y + 'px,0)';
    requestAnimationFrame(follow);
  })();
  addEventListener('pointermove', function () { ring.classList.add('on'); dot.classList.add('on'); }, { once: true, passive: true });
  document.addEventListener('pointerleave', function () { ring.classList.remove('on'); dot.classList.remove('on'); });
  document.addEventListener('pointerenter', function () { ring.classList.add('on'); dot.classList.add('on'); });
  var HOV = 'a,button,summary,select,input,textarea,[role=tab],.chips span';
  document.addEventListener('pointerover', function (e) { if (e.target.closest(HOV)) ring.classList.add('hov'); });
  document.addEventListener('pointerout', function (e) { if (e.target.closest(HOV) && !(e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest(HOV))) ring.classList.remove('hov'); });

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

  /* hero demo window leans toward the cursor */
  document.querySelectorAll('.feed').forEach(function (f) {
    var ready = function () { f.style.animation = 'none'; f.style.opacity = 1; };
    f.addEventListener('animationend', ready);
    if (getComputedStyle(f).animationName === 'none') ready();
    var host = f.closest('.hero,.band,section') || f;
    host.addEventListener('pointermove', function (e) {
      if (f.style.animation !== 'none') return;
      var r = f.getBoundingClientRect(), px = (e.clientX - (r.left + r.width / 2)) / innerWidth, py = (e.clientY - (r.top + r.height / 2)) / innerHeight;
      f.style.transform = 'perspective(1200px) rotateY(' + (px * 10) + 'deg) rotateX(' + (-py * 8) + 'deg)';
    });
    host.addEventListener('pointerleave', function () { f.style.transform = ''; });
  });
})();
