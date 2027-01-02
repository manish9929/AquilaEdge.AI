/* Simulated counting demo: items cross a count line, each gets a box + ID, a snapshot is "saved",
   and the total is matched against an ordered quantity. Animation only, not real data. */
(function () {
  var root = document.getElementById('cdemo');
  if (!root) return;
  var cv = root.querySelector('canvas'), ctx = cv.getContext('2d');
  var elN = document.getElementById('cd-n'), elT = document.getElementById('cd-t'),
      elS = document.getElementById('cd-s'), bar = root.querySelector('.cd-bar i'),
      strip = document.getElementById('cd-strip');
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var W = 640, H = 320, TARGET = 12, SPEED = 150, LINE = Math.round(W * 0.6);
  var COLORS = ['#C08A52', '#5B8DEF', '#E0B34A', '#4FB6A0', '#C8C8D0'];
  var items, counted, spawned, toSpawn, variant = 1, spawnIn, phase, holdT, visible = false, raf = 0, last = 0, belt = 0;

  function fit() {
    var d = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = W * d; cv.height = H * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
  }

  function reset() {
    variant = 1 - variant;               /* alternate: full match, then one short */
    toSpawn = variant ? TARGET - 1 : TARGET;
    items = []; counted = 0; spawned = 0; spawnIn = 0.3; phase = 'run'; holdT = 0;
    strip.innerHTML = '';
    elT.textContent = TARGET;
    show();
  }

  function show() {
    elN.textContent = counted;
    bar.style.width = Math.min(100, counted / TARGET * 100) + '%';
    root.classList.remove('ok', 'short');
    if (phase === 'run') { elS.textContent = 'Counting…'; return; }
    if (counted === TARGET) { root.classList.add('ok'); elS.textContent = 'Match: ' + counted + ' of ' + TARGET; }
    else { root.classList.add('short'); elS.textContent = 'Short by ' + (TARGET - counted) + ': alert sent'; }
  }

  function addShot(id, color) {
    var s = document.createElement('span');
    s.style.setProperty('--c', color);
    s.textContent = '#' + (id < 10 ? '0' : '') + id;
    strip.insertBefore(s, strip.firstChild);
    while (strip.children.length > 5) strip.removeChild(strip.lastChild);
  }

  function rr(x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#0D0D10'; ctx.fillRect(0, 0, W, H);
    /* belt */
    ctx.fillStyle = '#1B1B20'; ctx.fillRect(0, 70, W, 190);
    ctx.strokeStyle = '#2C2C34'; ctx.lineWidth = 2;
    for (var x = -(belt % 40); x < W; x += 40) { ctx.beginPath(); ctx.moveTo(x, 70); ctx.lineTo(x, 260); ctx.stroke(); }
    ctx.fillStyle = '#2C2C34'; ctx.fillRect(0, 66, W, 4); ctx.fillRect(0, 260, W, 4);
    /* items */
    items.forEach(function (it) {
      ctx.fillStyle = it.c; rr(it.x, it.y, it.w, it.h, 6); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(it.x + 6, it.y + 6, it.w - 12, 4);
      if (it.x + it.w > 30) {                      /* detected: draw box + id */
        var col = it.done ? '#34D399' : '#A372F2';
        ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.strokeRect(it.x - 4, it.y - 4, it.w + 8, it.h + 8);
        ctx.fillStyle = col; ctx.fillRect(it.x - 4, it.y - 20, 38, 16);
        ctx.fillStyle = '#0D0D10'; ctx.font = '700 11px "JetBrains Mono",monospace';
        ctx.fillText('#' + (it.id < 10 ? '0' : '') + it.id, it.x, it.y - 8);
      }
    });
    /* count line */
    ctx.setLineDash([8, 6]); ctx.strokeStyle = '#D2B4FF'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(LINE, 40); ctx.lineTo(LINE, 290); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#D2B4FF'; ctx.font = '700 11px Inter,sans-serif'; ctx.fillText('COUNT LINE', LINE - 36, 30);
    ctx.fillStyle = '#8A8A96'; ctx.fillText('DEMO · SIMULATED', 12, H - 12);
  }

  function step(dt) {
    belt += SPEED * dt;
    if (phase === 'run') {
      spawnIn -= dt;
      if (spawned < toSpawn && spawnIn <= 0) {
        var h = 34 + Math.random() * 16, w = 44 + Math.random() * 16;
        items.push({ x: -70, y: 75 + Math.random() * (180 - h), w: w, h: h, c: COLORS[spawned % COLORS.length], id: spawned + 1, done: false });
        spawned++; spawnIn = 0.62 + Math.random() * 0.2;
      }
    }
    items.forEach(function (it) {
      it.x += SPEED * dt;
      if (!it.done && it.x + it.w / 2 >= LINE) { it.done = true; counted++; addShot(counted, it.c); show(); }
    });
    items = items.filter(function (it) { return it.x < W + 20; });
    if (phase === 'run' && spawned >= toSpawn && !items.length) { phase = 'hold'; holdT = 2.6; show(); }
    else if (phase === 'hold') { holdT -= dt; if (holdT <= 0) reset(); }
  }

  function loop(ts) {
    if (!visible) { raf = 0; return; }
    var dt = Math.min(.05, (ts - (last || ts)) / 1000); last = ts;
    step(dt); draw(); raf = requestAnimationFrame(loop);
  }

  fit(); reset();
  if (reduce) {                                   /* static frame, no motion */
    variant = 0; toSpawn = TARGET; counted = TARGET; phase = 'hold';
    for (var i = 1; i <= 5; i++) addShot(TARGET - 5 + i, COLORS[i % COLORS.length]);
    items = [{ x: 150, y: 110, w: 54, h: 42, c: COLORS[0], id: 12, done: true }, { x: 340, y: 170, w: 50, h: 40, c: COLORS[1], id: 11, done: true }];
    show(); draw(); return;
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (e) {
      visible = e[0].isIntersecting;
      if (visible && !raf) { last = 0; raf = requestAnimationFrame(loop); }
    }, { threshold: .15 }).observe(root);
  } else { visible = true; raf = requestAnimationFrame(loop); }
  /* safety net: if the observer has not fired, start when the demo is on screen */
  setTimeout(function () {
    var r = root.getBoundingClientRect();
    if (!raf && r.top < innerHeight && r.bottom > 0) { visible = true; last = 0; raf = requestAnimationFrame(loop); }
  }, 800);
})();
