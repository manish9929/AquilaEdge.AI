/* 3D isometric blueprint-sketch scenes for AVLOKTRA hero and solution tabs */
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
      bg: '#F4F7FB',
      grid1: 'rgba(2,132,199,.07)',
      grid2: 'rgba(2,132,199,.16)',
      ink: '#0F172A',
      muted: '#475569',
      edge: '#1E293B',
      edgeSoft: 'rgba(30,41,59,.35)',
      top: '#E2E8F0',
      left: '#CBD5E1',
      right: '#94A3B8',
      beltTop: '#E8EEF5',
      beltLeft: '#CBD5E1',
      beltRight: '#94A3B8',
      gantry: '#64748B',
      gantryTop: '#CBD5E1',
      cam: '#0F172A',
      sky: '#0284C7',
      skySoft: 'rgba(2,132,199,.14)',
      ok: '#059669',
      okSoft: 'rgba(5,150,105,.16)',
      bad: '#E11D48',
      badSoft: 'rgba(225,29,72,.16)',
      monBg: '#FFFFFF',
      monIn: '#F8FAFC',
      monEdge: '#CBD5E1',
      shadow: 'rgba(15,23,42,.15)',
      onTag: '#FFFFFF'
    } : {
      bg: '#080E1A',
      grid1: 'rgba(56,189,248,.055)',
      grid2: 'rgba(56,189,248,.13)',
      ink: '#F8FAFC',
      muted: '#94A3B8',
      edge: '#7DD3FC',
      edgeSoft: 'rgba(125,211,252,.28)',
      top: '#1E2E4A',
      left: '#152238',
      right: '#0F192B',
      beltTop: '#162238',
      beltLeft: '#101A2C',
      beltRight: '#0B1322',
      gantry: '#1E293B',
      gantryTop: '#334155',
      cam: '#F8FAFC',
      sky: '#38BDF8',
      skySoft: 'rgba(56,189,248,.14)',
      ok: '#34D399',
      okSoft: 'rgba(52,211,153,.16)',
      bad: '#FB7185',
      badSoft: 'rgba(251,113,133,.16)',
      monBg: '#0D1526',
      monIn: '#09101E',
      monEdge: '#273859',
      shadow: 'rgba(2,6,23,.55)',
      onTag: '#061220'
    };
  }

  /* 3D isometric projection with smooth pointer-driven 3D orbit around belt center */
  function iso(x, y, z) {
    var dx = x - 5.4, dy = y, ca = Math.cos(YAW), sa = Math.sin(YAW);
    var rx = dx * ca - dy * sa, ry = dx * sa + dy * ca;
    var gx = 5.4 + rx, gy = ry;
    var kx = 16 + PITCH * 22, kz = 26 - PITCH * 18;
    return [246 + (gx - gy) * 28, 92 + (gx + gy) * kx - (z || 0) * kz];
  }

  function ln(a, b, c, d) { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); }
  function poly(pts, fill, stroke, lw) {
    g.beginPath();
    g.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
    g.closePath();
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 1.2; g.stroke(); }
  }

  /* 3D extruded isometric box from (x0,y0,z0) to (x1,y1,z1) with crisp sketch edges */
  function box3D(x0, y0, z0, x1, y1, z1, topC, leftC, rightC, strokeC, lw) {
    var t0 = iso(x0, y0, z1), t1 = iso(x1, y0, z1), t2 = iso(x1, y1, z1), t3 = iso(x0, y1, z1);
    var b1 = iso(x1, y0, z0), b2 = iso(x1, y1, z0), b3 = iso(x0, y1, z0);
    var sc = strokeC || P.edgeSoft, w = lw || 1.1;
    poly([t3, t2, b2, b3], leftC, sc, w);
    poly([t1, t2, b2, b1], rightC, sc, w);
    poly([t0, t1, t2, t3], topC, strokeC || P.edge, w);
  }

  /* 3D wireframe bounding box in world coordinates */
  function wireBox3D(x0, y0, z0, x1, y1, z1, col, lw) {
    var a0 = iso(x0, y0, z0), a1 = iso(x1, y0, z0), a2 = iso(x1, y1, z0), a3 = iso(x0, y1, z0);
    var b0 = iso(x0, y0, z1), b1 = iso(x1, y0, z1), b2 = iso(x1, y1, z1), b3 = iso(x0, y1, z1);
    g.strokeStyle = col; g.lineWidth = lw || 1.6;
    g.setLineDash([4, 3]);
    ln(a0[0], a0[1], a1[0], a1[1]); ln(a0[0], a0[1], a3[0], a3[1]); ln(a0[0], a0[1], b0[0], b0[1]);
    g.setLineDash([]);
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

  function tagUp(x, top, txt, bg, fg) {
    return tag(x, top - Math.round(19 * FS) - 6, txt, bg, fg);
  }

  function pad(n, l) { var s = '' + n; while (s.length < l) s = '0' + s; return s; }

  /* 3D isometric drafting floor grid */
  function sketchFloor() {
    g.lineCap = 'butt'; g.lineJoin = 'round'; g.setLineDash([]); g.globalAlpha = 1;
    g.fillStyle = P.bg; g.fillRect(0, 0, W, H);
    g.lineWidth = 1;
    for (var i = -3; i <= 15; i++) {
      g.strokeStyle = (i % 2 === 0) ? P.grid2 : P.grid1;
      var a = iso(i, -4, 0), b = iso(i, 8, 0);
      ln(a[0], a[1], b[0], b[1]);
      var c = iso(-3, i - 3, 0), d = iso(14, i - 3, 0);
      ln(c[0], c[1], d[0], d[1]);
    }
  }

  function headerCap(txt) {
    g.fillStyle = P.bg; g.fillRect(0, 0, W, 32);
    g.strokeStyle = P.edgeSoft; g.lineWidth = 1;
    ln(18, 32.5, W - 18, 32.5);
    g.fillStyle = P.sky; g.beginPath(); g.arc(24, 17, 3.2, 0, 6.3); g.fill();
    g.font = MONO; g.fillStyle = P.ink; g.fillText(txt, 35, 21);
  }

  /* 3D sketched gantry + camera + FOV pyramid */
  function gantry3D(cx, halfSpan, zoneX0, zoneX1, zoneY, col, flash) {
    box3D(cx - .18, -halfSpan - .22, 0, cx + .18, -halfSpan, 3.4, P.gantryTop, P.gantry, P.right, P.edgeSoft, 1);
    box3D(cx - .18, halfSpan, 0, cx + .18, halfSpan + .22, 3.4, P.gantryTop, P.gantry, P.right, P.edgeSoft, 1);
    box3D(cx - .2, -halfSpan - .25, 3.4, cx + .2, halfSpan + .25, 3.75, P.gantryTop, P.gantry, P.right, P.edge, 1.1);
    /* camera body */
    box3D(cx - .35, -.35, 2.95, cx + .35, .35, 3.4, P.cam, P.left, P.right, P.edge, 1.2);
    var lens = iso(cx, 0, 2.88);
    g.fillStyle = col; g.beginPath(); g.arc(lens[0], lens[1], 4, 0, 6.3); g.fill();

    /* 3D FOV pyramid wireframe onto zone */
    var z0 = iso(zoneX0, -zoneY, .26), z1 = iso(zoneX1, -zoneY, .26);
    var z2 = iso(zoneX1, zoneY, .26), z3 = iso(zoneX0, zoneY, .26);
    poly([z0, z1, z2, z3], flash > 0 ? (col === P.bad ? P.badSoft : P.okSoft) : P.skySoft, col, 1.3);
    g.strokeStyle = col; g.lineWidth = 1; g.setLineDash([4, 4]);
    [z0, z1, z2, z3].forEach(function (pt) { ln(lens[0], lens[1], pt[0], pt[1]); });
    g.setLineDash([]);
  }

  /* 3D sketched conveyor belt with rollers & side rails */
  function conveyor3D(x0, x1, halfW, t, speed) {
    var edgeC = HOVER ? P.sky : P.edge;
    box3D(x0, -halfW, 0, x1, halfW, .24, P.beltTop, P.beltLeft, P.beltRight, edgeC, HOVER ? 1.5 : 1.2);
    /* side guide rails */
    box3D(x0, -halfW - .1, .24, x1, -halfW, .38, P.gantryTop, P.gantry, P.right, P.edgeSoft, .9);
    box3D(x0, halfW, .24, x1, halfW + .1, .38, P.gantryTop, P.gantry, P.right, P.edgeSoft, .9);
    /* moving tread ribs */
    g.strokeStyle = HOVER ? P.sky : P.edgeSoft; g.lineWidth = 1;
    var span = x1 - x0 - .4;
    for (var s = 0; s < 16; s++) {
      var u = (s * (span / 16) + (t / 1000) * speed) % span;
      var e = iso(x0 + .2 + u, -halfW + .05, .25), f = iso(x0 + .2 + u, halfW - .05, .25);
      ln(e[0], e[1], f[0], f[1]);
    }
  }

  /* 3D sketched monitor panel (clean solid CAD card, no bright jarring paper) */
  function monitor3D(lbl1, val1, col1, lbl2, val2, col2) {
    var x = 20, y = 296, w = 258, h = 120;
    g.fillStyle = P.shadow; g.fillRect(x + 6, y + 6, w, h);
    g.fillStyle = P.monBg; g.fillRect(x, y, w, h);
    g.strokeStyle = P.monEdge; g.lineWidth = 1.4; g.strokeRect(x + .5, y + .5, w - 1, h - 1);
    g.fillStyle = P.monIn; g.fillRect(x + 10, y + 10, 120, h - 20);
    g.strokeStyle = P.edgeSoft; g.lineWidth = 1; g.strokeRect(x + 10.5, y + 10.5, 119, h - 21);

    g.font = MONO; g.fillStyle = P.muted; g.fillText(lbl1, 146, y + 30);
    g.font = BIG; g.fillStyle = col1; g.fillText(val1, 146, y + 52);
    g.font = MONO; g.fillStyle = P.muted; g.fillText(lbl2, 146, y + 78);
    g.font = BIG; g.fillStyle = col2; g.fillText(val2, 146, y + 100);
  }

  /* 1. Quality Inspection (3D blocks + defect crack + reject chute) */
  var inspect = {
    parts: [], sp: 1, ok: 0, bad: 0, pid: 409, flash: 0, mood: '#38BDF8',
    step: function (dt) {
      var m = this; m.sp += dt;
      if (m.sp > 1.55) {
        m.sp = 0;
        m.parts.push({ x: -0.3, bad: Math.random() < .3, done: false, ft: 0, id: ++m.pid });
      }
      m.flash = Math.max(0, m.flash - dt * 1.8);
      m.parts.forEach(function (p) {
        p.x += dt * 1.45;
        if (!p.done && p.x > 5.0) {
          p.done = true; m.flash = 1;
          m.mood = p.bad ? 'bad' : 'ok';
          if (p.bad) m.bad++; else m.ok++;
        }
        if (p.bad && p.done && p.x > 6.6) p.ft += dt;
      });
      m.parts = m.parts.filter(function (p) { return p.x < 11.2 && p.ft < 1.1; });
    },
    draw: function (t) {
      var m = this; pal();
      sketchFloor();
      conveyor3D(0.2, 10.6, 1.15, t, 1.45);
      /* 3D reject side chute */
      box3D(6.4, 1.15, 0.05, 8.2, 2.75, 0.22, P.beltTop, P.beltLeft, P.beltRight, P.bad, 1);

      var mCol = m.flash > 0 ? (m.mood === 'bad' ? P.bad : P.ok) : P.sky;
      gantry3D(5.0, 1.55, 4.1, 5.9, 1.05, mCol, m.flash);

      var focus = null, best = 1e9;
      m.parts.slice().sort(function (a, b) { return a.x - b.x; }).forEach(function (p) {
        var wy = p.ft > 0 ? Math.min(1.85, p.ft * 2.3) : 0;
        var wx = p.x, z0 = 0.26;
        if (wx < 0.25 || wx > 10.4) return;

        box3D(wx - .38, wy - .38, z0, wx + .38, wy + .38, z0 + .68,
          p.bad ? P.left : P.top, P.left, P.right,
          p.done ? (p.bad ? P.bad : P.ok) : P.edge, 1.2);

        if (p.bad) {
          var c0 = iso(wx - .16, wy - .14, z0 + .69), c1 = iso(wx + .12, wy + .06, z0 + .69), c2 = iso(wx - .05, wy + .22, z0 + .69);
          g.strokeStyle = P.bad; g.lineWidth = 2;
          g.beginPath(); g.moveTo(c0[0], c0[1]); g.lineTo(c1[0], c1[1]); g.lineTo(c2[0], c2[1]); g.stroke();
        }
        if (!p.ft && Math.abs(wx - 5.0) < 2.2) {
          var d = Math.abs(wx - 5.0);
          if (d < best) { best = d; focus = p; }
        }
        if (wx > 3.6 && wx < 6.5 && !p.ft) {
          var col = !p.done ? P.sky : (p.bad ? P.bad : P.ok);
          wireBox3D(wx - .46, wy - .46, z0 - .02, wx + .46, wy + .46, z0 + .78, col, 1.6);
          var tp = iso(wx - .4, wy - .4, z0 + .9);
          tagUp(tp[0] - 20, tp[1], !p.done ? 'SCANNING' : (p.bad ? 'DEFECT' : 'OK'), col, P.onTag);
        }
      });

      monitor3D('PASSED', pad(m.ok, 4), P.ok, 'REJECTED', pad(m.bad, 4), P.bad);
      if (focus) {
        var colF = !focus.done ? P.sky : (focus.bad ? P.bad : P.ok);
        /* 3D mini sketch preview inside monitor */
        g.strokeStyle = P.edge; g.lineWidth = 1.4;
        g.strokeRect(56, 326, 48, 38);
        g.beginPath(); g.moveTo(56, 326); g.lineTo(68, 316); g.lineTo(116, 316); g.lineTo(104, 326);
        g.moveTo(116, 316); g.lineTo(116, 354); g.lineTo(104, 364); g.stroke();
        if (focus.bad) {
          g.strokeStyle = P.bad; g.lineWidth = 2;
          g.beginPath(); g.moveTo(72, 334); g.lineTo(86, 344); g.lineTo(76, 356); g.stroke();
        }
        g.strokeStyle = colF; g.lineWidth = 2; brk(44, 312, 80, 62, 10);
        g.font = MONO; g.fillStyle = colF;
        g.fillText(!focus.done ? 'SCANNING' : (focus.bad ? 'DEFECT' : 'OK'), 44, 394);
      } else {
        g.font = MONO; g.fillStyle = P.muted; g.fillText('WAITING', 56, 360);
      }
      headerCap('CAM-01  ·  3D QUALITY INSPECTION');
    }
  };

  /* 2. Worker Safety (3D walkway, PPE hard-hat check, restricted zone) */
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
        p.ph += dt * (p.b ? 5 : 6);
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
      sketchFloor();

      /* 3D walkway slab */
      box3D(0.2, -1.35, -0.06, 10.6, 1.35, 0, P.beltTop, P.beltLeft, P.beltRight, P.edgeSoft, 1);

      /* restricted danger zone */
      var z0 = iso(6.6, -1.1, .02), z1 = iso(9.0, -1.1, .02), z2 = iso(9.0, 1.1, .02), z3 = iso(6.6, 1.1, .02);
      poly([z0, z1, z2, z3], P.badSoft, P.bad, 1.4);

      gantry3D(5.2, 1.55, 4.3, 6.1, 1.15, gl > 0 ? P.bad : P.sky, gl);

      var focus = null;
      m.ps.slice().sort(function (a, b) { return (a.b ? 1 : 0) - (b.b ? 1 : 0); }).forEach(function (p) {
        var wy = p.b ? 0.55 : -0.45, wx = p.wx;
        if (wx < 0.2 || wx > 10.4) return;
        var pt = iso(wx, wy, 0), sw = Math.sin(p.ph) * 4.5;
        g.fillStyle = P.shadow; g.beginPath(); g.ellipse(pt[0], pt[1] + 2, 14, 4.5, 0, 0, 6.3); g.fill();
        /* legs */
        g.strokeStyle = P.edge; g.lineWidth = 3.5;
        ln(pt[0] - 4, pt[1] - 18, pt[0] - 4 + sw, pt[1]);
        ln(pt[0] + 4, pt[1] - 18, pt[0] + 4 - sw, pt[1]);
        /* 3D torso */
        box3D(wx - .22, wy - .22, 0.72, wx + .22, wy + .22, 1.72, P.top, P.left, P.right, P.edge, 1.1);
        /* reflective safety stripe */
        g.strokeStyle = p.h ? P.ok : P.bad; g.lineWidth = 2;
        var stL = iso(wx - .22, wy + .23, 1.25), stR = iso(wx + .22, wy + .23, 1.25);
        ln(stL[0], stL[1], stR[0], stR[1]);
        /* head + 3D helmet */
        var hd = iso(wx, wy, 2.02);
        g.fillStyle = P.top; g.strokeStyle = P.edge; g.lineWidth = 1.2;
        g.beginPath(); g.arc(hd[0], hd[1], 7, 0, 6.3); g.fill(); g.stroke();
        if (p.h) {
          g.fillStyle = P.ok; g.beginPath(); g.arc(hd[0], hd[1] - 2, 8.2, Math.PI, 0); g.fill();
        }
        if (wx > 4.2 && wx < 6.4) focus = p;
        if (wx > 4.0 && wx < 7.5) {
          var bad = !p.h || p.z, col = bad ? P.bad : P.ok;
          wireBox3D(wx - .35, wy - .35, 0, wx + .35, wy + .35, 2.38, col, 1.6);
          var tp = iso(wx - .35, wy - .35, 2.48);
          tagUp(tp[0] - 20, tp[1], !p.h ? 'NO HELMET' : (p.z ? 'ZONE BREACH' : 'PPE OK'), col, P.onTag);
        }
      });

      monitor3D('WORKERS', pad(m.seen, 4), P.ink, 'ALERTS', pad(m.viol, 4), m.viol ? P.bad : P.ok);
      if (focus) {
        var colF = (!focus.h || focus.z) ? P.bad : P.ok;
        g.strokeStyle = P.edge; g.lineWidth = 1.4;
        g.strokeRect(64, 344, 32, 30);
        g.beginPath(); g.arc(80, 331, 10, 0, 6.3); g.stroke();
        if (focus.h) { g.fillStyle = P.ok; g.beginPath(); g.arc(80, 329, 11, Math.PI, 0); g.fill(); }
        g.strokeStyle = colF; g.lineWidth = 2; brk(48, 314, 64, 64, 9);
        g.font = MONO; g.fillStyle = colF;
        g.fillText(!focus.h ? 'NO HELMET' : (focus.z ? 'ZONE BREACH' : 'PPE OK'), 44, 394);
      } else {
        g.font = MONO; g.fillStyle = P.muted; g.fillText('MONITORING', 44, 360);
      }
      if (m.alert > 0) tag(W - 140, 44, '! ALERT SENT', P.bad, P.onTag);
      headerCap('CAM-02  ·  3D SAFETY & PPE');
    }
  };

  /* 3. Live Counting (3D conveyor + laser count plane + 3D brackets) */
  var count = {
    ap: [], sp: 0, n: 0, total: 0, flash: 0,
    step: function (dt) {
      var m = this; m.sp += dt;
      if (m.sp > 0.56) {
        m.sp = 0;
        var lane = m.n++ % 2;
        m.ap.push({ x: -0.3, y: lane ? -0.45 : 0.45, counted: false });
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
      sketchFloor();
      conveyor3D(0.2, 10.6, 1.2, t, 1.25);
      gantry3D(5.15, 1.6, 4.35, 5.95, 1.12, m.flash > 0 ? P.ok : P.sky, m.flash);

      /* laser count plane line across conveyor */
      var cL = iso(5.15, -1.18, .26), cR = iso(5.15, 1.18, .26);
      g.strokeStyle = m.flash > 0 ? P.ok : P.sky; g.lineWidth = 2;
      ln(cL[0], cL[1], cR[0], cR[1]);

      var inView = 0;
      m.ap.slice().sort(function (a, b) { return a.x - b.x; }).forEach(function (a) {
        if (a.x < 0.25 || a.x > 10.5) return;
        var p = iso(a.x, a.y, 0.34);
        g.fillStyle = P.shadow; g.beginPath(); g.ellipse(p[0], p[1] + 9, 11, 4, 0, 0, 6.3); g.fill();
        /* 3D sketched fruit */
        g.fillStyle = a.counted ? P.okSoft : P.top;
        g.strokeStyle = a.counted ? P.ok : P.edge;
        g.lineWidth = 1.4;
        g.beginPath(); g.arc(p[0], p[1], 10, 0, 6.3); g.fill(); g.stroke();
        /* wireframe highlight arc */
        g.strokeStyle = P.ink; g.lineWidth = 1;
        g.beginPath(); g.arc(p[0] - 2, p[1] - 2, 5, Math.PI * 1.1, Math.PI * 1.6); g.stroke();
        ln(p[0], p[1] - 10, p[0] + 1, p[1] - 14);

        if (a.x > 4.2 && a.x < 6.1) {
          inView++;
          var col = a.counted ? P.ok : P.sky;
          wireBox3D(a.x - .28, a.y - .28, .26, a.x + .28, a.y + .28, .92, col, 1.4);
        }
      });

      monitor3D('COUNTED', pad(m.total, 4), P.ok, 'IN ZONE', pad(inView, 2), P.sky);
      [[54, 344, true], [80, 330, true], [104, 350, false]].forEach(function (q) {
        g.strokeStyle = q[2] ? P.ok : P.sky; g.lineWidth = 1.5;
        g.beginPath(); g.arc(q[0], q[1], 9, 0, 6.3); g.stroke();
      });
      g.font = MONO; g.fillStyle = P.ok; g.fillText('LIVE STREAM', 40, 394);
      headerCap('CAM-03  ·  3D LINE COUNTING');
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
