/* NDA-safe synthetic data annotation & QA showcase canvases */
(function () {
  var cvs = Array.prototype.slice.call(document.querySelectorAll('canvas[data-ann]'));
  if (!cvs.length) return;

  var root = document.documentElement;
  var rm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var MONO = '600 11px "JetBrains Mono",ui-monospace,SFMono-Regular,Menlo,Consolas,monospace';
  var SANS = '700 12px "Space Grotesk","Inter",sans-serif';

  function isLight() { return root.getAttribute('data-theme') === 'light'; }
  function pal() {
    var L = isLight();
    return {
      bg: L ? '#F3F4F6' : '#0B0D12',
      bg2: L ? '#FFFFFF' : '#131720',
      grid: L ? 'rgba(10,13,18,.055)' : 'rgba(255,255,255,.045)',
      grid2: L ? 'rgba(10,13,18,.12)' : 'rgba(255,255,255,.1)',
      ink: L ? '#0A0D12' : '#F3F4F6',
      muted: L ? '#5B6472' : '#9CA3AF',
      line: L ? 'rgba(10,13,18,.2)' : 'rgba(255,255,255,.22)',
      item: L ? '#D4D9E1' : '#252B37',
      item2: L ? '#BFC7D2' : '#323A4A',
      stroke: L ? '#0A0D12' : '#F3F4F6',
      fillA: L ? 'rgba(10,13,18,.12)' : 'rgba(243,244,246,.16)',
      fillB: L ? 'rgba(55,65,81,.18)' : 'rgba(156,163,175,.22)',
      tagBg: L ? '#0A0D12' : '#F3F4F6',
      tagFg: L ? '#FFFFFF' : '#090A0D',
      panel: L ? 'rgba(255,255,255,.94)' : 'rgba(15,18,26,.92)'
    };
  }

  function drawGrid(g, W, H, P) {
    g.fillStyle = P.bg;
    g.fillRect(0, 0, W, H);
    g.lineWidth = 1;
    g.strokeStyle = P.grid;
    g.beginPath();
    for (var x = 0; x <= W; x += 24) { g.moveTo(x + .5, 0); g.lineTo(x + .5, H); }
    for (var y = 0; y <= H; y += 24) { g.moveTo(0, y + .5); g.lineTo(W, y + .5); }
    g.stroke();
    g.strokeStyle = P.grid2;
    g.beginPath();
    for (x = 0; x <= W; x += 120) { g.moveTo(x + .5, 0); g.lineTo(x + .5, H); }
    for (y = 0; y <= H; y += 120) { g.moveTo(0, y + .5); g.lineTo(W, y + .5); }
    g.stroke();
  }

  function drawBadge(g, x, y, txt, P, invert) {
    g.font = MONO;
    var w = g.measureText(txt).width + 14;
    g.fillStyle = invert ? P.panel : P.tagBg;
    g.fillRect(x, y, w, 20);
    if (invert) {
      g.strokeStyle = P.line;
      g.strokeRect(x + .5, y + .5, w - 1, 19);
    }
    g.fillStyle = invert ? P.ink : P.tagFg;
    g.fillText(txt, x + 7, y + 13.5);
    return w;
  }

  function drawPoly(g, pts, fill, stroke, P, progress) {
    if (!pts.length) return;
    g.beginPath();
    g.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
    g.closePath();
    g.fillStyle = fill;
    g.fill();
    g.strokeStyle = stroke;
    g.lineWidth = 2;
    g.stroke();
    var show = progress === undefined ? pts.length : Math.max(2, Math.floor(pts.length * progress));
    for (i = 0; i < show && i < pts.length; i++) {
      g.fillStyle = P.tagBg;
      g.fillRect(pts[i][0] - 3, pts[i][1] - 3, 6, 6);
      g.strokeStyle = P.bg;
      g.lineWidth = 1;
      g.strokeRect(pts[i][0] - 3, pts[i][1] - 3, 6, 6);
    }
  }

  function drawBox(g, x, y, w, h, label, P, active) {
    g.strokeStyle = active ? P.stroke : P.muted;
    g.lineWidth = active ? 2 : 1.4;
    g.strokeRect(x, y, w, h);
    var c = 10;
    g.lineWidth = 2.5;
    g.beginPath();
    g.moveTo(x, y + c); g.lineTo(x, y); g.lineTo(x + c, y);
    g.moveTo(x + w - c, y); g.lineTo(x + w, y); g.lineTo(x + w, y + c);
    g.moveTo(x + w, y + h - c); g.lineTo(x + w, y + h); g.lineTo(x + w - c, y + h);
    g.moveTo(x + c, y + h); g.lineTo(x, y + h); g.lineTo(x, y + h - c);
    g.stroke();
    if (label) drawBadge(g, x, y - 22, label, P, !active);
  }

  function drawHud(g, W, H, P, left, right) {
    g.strokeStyle = P.line;
    g.lineWidth = 1.5;
    var L = 14;
    g.beginPath();
    g.moveTo(10, 10 + L); g.lineTo(10, 10); g.lineTo(10 + L, 10);
    g.moveTo(W - 10 - L, 10); g.lineTo(W - 10, 10); g.lineTo(W - 10, 10 + L);
    g.moveTo(W - 10, H - 10 - L); g.lineTo(W - 10, H - 10); g.lineTo(W - 10 - L, H - 10);
    g.moveTo(10 + L, H - 10); g.lineTo(10, H - 10); g.lineTo(10, H - 10 - L);
    g.stroke();
    drawBadge(g, 20, 20, left, P, true);
    if (right) {
      g.font = MONO;
      var w = g.measureText(right).width + 14;
      drawBadge(g, W - 20 - w, 20, right, P, false);
    }
  }

  /* Scene 1: Dense instance segmentation (synthetic conveyor items) */
  function drawMask(g, W, H, t, P) {
    drawGrid(g, W, H, P);
    g.fillStyle = P.bg2;
    g.fillRect(40, 68, W - 80, H - 110);
    g.strokeStyle = P.line;
    g.strokeRect(40.5, 68.5, W - 81, H - 111);

    var objs = [
      { pts: [[86, 130], [180, 114], [218, 166], [192, 224], [96, 210]], tag: 'CARTON_01', alt: false },
      { pts: [[248, 108], [326, 118], [344, 198], [292, 232], [236, 188]], tag: 'BOTTLE_02', alt: true },
      { pts: [[386, 126], [510, 112], [548, 178], [492, 238], [392, 218]], tag: 'PARCEL_03', alt: false },
      { pts: [[112, 268], [234, 254], [254, 336], [188, 376], [96, 344]], tag: 'POUCH_04', alt: true },
      { pts: [[286, 266], [398, 248], [428, 316], [378, 382], [276, 356]], tag: 'TRAY_05', alt: false },
      { pts: [[454, 264], [558, 258], [568, 352], [488, 388], [438, 332]], tag: 'UNIT_06', alt: true }
    ];

    var active = Math.floor((t / 1300) % objs.length);
    objs.forEach(function (o, idx) {
      g.beginPath();
      g.moveTo(o.pts[0][0], o.pts[0][1]);
      for (var i = 1; i < o.pts.length; i++) g.lineTo(o.pts[i][0], o.pts[i][1]);
      g.closePath();
      g.fillStyle = o.alt ? P.item2 : P.item;
      g.fill();

      var isOn = idx === active;
      drawPoly(g, o.pts, o.alt ? P.fillB : P.fillA, isOn ? P.stroke : P.line, P, isOn ? 1 : 0);
      drawBadge(g, o.pts[0][0], o.pts[0][1] - 24, o.tag, P, !isOn);
    });

    drawHud(g, W, H, P, 'SAMPLE · SEGMENTATION', 'QA 100% PASS');
  }

  /* Scene 2: Polygon + rich attribute inspector (synthetic product unit) */
  function drawPolyScene(g, W, H, t, P) {
    drawGrid(g, W, H, P);
    var poly = [[94, 154], [164, 114], [278, 118], [326, 178], [316, 286], [244, 344], [134, 334], [86, 252]];
    g.beginPath();
    g.moveTo(poly[0][0], poly[0][1]);
    for (var i = 1; i < poly.length; i++) g.lineTo(poly[i][0], poly[i][1]);
    g.closePath();
    g.fillStyle = P.item;
    g.fill();
    g.strokeStyle = P.item2;
    g.lineWidth = 3;
    g.stroke();

    /* subtle defect region inside object */
    var def = [[218, 198], [268, 192], [280, 232], [234, 244]];
    drawPoly(g, poly, P.fillA, P.stroke, P);
    drawPoly(g, def, P.fillB, P.stroke, P);
    drawBadge(g, 94, 92, 'UNIT_A · POLYGON', P, false);
    drawBadge(g, 214, 166, 'SCRATCH', P, true);

    /* right attribute card */
    var px = 368, py = 96, pw = 236, ph = 290;
    g.fillStyle = P.panel;
    g.fillRect(px, py, pw, ph);
    g.strokeStyle = P.line;
    g.lineWidth = 1.5;
    g.strokeRect(px + .5, py + .5, pw - 1, ph - 1);

    g.font = SANS;
    g.fillStyle = P.ink;
    g.fillText('Object attributes', px + 18, py + 32);
    g.strokeStyle = P.grid2;
    g.beginPath(); g.moveTo(px + 18, py + 44); g.lineTo(px + pw - 18, py + 44); g.stroke();

    var rows = [
      ['class', 'packaging_unit'],
      ['material', 'molded_polymer'],
      ['condition', 'surface_scratch'],
      ['occlusion', '0% (clear)'],
      ['vertices', '8 pts · tight'],
      ['qa_status', 'APPROVED']
    ];
    var pulse = Math.floor((t / 1200) % rows.length);
    rows.forEach(function (r, idx) {
      var ry = py + 72 + idx * 34;
      if (idx === pulse) {
        g.fillStyle = P.fillA;
        g.fillRect(px + 12, ry - 16, pw - 24, 26);
      }
      g.font = MONO;
      g.fillStyle = P.muted;
      g.fillText(r[0], px + 18, ry);
      g.fillStyle = P.ink;
      g.textAlign = 'right';
      g.fillText(r[1], px + pw - 18, ry);
      g.textAlign = 'left';
    });

    drawHud(g, W, H, P, 'SAMPLE · POLYGON + TAGS', '2-STAGE QA');
  }

  /* Scene 3: Multi-frame bounding boxes & object tracking */
  function drawTrack(g, W, H, t, P) {
    drawGrid(g, W, H, P);
    /* synthetic lanes */
    g.fillStyle = P.bg2;
    g.fillRect(34, 118, W - 68, 260);
    g.strokeStyle = P.line;
    g.strokeRect(34.5, 118.5, W - 69, 259);
    g.setLineDash([10, 10]);
    g.strokeStyle = P.grid2;
    g.beginPath(); g.moveTo(40, 248); g.lineTo(W - 40, 248); g.stroke();
    g.setLineDash([]);

    var u = ((t / 4500) % 1);
    var items = [
      { x0: 76, x1: 420, y: 152, w: 96, h: 64, id: 'ID 04 · CARTON', active: true },
      { x0: 470, x1: 140, y: 278, w: 112, h: 68, id: 'ID 07 · PALLET', active: false }
    ];

    items.forEach(function (it) {
      var cx = it.x0 + (it.x1 - it.x0) * u;
      g.setLineDash([4, 5]);
      g.strokeStyle = P.muted;
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(it.x0 + it.w / 2, it.y + it.h / 2);
      g.lineTo(cx + it.w / 2, it.y + it.h / 2);
      g.stroke();
      g.setLineDash([]);

      g.fillStyle = it.active ? P.item : P.item2;
      g.fillRect(cx + 8, it.y + 8, it.w - 16, it.h - 16);
      drawBox(g, cx, it.y, it.w, it.h, it.id, P, it.active);
    });

    var frameNo = 1 + Math.floor(u * 24);
    drawHud(g, W, H, P, 'SAMPLE · VIDEO TRACKING', 'FRAME ' + (frameNo < 10 ? '0' : '') + frameNo + ' / 24');
  }

  /* Scene 4: Wide studio card for #work on data-annotation.html */
  function drawStudio(g, W, H, t, P) {
    drawGrid(g, W, H, P);
    /* left viewport */
    var vx = 24, vy = 56, vw = W - 268, vh = H - 78;
    g.fillStyle = P.bg2;
    g.fillRect(vx, vy, vw, vh);
    g.strokeStyle = P.line;
    g.strokeRect(vx + .5, vy + .5, vw - 1, vh - 1);

    var items = [
      { pts: [[56, 98], [136, 86], [156, 148], [72, 162]], lbl: '#01 box_intact' },
      { pts: [[182, 94], [268, 90], [282, 164], [194, 174]], lbl: '#02 bottle_clear' },
      { pts: [[92, 184], [218, 176], [234, 238], [84, 244]], lbl: '#03 defect_dent' },
      { pts: [[286, 128], [362, 118], [372, 224], [278, 232]], lbl: '#04 label_ok' }
    ];
    var sel = Math.floor((t / 1300) % items.length);
    items.forEach(function (it, idx) {
      g.beginPath();
      g.moveTo(it.pts[0][0], it.pts[0][1]);
      for (var i = 1; i < it.pts.length; i++) g.lineTo(it.pts[i][0], it.pts[i][1]);
      g.closePath();
      g.fillStyle = idx % 2 ? P.item2 : P.item;
      g.fill();
      drawPoly(g, it.pts, idx === sel ? P.fillB : P.fillA, idx === sel ? P.stroke : P.line, P);
      drawBadge(g, it.pts[0][0], it.pts[0][1] - 20, it.lbl, P, idx !== sel);
    });

    /* right object list & QA sidebar */
    var sx = vx + vw + 14, sw = W - sx - 24;
    g.fillStyle = P.panel;
    g.fillRect(sx, vy, sw, vh);
    g.strokeStyle = P.line;
    g.strokeRect(sx + .5, vy + .5, sw - 1, vh - 1);

    g.font = SANS;
    g.fillStyle = P.ink;
    g.fillText('Objects & QA', sx + 14, vy + 26);

    items.forEach(function (it, idx) {
      var ry = vy + 46 + idx * 34;
      if (idx === sel) {
        g.fillStyle = P.fillA;
        g.fillRect(sx + 10, ry, sw - 20, 26);
      }
      g.font = MONO;
      g.fillStyle = P.ink;
      g.fillText(it.lbl, sx + 16, ry + 17);
      g.textAlign = 'right';
      g.fillStyle = P.muted;
      g.fillText('QA ✓', sx + sw - 16, ry + 17);
      g.textAlign = 'left';
    });

    g.font = MONO;
    g.fillStyle = P.muted;
    g.fillText('EXPORT: COCO · YOLO · PNG', sx + 14, vy + vh - 14);
    drawHud(g, W, H, P, 'SYNTHETIC STUDIO VIEW', 'NDA-SAFE SAMPLE');
  }

  var HERO_MODES = ['mask', 'poly', 'track'];
  var HERO_CAPS = [
    'Instance masks · synthetic sorting scene · QA pass',
    'Polygon + 6 attributes · tight vertices · QA approved',
    '2D boxes & frame IDs · continuous video tracking'
  ];

  function drawScene(g, kind, W, H, t, P) {
    if (kind === 'mask') drawMask(g, W, H, t, P);
    else if (kind === 'poly') drawPolyScene(g, W, H, t, P);
    else if (kind === 'track') drawTrack(g, W, H, t, P);
    else if (kind === 'studio') drawStudio(g, W, H, t, P);
  }

  var instances = cvs.map(function (c) {
    var w = (c.width || 1280) / 2, h = (c.height || 960) / 2;
    var g = c.getContext('2d');
    g.scale(2, 2);

    var host = c.closest('.feed');
    var cap = host && host.querySelector('[data-ann-cap]');
    var dots = host ? Array.prototype.slice.call(host.querySelectorAll('.dots button')) : [];
    var st = { c: c, g: g, W: w, H: h, kind: c.dataset.ann, idx: 0, vis: false, pause: false, timer: 0, cap: cap, dots: dots };

    if (st.kind === 'hero' && dots.length) {
      var setSlide = function (n) {
        st.idx = (n + HERO_MODES.length) % HERO_MODES.length;
        dots.forEach(function (d, k) {
          d.classList.toggle('on', k === st.idx);
          d.setAttribute('aria-selected', k === st.idx ? 'true' : 'false');
        });
        if (cap) cap.textContent = HERO_CAPS[st.idx];
      };
      var play = function () {
        clearInterval(st.timer);
        if (!rm) st.timer = setInterval(function () { if (!st.pause && st.vis) setSlide(st.idx + 1); }, 4500);
      };
      dots.forEach(function (d, k) { d.addEventListener('click', function () { setSlide(k); play(); }); });
      if (host) {
        host.addEventListener('pointerenter', function () { st.pause = true; });
        host.addEventListener('pointerleave', function () { st.pause = false; });
      }
      setSlide(0);
      play();
    }

    new IntersectionObserver(function (es) {
      st.vis = es[0].isIntersecting;
      if (st.vis) drawScene(g, st.kind === 'hero' ? HERO_MODES[st.idx] : st.kind, w, h, performance.now(), pal());
    }, { threshold: 0 }).observe(c);

    drawScene(g, st.kind === 'hero' ? HERO_MODES[st.idx] : st.kind, w, h, 0, pal());
    return st;
  });

  if (!rm) {
    requestAnimationFrame(function loop(ts) {
      var P = pal();
      instances.forEach(function (st) {
        if (st.vis) drawScene(st.g, st.kind === 'hero' ? HERO_MODES[st.idx] : st.kind, st.W, st.H, ts, P);
      });
      requestAnimationFrame(loop);
    });
  }

  new MutationObserver(function () {
    var P = pal();
    instances.forEach(function (st) {
      drawScene(st.g, st.kind === 'hero' ? HERO_MODES[st.idx] : st.kind, st.W, st.H, performance.now(), P);
    });
  }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
})();
