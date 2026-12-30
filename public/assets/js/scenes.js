/* Realistic 3D-shaded industrial vision scenes with interactive hover orbit */
(function () {
  var cvs = document.querySelectorAll('.scene canvas,.feed canvas[data-k]');
  if (!cvs.length) return;

  var W = 640, H = 480, g, FS = 1, MONO, BIG, YAW = 0, PITCH = 0, HOVER = false;
  var rm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var P = {};

  function setFs(c) {
    FS = Math.max(1, Math.min(1.45, 500 / (c.clientWidth || 520)));
    var f = 'px "JetBrains Mono",ui-monospace,SFMono-Regular,Menlo,Consolas,monospace';
    MONO = '600 ' + Math.round(11 * FS) + f;
    BIG = '700 ' + Math.round(18 * FS) + f;
  }
  setFs({});

  function isLight() { return document.documentElement.getAttribute('data-theme') === 'light'; }
  function pal() {
    var L = isLight();
    P = L ? {
      bg: '#E8EEF5', bg2: '#DDE5EF', floorLine: 'rgba(15,23,42,.06)',
      ink: '#0F172A', muted: '#475569',
      railTop: '#CBD5E1', railSide: '#94A3B8', railDark: '#64748B',
      beltTop: '#262F3D', beltRib: 'rgba(255,255,255,.10)', beltSide: '#1A222E',
      walkway: '#D5DEE8', walkwaySide: '#94A3B8',
      sky: '#0284C7', ok: '#059669', bad: '#E11D48', warn: '#D97706',
      monBg: '#0F172A', monIn: '#182235', monEdge: '#334155', monTxt: '#F8FAFC',
      shadow: 'rgba(15,23,42,.28)', onTag: '#FFFFFF'
    } : {
      bg: '#090F1A', bg2: '#0E1726', floorLine: 'rgba(148,163,184,.055)',
      ink: '#F8FAFC', muted: '#94A3B8',
      railTop: '#94A3B8', railSide: '#64748B', railDark: '#475569',
      beltTop: '#1B222D', beltRib: 'rgba(255,255,255,.08)', beltSide: '#11161F',
      walkway: '#1C2536', walkwaySide: '#111826',
      sky: '#38BDF8', ok: '#34D399', bad: '#FB7185', warn: '#FBBF24',
      monBg: '#0B1220', monIn: '#111C30', monEdge: '#273859', monTxt: '#F8FAFC',
      shadow: 'rgba(2,6,23,.55)', onTag: '#061220'
    };
  }

  function iso(x, y, z) {
    var dx = x - 5.4, dy = y, ca = Math.cos(YAW), sa = Math.sin(YAW);
    var rx = dx * ca - dy * sa, ry = dx * sa + dy * ca;
    var gx = 5.4 + rx, gy = ry;
    var kx = 16 + PITCH * 22, kz = 26 - PITCH * 18;
    return [246 + (gx - gy) * 28, 94 + (gx + gy) * kx - (z || 0) * kz];
  }

  function ln(a, b, c, d) { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); }
  function poly(pts, fill, stroke, lw) {
    g.beginPath();
    g.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
    g.closePath();
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 1; g.stroke(); }
  }

  function box3D(x0, y0, z0, x1, y1, z1, topC, leftC, rightC, strokeC, lw) {
    var t0 = iso(x0, y0, z1), t1 = iso(x1, y0, z1), t2 = iso(x1, y1, z1), t3 = iso(x0, y1, z1);
    var b1 = iso(x1, y0, z0), b2 = iso(x1, y1, z0), b3 = iso(x0, y1, z0);
    poly([t3, t2, b2, b3], leftC, strokeC, lw);
    poly([t1, t2, b2, b1], rightC, strokeC, lw);
    poly([t0, t1, t2, t3], topC, strokeC, lw);
  }

  function wireBox3D(x0, y0, z0, x1, y1, z1, col, lw) {
    var a0 = iso(x0, y0, z0), a1 = iso(x1, y0, z0), a2 = iso(x1, y1, z0), a3 = iso(x0, y1, z0);
    var b0 = iso(x0, y0, z1), b1 = iso(x1, y0, z1), b2 = iso(x1, y1, z1), b3 = iso(x0, y1, z1);
    g.strokeStyle = col; g.lineWidth = lw || 1.7;
    g.beginPath();
    g.moveTo(b0[0], b0[1]); g.lineTo(b1[0], b1[1]); g.lineTo(b2[0], b2[1]); g.lineTo(b3[0], b3[1]); g.closePath();
    g.moveTo(b1[0], b1[1]); g.lineTo(a1[0], a1[1]); g.lineTo(a2[0], a2[1]); g.lineTo(b2[0], b2[1]);
    g.moveTo(b3[0], b3[1]); g.lineTo(a3[0], a3[1]); g.lineTo(a2[0], a2[1]);
    g.stroke();
  }

  function brk(x, y, w, h, l) {
    g.beginPath();
    g.moveTo(x, y + l); g.lineTo(x, y); g.lineTo(x + l, y);
    g.moveTo(x + w - l, y); g.lineTo(x + w, y); g.lineTo(x + w, y + l);
    g.moveTo(x + w, y + h - l); g.lineTo(x + w, y + h); g.lineTo(x + w - l, y + h);
    g.moveTo(x + l, y + h); g.lineTo(x, y + h); g.lineTo(x, y + h - l);
    g.stroke();
  }

  function tag(x, y, txt, bg, fg) {
    g.font = MONO;
    var w = g.measureText(txt).width + 14, h = Math.round(19 * FS);
    g.fillStyle = bg; g.fillRect(x, y, w, h);
    g.fillStyle = fg; g.fillText(txt, x + 7, y + h * .68);
    return w;
  }
  function tagUp(x, top, txt, bg, fg) { return tag(x, top - Math.round(19 * FS) - 6, txt, bg, fg); }
  function pad(n, l) { var s = '' + n; while (s.length < l) s = '0' + s; return s; }

  /* Studio-lit factory floor with radial ambient light */
  function studioFloor() {
    g.lineCap = 'round'; g.lineJoin = 'round'; g.setLineDash([]); g.globalAlpha = 1;
    var fg = g.createRadialGradient(340, 210, 30, 340, 220, 420);
    fg.addColorStop(0, P.bg2); fg.addColorStop(1, P.bg);
    g.fillStyle = fg; g.fillRect(0, 0, W, H);
    g.strokeStyle = P.floorLine; g.lineWidth = 1;
    for (var i = -3; i <= 15; i++) {
      var a = iso(i, -4, 0), b = iso(i, 8, 0); ln(a[0], a[1], b[0], b[1]);
      var c = iso(-3, i - 3, 0), d = iso(14, i - 3, 0); ln(c[0], c[1], d[0], d[1]);
    }
  }

  function headerCap(txt) {
    g.fillStyle = 'rgba(7,11,20,.65)'; g.fillRect(14, 10, 232, 26);
    g.fillStyle = P.ok; g.beginPath(); g.arc(27, 23, 3.6, 0, 6.3); g.fill();
    g.font = MONO; g.fillStyle = '#F8FAFC'; g.fillText(txt, 38, 27);
  }

  /* Realistic 3D modular slat-top conveyor split into Back + Front layers for true depth clipping */
  function conveyorBack(x0, x1, halfW, t, speed) {
    /* floor contact shadow */
    var s0 = iso(x0 + .1, -halfW - .2, 0), s1 = iso(x1 - .1, -halfW - .2, 0), s2 = iso(x1 - .1, halfW + .3, 0), s3 = iso(x0 + .1, halfW + .3, 0);
    poly([s0, s1, s2, s3], P.shadow);

    /* stainless steel pedestals + visible tripod base feet under front & rear ends */
    [1.8, 9.0].forEach(function (px) {
      if (px < x0 || px > x1) return;
      box3D(px - .16, -.85, 0, px + .16, .85, .10, '#334155', '#1E293B', '#0F172A');
      box3D(px - .13, -.13, .10, px + .13, .13, .72, '#E2E8F0', '#94A3B8', '#64748B');
    });

    /* far-side adjuster brackets + solid matte-charcoal star knobs */
    [2.1, 8.6].forEach(function (kx) {
      if (kx < x0 || kx > x1) return;
      box3D(kx - .12, -halfW - .34, .58, kx + .12, -halfW - .14, 1.28, '#475569', '#334155', '#1E293B');
      var rod = iso(kx, -halfW - .58, 1.14), rodIn = iso(kx, -halfW - .14, 1.14);
      g.strokeStyle = '#334155'; g.lineWidth = 3.2; ln(rod[0], rod[1], rodIn[0], rodIn[1]);
      box3D(kx - .13, -halfW - .35, 1.28, kx + .13, -halfW - .13, 1.44, '#334155', '#1E293B', '#0F172A', '#64748B', .8);
    });

    /* aluminum frame bed (raised slightly higher so pedestals are visible underneath) */
    box3D(x0, -halfW - .06, .68, x1, halfW + .06, .92, '#CBD5E1', '#94A3B8', '#64748B');

    /* side-mounted aluminum gearbox + blue electric motor at front drive end */
    box3D(x1 - .82, halfW + .06, .58, x1 - .14, halfW + .48, 1.02, '#CBD5E1', '#94A3B8', '#64748B');
    box3D(x1 - .74, halfW + .12, .14, x1 - .22, halfW + .50, .58, '#2563EB', '#1D4ED8', '#1E3A8A');

    /* warm grey-taupe modular slat-top belt */
    box3D(x0 + .06, -halfW + .04, .92, x1 - .06, halfW - .04, 1.03, '#A69C95', '#877E77', '#6E665F');

    /* far-side aluminum C-channel + green UHMW guide rail */
    var edgeC = HOVER ? P.sky : null;
    box3D(x0, -halfW - .14, .94, x1, -halfW - .05, 1.26, '#E2E8F0', '#94A3B8', '#64748B', edgeC, 1);
    box3D(x0, -halfW - .05, .94, x1, -halfW + .04, 1.26, '#10B981', '#059669', '#047857');

    /* moving modular slats + alternating center hinge knuckles */
    var span = x1 - x0 - .22, slats = 26;
    for (var s = 0; s < slats; s++) {
      var u = (s * (span / slats) + (t / 1000) * speed) % span;
      var sx = x0 + .12 + u;
      var e = iso(sx, -halfW + .06, 1.04), f = iso(sx, halfW - .06, 1.04);
      g.strokeStyle = 'rgba(42,35,30,.52)'; g.lineWidth = 1.2;
      ln(e[0], e[1], f[0], f[1]);
      var h0 = iso(sx, -0.09, 1.04), h1 = iso(sx + (span / slats) * .55, 0.09, 1.04);
      g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 1.4;
      ln(h0[0], h0[1], h1[0], h1[1]);
    }
    /* front roller end slats wrapping downward */
    for (var r = 0; r < 3; r++) {
      var rz = .96 - r * .11;
      var re = iso(x1 - .05, -halfW + .06, rz), rf = iso(x1 - .05, halfW - .06, rz);
      g.strokeStyle = 'rgba(30,25,22,.6)'; g.lineWidth = 1.5;
      ln(re[0], re[1], rf[0], rf[1]);
    }
  }

  function conveyorFront(x0, x1, halfW) {
    var edgeC = HOVER ? P.sky : null;
    /* near-side green UHMW guide rail + outer silver aluminum C-channel (drawn over belt items) */
    box3D(x0, halfW - .04, .94, x1, halfW + .05, 1.26, '#10B981', '#059669', '#047857');
    box3D(x0, halfW + .05, .94, x1, halfW + .14, 1.26, '#E2E8F0', '#94A3B8', '#64748B', edgeC, 1);

    /* near-side adjuster brackets + crossbars + solid matte-charcoal star knobs */
    [2.1, 8.6].forEach(function (kx) {
      if (kx < x0 || kx > x1) return;
      box3D(kx - .12, halfW + .14, .58, kx + .12, halfW + .34, 1.28, '#475569', '#334155', '#1E293B');
      var rod = iso(kx, halfW + .14, 1.14), rodOut = iso(kx, halfW + .62, 1.14);
      g.strokeStyle = '#334155'; g.lineWidth = 3.2; ln(rod[0], rod[1], rodOut[0], rodOut[1]);
      box3D(kx - .13, halfW + .13, 1.28, kx + .13, halfW + .35, 1.44, '#334155', '#1E293B', '#0F172A', '#64748B', .8);
    });
  }

  /* Cantilevered 80/20 T-slot mast (drawn behind conveyor) */
  function mastBack(cx, halfSpan) {
    var postY = -halfSpan - .18;
    box3D(cx - .28, postY - .26, 0, cx + .28, postY + .26, .08, '#475569', '#334155', '#1E293B');
    box3D(cx - .18, postY - .16, .08, cx + .18, postY + .16, 4.35, '#CBD5E1', '#94A3B8', '#64748B');
    var gr0 = iso(cx + .04, postY + .17, .12), gr1 = iso(cx + .04, postY + .17, 4.3);
    g.strokeStyle = 'rgba(15,23,42,.38)'; g.lineWidth = 1.4; ln(gr0[0], gr0[1], gr1[0], gr1[1]);
    /* dual M12 cables cleanly hugging the front face of mast + Velcro strap */
    var cStart = iso(cx, -.4, 3.44), cMid = iso(cx + .02, postY + .18, 3.3), cBot = iso(cx + .02, postY + .18, .2);
    g.strokeStyle = '#0D9488'; g.lineWidth = 2.2;
    g.beginPath(); g.moveTo(cStart[0], cStart[1]); g.quadraticCurveTo(cMid[0] + 6, cMid[1] - 10, cMid[0], cMid[1]); g.lineTo(cBot[0], cBot[1]); g.stroke();
    g.strokeStyle = '#0F172A'; g.lineWidth = 2.2;
    g.beginPath(); g.moveTo(cStart[0] - 3, cStart[1] + 2); g.quadraticCurveTo(cMid[0] + 3, cMid[1] - 8, cMid[0] - 3, cMid[1]); g.lineTo(cBot[0] - 3, cBot[1]); g.stroke();
    box3D(cx - .2, postY - .18, 2.45, cx + .2, postY + .19, 2.65, '#1E293B', '#0F172A', '#020617');
  }

  /* Overhead smart camera head + symmetrical scan cone (drawn bottom-to-top so layers never overlap backwards) */
  function camHead(cx, halfSpan, zoneX0, zoneX1, zoneY, col, flash, floorZ) {
    var fz = floorZ || 1.03, postY = -halfSpan - .18;
    var z0 = iso(zoneX0, -zoneY, fz), z1 = iso(zoneX1, -zoneY, fz);
    var z2 = iso(zoneX1, zoneY, fz), z3 = iso(zoneX0, zoneY, fz);
    var d0 = iso(cx - .35, -.38, 2.86), d1 = iso(cx + .35, -.38, 2.86), d2 = iso(cx + .35, .38, 2.86), d3 = iso(cx - .35, .38, 2.86);

    /* symmetrical volumetric light frustum */
    var bm = g.createLinearGradient(d2[0], d2[1], (z0[0] + z2[0]) / 2, (z0[1] + z2[1]) / 2);
    bm.addColorStop(0, col === P.bad ? 'rgba(251,113,133,.30)' : (col === P.ok ? 'rgba(52,211,153,.28)' : 'rgba(255,255,255,.22)'));
    bm.addColorStop(1, 'rgba(56,189,248,.03)');
    poly([d3, d2, z2, z3], bm);
    poly([d1, d2, z2, z1], bm);
    poly([z0, z1, z2, z3], flash > 0 ? (col === P.bad ? 'rgba(251,113,133,.18)' : 'rgba(52,211,153,.16)') : 'rgba(56,189,248,.08)', col, 1.3);

    /* 1. bottom frosted clear acrylic ring-light diffuser (inset so only thin glowing rim peeks out below shroud) */
    box3D(cx - .35, -.38, 2.86, cx + .35, .38, 2.94, '#F1F5F9', '#E2E8F0', '#CBD5E1');
    /* 2. flared matte-black finned ring-light shroud */
    box3D(cx - .40, -.44, 2.94, cx + .40, .44, 3.26, '#334155', '#1E293B', '#0F172A');
    g.strokeStyle = 'rgba(148,163,184,.3)'; g.lineWidth = 1.2;
    [-.24, -.08, .08, .24].forEach(function (rx) {
      var f0 = iso(cx + rx, .45, 2.98), f1 = iso(cx + rx, .45, 3.22);
      ln(f0[0], f0[1], f1[0], f1[1]);
    });
    /* 3. yellow anodized smart camera body + thin red stripe + status LEDs */
    box3D(cx - .36, -.38, 3.26, cx + .36, .38, 3.58, '#FACC15', '#EAB308', '#CA8A04');
    var r0 = iso(cx - .36, .39, 3.30), r1 = iso(cx + .36, .39, 3.30), r2 = iso(cx + .36, -.38, 3.30);
    g.strokeStyle = '#DC2626'; g.lineWidth = 2; ln(r0[0], r0[1], r1[0], r1[1]); ln(r1[0], r1[1], r2[0], r2[1]);
    box3D(cx + .35, -.24, 3.33, cx + .38, .24, 3.54, '#1E293B', '#0F172A', '#090D16');
    var led = iso(cx + .39, 0, 3.44);
    g.fillStyle = col; g.beginPath(); g.arc(led[0], led[1], 2.6, 0, 6.3); g.fill();
    /* 4. black top mounting cap + steel pivot L-bracket back to T-slot mast */
    box3D(cx - .36, -.38, 3.58, cx + .36, .38, 3.68, '#334155', '#1E293B', '#0F172A');
    box3D(cx - .13, -.14, 3.68, cx + .13, .14, 3.92, '#94A3B8', '#64748B', '#475569');
    box3D(cx - .12, postY + .14, 3.74, cx + .12, -.12, 3.94, '#CBD5E1', '#94A3B8', '#64748B');
  }

  /* Dark high-contrast live monitor card (looks like a real industrial HMI screen) */
  function hmiMonitor(lbl1, val1, col1, lbl2, val2, col2) {
    var x = 20, y = 296, w = 258, h = 120;
    g.fillStyle = P.shadow; g.fillRect(x + 6, y + 8, w, h);
    g.fillStyle = P.monBg; g.fillRect(x, y, w, h);
    g.strokeStyle = P.monEdge; g.lineWidth = 1.5; g.strokeRect(x + .5, y + .5, w - 1, h - 1);
    g.fillStyle = P.monIn; g.fillRect(x + 10, y + 10, 118, h - 20);
    g.strokeStyle = 'rgba(148,163,184,.22)'; g.lineWidth = 1; g.strokeRect(x + 10.5, y + 10.5, 117, h - 21);

    g.font = MONO; g.fillStyle = '#94A3B8'; g.fillText(lbl1, 146, y + 30);
    g.font = BIG; g.fillStyle = col1; g.fillText(val1, 146, y + 52);
    g.font = MONO; g.fillStyle = '#94A3B8'; g.fillText(lbl2, 146, y + 78);
    g.font = BIG; g.fillStyle = col2; g.fillText(val2, 146, y + 100);
  }

  /* 1. Quality Inspection: machined aluminum housings + pneumatic reject pusher */
  var inspect = {
    parts: [], sp: 1, ok: 0, bad: 0, pid: 409, flash: 0, mood: 'sky', push: 0,
    step: function (dt) {
      var m = this; m.sp += dt;
      if (m.sp > 1.55) {
        m.sp = 0;
        m.parts.push({ x: -0.2, bad: Math.random() < .32, done: false, ft: 0, id: ++m.pid });
      }
      m.flash = Math.max(0, m.flash - dt * 1.8);
      m.push = Math.max(0, m.push - dt * 2.5);
      m.parts.forEach(function (p) {
        p.x += dt * 1.45;
        if (!p.done && p.x > 5.0) {
          p.done = true; m.flash = 1;
          m.mood = p.bad ? 'bad' : 'ok';
          if (p.bad) m.bad++; else m.ok++;
        }
        if (p.bad && p.done && p.x > 6.7) { p.ft += dt; if (p.ft < .35) m.push = 1; }
      });
      m.parts = m.parts.filter(function (p) { return p.x < 11.2 && p.ft < 1.1; });
    },
    draw: function (t) {
      var m = this; pal();
      studioFloor();
      var mCol = m.flash > 0 ? (m.mood === 'bad' ? P.bad : P.ok) : P.sky;
      mastBack(5.0, 1.55);
      conveyorBack(0.2, 10.6, 1.15, t, 1.45);

      /* reject steel chute + pneumatic diverter cylinder */
      box3D(6.4, 1.28, 0.55, 8.2, 2.75, 0.78, '#334155', '#1E293B', '#0F172A', P.bad, 1);
      box3D(6.8, -1.65, 0.95, 7.6, -1.18, 1.35, '#475569', '#334155', '#1E293B');
      box3D(7.05, -1.18, 1.06, 7.35, -1.18 + m.push * 1.25, 1.24, '#CBD5E1', '#94A3B8', '#64748B');

      var focus = null, best = 1e9, rejected = [];
      m.parts.slice().sort(function (a, b) { return a.x - b.x; }).forEach(function (p) {
        if (p.ft > .1) { rejected.push(p); return; }
        var wx = p.x, z0 = 1.04;
        if (wx < 0.25 || wx > 10.4) return;
        box3D(wx - .38, -.38, z0, wx + .38, .38, z0 + .56, '#CBD5E1', '#94A3B8', '#64748B');
        var ctr = iso(wx, 0, z0 + .57);
        g.fillStyle = '#0F172A'; g.beginPath(); g.ellipse(ctr[0], ctr[1], 7, 4, 0, 0, 6.3); g.fill();
        g.strokeStyle = '#E2E8F0'; g.lineWidth = 1; g.stroke();
        if (p.bad) {
          var c0 = iso(wx - .2, -.15, z0 + .57), c1 = iso(wx + .16, .08, z0 + .57), c2 = iso(wx - .04, .25, z0 + .57);
          g.strokeStyle = '#E11D48'; g.lineWidth = 2.2;
          g.beginPath(); g.moveTo(c0[0], c0[1]); g.lineTo(c1[0], c1[1]); g.lineTo(c2[0], c2[1]); g.stroke();
        }
        if (Math.abs(wx - 5.0) < 2.2) {
          var d = Math.abs(wx - 5.0);
          if (d < best) { best = d; focus = p; }
        }
        if (wx > 3.6 && wx < 6.5) {
          var col = !p.done ? P.sky : (p.bad ? P.bad : P.ok);
          wireBox3D(wx - .46, -.46, z0 - .02, wx + .46, .46, z0 + .66, col, 1.7);
          var tp = iso(wx - .4, -.4, z0 + .78);
          tagUp(tp[0] - 20, tp[1], !p.done ? 'SCANNING' : (p.bad ? 'DEFECT' : 'OK 99%'), col, P.onTag);
        }
      });

      conveyorFront(0.2, 10.6, 1.15);

      /* rejected parts sliding onto front chute drawn over near rail */
      rejected.forEach(function (p) {
        var wy = Math.min(1.95, p.ft * 2.4), drop = p.ft > .4 ? (p.ft - .4) * .45 : 0;
        var wx = p.x, z0 = 1.04 - drop;
        box3D(wx - .38, wy - .38, z0, wx + .38, wy + .38, z0 + .56, '#CBD5E1', '#94A3B8', '#64748B', P.bad, 1);
        var c0 = iso(wx - .2, wy - .15, z0 + .57), c1 = iso(wx + .16, wy + .08, z0 + .57), c2 = iso(wx - .04, wy + .25, z0 + .57);
        g.strokeStyle = '#E11D48'; g.lineWidth = 2.2;
        g.beginPath(); g.moveTo(c0[0], c0[1]); g.lineTo(c1[0], c1[1]); g.lineTo(c2[0], c2[1]); g.stroke();
      });

      camHead(5.0, 1.55, 4.1, 5.9, 1.05, mCol, m.flash, 1.04);

      hmiMonitor('PASSED', pad(m.ok, 4), P.ok, 'REJECTED', pad(m.bad, 4), P.bad);
      if (focus) {
        var colF = !focus.done ? P.sky : (focus.bad ? P.bad : P.ok);
        /* realistic close-up machined part inside HMI crop */
        var pg = g.createLinearGradient(54, 314, 106, 366);
        pg.addColorStop(0, '#E2E8F0'); pg.addColorStop(1, '#64748B');
        g.fillStyle = pg; g.fillRect(54, 316, 50, 50);
        g.fillStyle = '#0F172A'; g.beginPath(); g.arc(79, 341, 11, 0, 6.3); g.fill();
        g.strokeStyle = '#E2E8F0'; g.lineWidth = 1.5; g.stroke();
        if (focus.bad) {
          g.strokeStyle = '#FB7185'; g.lineWidth = 2.4;
          g.beginPath(); g.moveTo(86, 318); g.lineTo(94, 334); g.lineTo(84, 348); g.lineTo(96, 362); g.stroke();
        }
        g.strokeStyle = colF; g.lineWidth = 2; brk(44, 310, 70, 64, 10);
        g.font = MONO; g.fillStyle = colF;
        g.fillText(!focus.done ? 'ANALYSING' : (focus.bad ? 'CRACK FOUND' : 'PART OK'), 38, 394);
      } else {
        g.font = MONO; g.fillStyle = '#64748B'; g.fillText('WAITING', 54, 360);
      }
      headerCap('CAM-01  ·  LINE INSPECTION');
    }
  };

  /* 2. Worker Safety: shaded humans with high-vis orange vests, hard hats & hazard floor */
  var safety = {
    ps: [], sp: 1.4, seq: 0, seen: 0, viol: 0, alert: 0, id: 100,
    list: [{ b: 0, h: 1 }, { b: 0, h: 0 }, { b: 1, h: 1 }, { b: 0, h: 1 }, { b: 1, h: 0 }],
    step: function (dt) {
      var m = this; m.sp += dt;
      if (m.sp > 2.2) {
        m.sp = 0;
        var d = m.list[m.seq++ % m.list.length];
        m.ps.push({ wx: -0.2, b: d.b, h: d.h, id: ++m.id, ph: Math.random() * 6, seen: false, fh: 0, fz: 0, z: false });
      }
      m.alert = Math.max(0, m.alert - dt);
      m.ps.forEach(function (p) {
        p.wx += dt * (p.b ? 0.95 : 1.15);
        p.ph += dt * (p.b ? 5.5 : 6.5);
        if (!p.seen && p.wx > 5.0) { p.seen = true; m.seen++; }
        p.z = !!p.b && p.wx > 6.6 && p.wx < 9.0;
        if (p.wx > 1.2 && p.wx < 9.6) {
          if (!p.h && !p.fh) { p.fh = 1; m.viol++; m.alert = 1.6; }
          if (p.z && !p.fz) { p.fz = 1; m.viol++; m.alert = 1.6; }
        }
      });
      m.ps = m.ps.filter(function (p) { return p.wx < 11.0; });
    },
    draw: function (t) {
      var m = this, gl = Math.min(1, m.alert); pal();
      studioFloor();

      /* concrete walkway slab */
      box3D(0.2, -1.35, -0.08, 10.6, 1.35, 0, P.walkway, P.walkwaySide, P.walkwaySide);
      /* yellow lane edge line */
      var yl0 = iso(0.3, -1.2, .01), yl1 = iso(10.5, -1.2, .01);
      g.strokeStyle = '#EAB308'; g.lineWidth = 2; ln(yl0[0], yl0[1], yl1[0], yl1[1]);

      /* restricted hazard zone with diagonal stripes */
      var z0 = iso(6.6, -1.1, .02), z1 = iso(9.0, -1.1, .02), z2 = iso(9.0, 1.1, .02), z3 = iso(6.6, 1.1, .02);
      poly([z0, z1, z2, z3], 'rgba(225,29,72,.18)', P.bad, 1.6);

      mastBack(5.2, 1.55);

      var focus = null;
      m.ps.slice().sort(function (a, b) { return (a.b ? 1 : 0) - (b.b ? 1 : 0); }).forEach(function (p) {
        var wy = p.b ? 0.52 : -0.45, wx = p.wx;
        if (wx < 0.2 || wx > 10.4) return;
        var pt = iso(wx, wy, 0), sw = Math.sin(p.ph) * 6;
        /* cast ground shadow */
        g.fillStyle = P.shadow; g.beginPath(); g.ellipse(pt[0], pt[1] + 2, 15, 5, 0, 0, 6.3); g.fill();
        /* back arm + dark denim legs + boots */
        g.strokeStyle = '#C2410C'; g.lineWidth = 5;
        ln(pt[0] + 6, pt[1] - 42, pt[0] + 7 - sw * .7, pt[1] - 24);
        g.strokeStyle = '#1E3A5F'; g.lineWidth = 6.5;
        ln(pt[0] - 4.5, pt[1] - 22, pt[0] - 4.5 + sw, pt[1] - 2);
        ln(pt[0] + 4.5, pt[1] - 22, pt[0] + 4.5 - sw, pt[1] - 2);
        g.strokeStyle = '#0F172A'; g.lineWidth = 5;
        ln(pt[0] - 4.5 + sw, pt[1] - 1, pt[0] - 1 + sw, pt[1] - 1);
        ln(pt[0] + 4.5 - sw, pt[1] - 1, pt[0] + 8 - sw, pt[1] - 1);

        /* high-visibility orange safety vest torso + silver reflective strips */
        g.fillStyle = '#F97316';
        g.beginPath(); g.roundRect(pt[0] - 10, pt[1] - 47, 20, 27, 4); g.fill();
        g.fillStyle = '#F8FAFC';
        g.fillRect(pt[0] - 10, pt[1] - 37, 20, 3);
        g.fillRect(pt[0] - 10, pt[1] - 28, 20, 3);
        /* front swinging arm */
        g.strokeStyle = '#FB923C'; g.lineWidth = 5;
        ln(pt[0] - 7, pt[1] - 42, pt[0] - 8 + sw * .7, pt[1] - 24);

        /* head + realistic yellow hard hat */
        g.fillStyle = '#E2B088'; g.beginPath(); g.arc(pt[0], pt[1] - 55, 7.5, 0, 6.3); g.fill();
        if (p.h) {
          g.fillStyle = '#FACC15'; g.beginPath(); g.arc(pt[0], pt[1] - 57, 8.8, Math.PI, 0); g.fill();
          g.fillRect(pt[0] - 10, pt[1] - 58, 20, 3);
        } else {
          g.fillStyle = '#1E293B'; g.beginPath(); g.arc(pt[0], pt[1] - 57, 7.7, Math.PI * 1.05, Math.PI * 1.95); g.fill();
        }

        if (wx > 4.2 && wx < 6.4) focus = p;
        if (wx > 4.0 && wx < 7.5) {
          var bad = !p.h || p.z, col = bad ? P.bad : P.ok;
          wireBox3D(wx - .36, wy - .36, 0, wx + .36, wy + .36, 2.45, col, 1.7);
          var tp = iso(wx - .35, wy - .35, 2.55);
          tagUp(tp[0] - 20, tp[1], !p.h ? 'NO HELMET' : (p.z ? 'ZONE BREACH' : 'PPE OK'), col, P.onTag);
        }
      });

      camHead(5.2, 1.55, 4.3, 6.1, 1.15, gl > 0 ? P.bad : P.sky, gl, .02);

      hmiMonitor('WORKERS', pad(m.seen, 4), '#F8FAFC', 'ALERTS', pad(m.viol, 4), m.viol ? P.bad : P.ok);
      if (focus) {
        var colF = (!focus.h || focus.z) ? P.bad : P.ok;
        g.fillStyle = '#F97316'; g.fillRect(63, 345, 32, 30);
        g.fillStyle = '#F8FAFC'; g.fillRect(63, 355, 32, 4);
        g.fillStyle = '#E2B088'; g.beginPath(); g.arc(79, 333, 11, 0, 6.3); g.fill();
        if (focus.h) { g.fillStyle = '#FACC15'; g.beginPath(); g.arc(79, 331, 12.5, Math.PI, 0); g.fill(); g.fillRect(65, 330, 28, 4); }
        else { g.fillStyle = '#1E293B'; g.beginPath(); g.arc(79, 331, 11.2, Math.PI, 0); g.fill(); }
        g.strokeStyle = colF; g.lineWidth = 2; brk(47, 312, 64, 65, 9);
        g.font = MONO; g.fillStyle = colF;
        g.fillText(!focus.h ? 'NO HELMET' : (focus.z ? 'ZONE BREACH' : 'PPE OK'), 44, 394);
      } else {
        g.font = MONO; g.fillStyle = '#64748B'; g.fillText('MONITORING', 44, 360);
      }
      if (m.alert > 0) tag(W - 140, 44, '! ALERT SENT', P.bad, P.onTag);
      headerCap('CAM-02  ·  PPE & ZONE SAFETY');
    }
  };

  /* 3. Live Fruit Counting: glossy 3D shaded red/crimson apples on food-grade belt */
  function drawApple(cx, cy, r, counted, tint) {
    g.fillStyle = P.shadow; g.beginPath(); g.ellipse(cx + 1, cy + r * .88, r * 1.05, r * .4, 0, 0, 6.3); g.fill();
    var ag = g.createRadialGradient(cx - r * .35, cy - r * .35, r * .15, cx, cy, r * 1.1);
    if (tint === 1) { ag.addColorStop(0, '#FCA5A5'); ag.addColorStop(.45, '#DC2626'); ag.addColorStop(1, '#7F1D1D'); }
    else if (tint === 2) { ag.addColorStop(0, '#FDE68A'); ag.addColorStop(.45, '#EF4444'); ag.addColorStop(1, '#991B1B'); }
    else { ag.addColorStop(0, '#BEF264'); ag.addColorStop(.5, '#65A30D'); ag.addColorStop(1, '#365314'); }
    g.fillStyle = ag;
    g.beginPath(); g.arc(cx, cy, r, 0, 6.3); g.fill();
    /* glossy highlight + woody stem + small green leaf */
    g.fillStyle = 'rgba(255,255,255,.45)';
    g.beginPath(); g.ellipse(cx - r * .34, cy - r * .34, r * .28, r * .16, -.6, 0, 6.3); g.fill();
    g.strokeStyle = '#78350F'; g.lineWidth = 2;
    ln(cx, cy - r * .75, cx + 2, cy - r * 1.25);
    g.fillStyle = '#4ADE80';
    g.beginPath(); g.ellipse(cx + 5, cy - r * 1.1, r * .32, r * .16, -.35, 0, 6.3); g.fill();
  }

  var count = {
    ap: [], sp: 0, n: 0, total: 0, flash: 0,
    step: function (dt) {
      var m = this; m.sp += dt;
      if (m.sp > 0.54) {
        m.sp = 0;
        var lane = m.n++ % 2;
        m.ap.push({ x: -0.3, y: lane ? -0.46 : 0.46, tint: (m.n % 5 === 0) ? 0 : (m.n % 2 ? 1 : 2), counted: false });
      }
      m.flash = Math.max(0, m.flash - dt * 2.4);
      m.ap.forEach(function (a) {
        a.x += dt * 1.25;
        if (!a.counted && a.x > 5.15) { a.counted = true; m.total++; m.flash = 1; }
      });
      m.ap = m.ap.filter(function (a) { return a.x < 10.8; });
    },
    draw: function (t) {
      var m = this; pal();
      studioFloor();
      mastBack(5.15, 1.6);
      conveyorBack(0.2, 10.6, 1.2, t, 1.25);

      /* optical count laser across conveyor */
      var cL = iso(5.15, -1.16, 1.05), cR = iso(5.15, 1.16, 1.05);
      g.strokeStyle = m.flash > 0 ? P.ok : P.sky; g.lineWidth = 2.2;
      ln(cL[0], cL[1], cR[0], cR[1]);

      var inView = 0;
      m.ap.slice().sort(function (a, b) { return a.x - b.x; }).forEach(function (a) {
        if (a.x < 0.25 || a.x > 10.5) return;
        var p = iso(a.x, a.y, 1.26);
        drawApple(p[0], p[1], 10.5, a.counted, a.tint);
        if (a.x > 4.2 && a.x < 6.1) {
          inView++;
          var col = a.counted ? P.ok : P.sky;
          wireBox3D(a.x - .28, a.y - .28, 1.04, a.x + .28, a.y + .28, 1.66, col, 1.5);
        }
      });

      conveyorFront(0.2, 10.6, 1.2);
      camHead(5.15, 1.6, 4.35, 5.95, 1.12, m.flash > 0 ? P.ok : P.sky, m.flash, 1.04);

      hmiMonitor('COUNTED', pad(m.total, 4), P.ok, 'IN ZONE', pad(inView, 2), P.sky);
      drawApple(56, 344, 11, true, 1);
      drawApple(82, 330, 10, true, 2);
      drawApple(104, 348, 11, false, 0);
      g.font = MONO; g.fillStyle = P.ok; g.fillText('LIVE STREAM', 40, 394);
      headerCap('CAM-03  ·  FRUIT LINE COUNT');
    }
  };

  function freshCount() { return { ap: [], sp: 0, n: 0, total: 0, flash: 0, step: count.step, draw: count.draw }; }
  var S = { inspect: inspect, safety: safety, count: count };

  cvs.forEach(function (c) {
    var sc = c.closest('.feed') && c.dataset.k === 'count' ? freshCount() : S[c.dataset.k];
    if (!sc) return;
    c.sc = sc; c.g = c.getContext('2d'); c.g.scale(2, 2);
    c.yaw = 0; c.pitch = 0; c.ty = 0; c.tp = 0; c.hv = false;
    c.addEventListener('pointermove', function (e) {
      var r = c.getBoundingClientRect();
      if (!r.width || !r.height) return;
      var nx = ((e.clientX - r.left) / r.width) * 2 - 1;
      var ny = ((e.clientY - r.top) / r.height) * 2 - 1;
      c.ty = nx * 0.34;
      c.tp = ny * 0.16;
      c.hv = true;
      if (rm) {
        g = c.g; setFs(c); pal(); YAW = c.ty; PITCH = c.tp; HOVER = true;
        c.sc.draw(performance.now());
      }
    });
    c.addEventListener('pointerleave', function () {
      c.ty = 0; c.tp = 0; c.hv = false;
      if (rm) {
        g = c.g; setFs(c); pal(); YAW = 0; PITCH = 0; HOVER = false;
        c.sc.draw(performance.now());
      }
    });
    g = c.g; pal(); YAW = 0; PITCH = 0; HOVER = false;
    for (var i = 0; i < 180; i++) sc.step(.03);
    sc.draw(0);
    c.vis = false;
    new IntersectionObserver(function (es) {
      c.vis = es[0].isIntersecting;
      if (c.vis) { g = c.g; setFs(c); pal(); YAW = c.yaw; PITCH = c.pitch; HOVER = c.hv; c.sc.draw(performance.now()); }
    }, { threshold: 0 }).observe(c);
  });

  if (!rm) {
    var last = 0;
    requestAnimationFrame(function f(ts) {
      var dt = Math.min(.05, (ts - last) / 1000 || 0);
      last = ts;
      cvs.forEach(function (c) {
        var panel = c.closest('.panel');
        if (c.sc && c.vis && (!panel || panel.classList.contains('show'))) {
          c.yaw += (c.ty - c.yaw) * .12;
          c.pitch += (c.tp - c.pitch) * .12;
          YAW = c.yaw; PITCH = c.pitch; HOVER = c.hv;
          g = c.g; setFs(c); pal();
          c.sc.step(dt * (c.hv ? 1.25 : 1)); c.sc.draw(ts);
        }
      });
      requestAnimationFrame(f);
    });
  }

  new MutationObserver(function () {
    pal();
    cvs.forEach(function (c) {
      if (c.sc && c.vis) { g = c.g; setFs(c); YAW = c.yaw; PITCH = c.pitch; HOVER = c.hv; c.sc.draw(performance.now()); }
    });
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
})();
