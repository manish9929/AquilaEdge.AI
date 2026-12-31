/* Realistic 3D-shaded industrial vision scenes with full user drag/pinch/zoom controls */
(function () {
  var cvs = document.querySelectorAll('.scene canvas,.feed canvas[data-k]');
  if (!cvs.length) return;

  var W = 640, H = 480, g, FS = 1, MONO, BIG, YAW = 0, PITCH = 0, ZOOM = 1, PANX = 0, PANY = 0, HOVER = false;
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
      bg: '#EAE7DF', bg2: '#F4F1EA', floorLine: 'rgba(11,11,13,.06)',
      ink: '#0B0B0D', muted: '#52525B',
      railTop: '#CBD5E1', railSide: '#94A3B8', railDark: '#64748B',
      walkway: '#D5D2CA', walkwaySide: '#A19E95',
      sky: '#0284C7', ok: '#10B981', bad: '#F43F5E',
      monBg: '#090E17', monIn: '#111827', monEdge: '#1E293B',
      shadow: 'rgba(11,11,13,.22)', onTag: '#FFFFFF'
    } : {
      bg: '#0C0C0E', bg2: '#151518', floorLine: 'rgba(255,255,255,.045)',
      ink: '#FAFAFA', muted: '#A1A1AA',
      railTop: '#94A3B8', railSide: '#64748B', railDark: '#475569',
      walkway: '#1C1C21', walkwaySide: '#111114',
      sky: '#38BDF8', ok: '#34D399', bad: '#FB7185',
      monBg: '#090E17', monIn: '#111827', monEdge: '#1E293B',
      shadow: 'rgba(0,0,0,.58)', onTag: '#09090B'
    };
  }

  /* Full 3D isometric projection centered in viewport so tall mast & raised conveyor stay inside frame */
  function iso(x, y, z) {
    var dx = x - 5.4, dy = y, ca = Math.cos(YAW), sa = Math.sin(YAW);
    var rx = dx * ca - dy * sa, ry = dx * sa + dy * ca;
    var gx = 5.4 + rx, gy = ry;
    var kx = Math.max(7.5, Math.min(25, 13.5 + PITCH * 18));
    var kz = Math.max(11, Math.min(25, 18.8 - PITCH * 10));
    var sx = 318 + ((gx - 5.4) - gy) * 23;
    var sy = 252 + ((gx - 5.4) + gy) * kx - (z || 0) * kz;
    var cx = 318, cy = 220;
    return [cx + (sx - cx) * ZOOM + PANX, cy + (sy - cy) * ZOOM + PANY];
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

  /* Depth-aware 3D box (exact view-normal culling & shading across full orbit) */
  function box3D(x0, y0, z0, x1, y1, z1, topC, leftC, rightC, strokeC, lw) {
    var t0 = iso(x0, y0, z1), t1 = iso(x1, y0, z1), t2 = iso(x1, y1, z1), t3 = iso(x0, y1, z1);
    var b0 = iso(x0, y0, z0), b1 = iso(x1, y0, z0), b2 = iso(x1, y1, z0), b3 = iso(x0, y1, z0);
    var fx = Math.cos(YAW) + Math.sin(YAW), fy = Math.cos(YAW) - Math.sin(YAW);
    var xPts = fx >= 0 ? [t1, t2, b2, b1] : [t0, t3, b3, b0];
    var yPts = fy >= 0 ? [t3, t2, b2, b3] : [t0, t1, b1, b0];
    var xCol = (fx >= 0 ? 1 : -1) * fy < 0 ? leftC : rightC;
    var yCol = -(fy >= 0 ? 1 : -1) * fx < 0 ? leftC : rightC;
    poly(xPts, xCol, strokeC, lw);
    poly(yPts, yCol, strokeC, lw);
    poly([t0, t1, t2, t3], topC, strokeC, lw);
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

  function studioFloor() {
    g.lineCap = 'round'; g.lineJoin = 'round'; g.setLineDash([]); g.globalAlpha = 1;
    g.clearRect(0, 0, W, H);
  }

  function headerCap(txt) {
    g.fillStyle = P.ok; g.beginPath(); g.arc(20, 22, 3.6, 0, 6.3); g.fill();
    g.font = MONO; g.fillStyle = P.ink; g.fillText(txt, 32, 26);
  }

  /* Blender-style interactive 3D Axis Orientation Gizmo (X=Red, Y=Green, Z=Blue) */
  function axisGizmo(c) {
    var gx = W - 46, gy = 92, r = 22;
    var ca = Math.cos(YAW), sa = Math.sin(YAW);
    var kx = Math.max(8, Math.min(28, 16 + PITCH * 22)), kz = Math.max(14, Math.min(36, 26 - PITCH * 18));
    var vec = function (vx, vy, vz) {
      var rx = vx * ca - vy * sa, ry = vx * sa + vy * ca;
      var sx = (rx - ry) * 28, sy = (rx + ry) * kx - vz * kz;
      var dp = (rx + ry) * 0.7 + vz * Math.max(0.1, PITCH + 0.35);
      var len = Math.hypot(sx, sy) || 1;
      var cap = Math.min(1, len / 34);
      return { x: gx + (sx / len) * r * cap, y: gy + (sy / len) * r * cap, d: dp };
    };
    var axes = [
      { l: 'X', col: '#EF4444', p: vec(1, 0, 0), v: [-1.12, -0.05] },
      { l: 'Y', col: '#22C55E', p: vec(0, 1, 0), v: [0, -0.22] },
      { l: 'Z', col: '#3B82F6', p: vec(0, 0, 1), v: [0, 0.65] }
    ].sort(function (a, b) { return a.p.d - b.p.d; });

    g.save();
    g.fillStyle = isLight() ? 'rgba(15,23,42,.12)' : 'rgba(15,23,42,.56)';
    g.beginPath(); g.arc(gx, gy, 30, 0, 6.3); g.fill();
    g.strokeStyle = 'rgba(148,163,184,.22)'; g.lineWidth = 1; g.stroke();
    axes.forEach(function (a) {
      g.strokeStyle = a.col; g.lineWidth = 2; ln(gx, gy, a.p.x, a.p.y);
      g.fillStyle = a.col; g.beginPath(); g.arc(a.p.x, a.p.y, 7.2, 0, 6.3); g.fill();
      g.font = '700 9px "JetBrains Mono",monospace';
      g.fillStyle = '#FFFFFF'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(a.l, a.p.x, a.p.y + .5);
    });
    g.restore();
    if (c) c._giz = axes;
  }

  /* Raised modular slat-top conveyor (tall industrial height, belt top at z = 3.40) */
  var BELT_Z = 3.40;
  function conveyorLegs(x0, x1, halfW) {
    var s0 = iso(x0 + .1, -halfW - .2, 0), s1 = iso(x1 - .1, -halfW - .2, 0), s2 = iso(x1 - .1, halfW + .3, 0), s3 = iso(x0 + .1, halfW + .3, 0);
    poly([s0, s1, s2, s3], P.shadow);
    var fx = Math.cos(YAW) + Math.sin(YAW);
    var legs = fx >= 0 ? [1.8, 9.0] : [9.0, 1.8];
    legs.forEach(function (px) {
      if (px < x0 || px > x1) return;
      box3D(px - .19, -.94, 0, px + .19, .94, .12, '#334155', '#1E293B', '#0F172A');
      box3D(px - .15, -.15, .12, px + .15, .15, 3.03, '#E2E8F0', '#94A3B8', '#64748B');
      box3D(px - .20, -.42, 1.45, px + .20, .42, 1.58, '#94A3B8', '#64748B', '#475569');
    });
  }

  function conveyorBelt(x0, x1, halfW, t, speed) {
    var fx = Math.cos(YAW) + Math.sin(YAW);
    box3D(x0, -halfW - .06, 3.01, x1, halfW + .06, 3.27, '#CBD5E1', '#94A3B8', '#64748B');
    box3D(x0 + .06, -halfW + .04, 3.27, x1 - .06, halfW - .04, BELT_Z, '#A69C95', '#877E77', '#6E665F');

    var span = x1 - x0 - .22, slats = 26;
    for (var s = 0; s < slats; s++) {
      var u = (s * (span / slats) + (t / 1000) * speed) % span;
      var sx = x0 + .12 + u;
      var e = iso(sx, -halfW + .06, BELT_Z + .01), f = iso(sx, halfW - .06, BELT_Z + .01);
      g.strokeStyle = 'rgba(42,35,30,.52)'; g.lineWidth = 1.2;
      ln(e[0], e[1], f[0], f[1]);
      var h0 = iso(sx, -0.09, BELT_Z + .01), h1 = iso(sx + (span / slats) * .55, 0.09, BELT_Z + .01);
      g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 1.4;
      ln(h0[0], h0[1], h1[0], h1[1]);
    }
    var endX = fx >= 0 ? x1 - .05 : x0 + .05;
    for (var r = 0; r < 3; r++) {
      var rz = 3.32 - r * .11;
      var re = iso(endX, -halfW + .06, rz), rf = iso(endX, halfW - .06, rz);
      g.strokeStyle = 'rgba(30,25,22,.6)'; g.lineWidth = 1.5;
      ln(re[0], re[1], rf[0], rf[1]);
    }
  }

  function conveyorRail(x0, x1, halfW, side) {
    var fx = Math.cos(YAW) + Math.sin(YAW);
    if (side > 0) {
      box3D(x0, halfW - .04, 3.29, x1, halfW + .05, 3.62, '#475569', '#334155', '#1E293B');
      box3D(x0, halfW + .05, 3.29, x1, halfW + .14, 3.62, '#E2E8F0', '#94A3B8', '#64748B');
    } else {
      box3D(x0, -halfW - .14, 3.29, x1, -halfW - .05, 3.62, '#E2E8F0', '#94A3B8', '#64748B');
      box3D(x0, -halfW - .05, 3.29, x1, -halfW + .04, 3.62, '#475569', '#334155', '#1E293B');
    }
    var ks = fx >= 0 ? [2.1, 8.6] : [8.6, 2.1];
    ks.forEach(function (kx) {
      if (kx < x0 || kx > x1) return;
      var yA = side > 0 ? halfW + .14 : -halfW - .34;
      var yB = side > 0 ? halfW + .34 : -halfW - .14;
      box3D(kx - .12, yA, 2.89, kx + .12, yB, 3.66, '#475569', '#334155', '#1E293B');
      var rod = iso(kx, side * (halfW + .14), 3.50), rodOut = iso(kx, side * (halfW + .58), 3.50);
      g.strokeStyle = '#334155'; g.lineWidth = 3.2; ln(rod[0], rod[1], rodOut[0], rodOut[1]);
      box3D(kx - .13, yA - .01, 3.66, kx + .13, yB + .01, 3.82, '#334155', '#1E293B', '#0F172A', '#64748B', .8);
    });
  }

  /* Open-top 3D drop/collection crate with true hollow interior occlusion at any orbit angle */
  function dropBin3D(x0, y0, z0, x1, y1, z1, topC, leftC, rightC, inC, trimC, drawInside) {
    var s0 = iso(x0 + .06, y0 + .06, 0), s1 = iso(x1 + .12, y0 + .06, 0), s2 = iso(x1 + .12, y1 + .12, 0), s3 = iso(x0 + .06, y1 + .12, 0);
    poly([s0, s1, s2, s3], P.shadow);
    var t = .14, fx = Math.cos(YAW) + Math.sin(YAW), fy = Math.cos(YAW) - Math.sin(YAW);
    box3D(x0, y0, z0, x1, y1, z0 + .16, inC, leftC, rightC);
    var wFarX = function () { box3D(fx >= 0 ? x0 : x1 - t, y0, z0 + .16, fx >= 0 ? x0 + t : x1, y1, z1, topC, leftC, rightC); };
    var wFarY = function () { box3D(x0, fy >= 0 ? y0 : y1 - t, z0 + .16, x1, fy >= 0 ? y0 + t : y1, z1, topC, leftC, rightC); };
    var wNearX = function () { box3D(fx >= 0 ? x1 - t : x0, y0, z0 + .16, fx >= 0 ? x1 : x0 + t, y1, z1, topC, leftC, rightC); };
    var wNearY = function () { box3D(x0, fy >= 0 ? y1 - t : y0, z0 + .16, x1, fy >= 0 ? y1 : y0 + t, z1, topC, leftC, rightC); };
    wFarX(); wFarY();
    if (drawInside) drawInside();
    wNearX(); wNearY();
    if (trimC) {
      var bx0 = fx >= 0 ? x1 - .01 : x0, bx1 = fx >= 0 ? x1 + .02 : x0 + .01;
      var by0 = fy >= 0 ? y1 - .01 : y0, by1 = fy >= 0 ? y1 + .02 : y0 + .01;
      box3D(bx0, y0 + .16, z1 - .42, bx1, y1 - .16, z1 - .22, trimC, trimC, trimC);
      box3D(x0 + .16, by0, z1 - .42, x1 - .16, by1, z1 - .22, trimC, trimC, trimC);
    }
  }

  /* Cantilevered 80/20 T-slot aluminum mast + AVLOKTRA Jetson/PSU enclosure + mounting plate */
  function mastBack(cx, halfSpan, topZ) {
    var tz = topZ || 5.15, postY = -halfSpan - .18;
    var fx = Math.cos(YAW) + Math.sin(YAW), fy = Math.cos(YAW) - Math.sin(YAW);

    /* AVLOKTRA industrial NEMA enclosure mounted on mast side (NVIDIA Jetson + PSU + PoE) */
    var bx0 = cx + .18, bx1 = cx + 1.62, by0 = postY - .26, by1 = postY + .24;
    var bz1 = tz - 1.24, bz0 = bz1 - 1.16;
    var drawEdgeBox = function () {
      box3D(cx + .16, postY - .14, bz0 + .18, cx + .22, postY + .14, bz1 - .18, '#334155', '#1E293B', '#0F172A');
      box3D(bx0, by0, bz0, bx1, by1, bz1, '#334155', '#1E293B', '#0F172A', '#475569', .8);
      /* recessed front/rear control panel + AVLOKTRA label + Jetson power/status LEDs */
      var pY = fy >= 0 ? by1 : by0;
      var pO = fy >= 0 ? iso(bx0, pY, bz1) : iso(bx1, pY, bz1);
      var pU = fy >= 0 ? iso(bx1, pY, bz1) : iso(bx0, pY, bz1);
      var pV = fy >= 0 ? iso(bx0, pY, bz0) : iso(bx1, pY, bz0);
      var wL = 100, hL = 80;
      g.save();
      g.transform((pU[0] - pO[0]) / wL, (pU[1] - pO[1]) / wL, (pV[0] - pO[0]) / hL, (pV[1] - pO[1]) / hL, pO[0], pO[1]);
      g.fillStyle = '#0B1220'; g.fillRect(6, 8, 88, 64);
      g.fillStyle = '#38BDF8'; g.fillRect(6, 8, 88, 6);
      g.fillStyle = '#F8FAFC'; g.font = '700 14px "JetBrains Mono",monospace';
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText('AVLOKTRA', 50, 37);
      g.fillStyle = '#22C55E'; g.beginPath(); g.arc(20, 62, 2.4, 0, 6.3); g.fill();
      g.fillStyle = '#38BDF8'; g.beginPath(); g.arc(29, 62, 2.4, 0, 6.3); g.fill();
      g.fillStyle = '#334155'; g.fillRect(52, 59, 34, 2.5); g.fillRect(52, 64, 34, 2.5);
      g.restore();
      /* conduit cable from top of AVLOKTRA enclosure up to camera plate */
      var cb0 = iso(cx + .45, postY, bz1), cb1 = iso(cx + .18, postY + .1, tz - .85);
      g.strokeStyle = '#0F172A'; g.lineWidth = 2.4 * ZOOM; ln(cb0[0], cb0[1], cb1[0], cb1[1]);
    };

    if (fx < 0) drawEdgeBox();
    box3D(cx - .28, postY - .26, 0, cx + .28, postY + .26, .09, '#475569', '#334155', '#1E293B');
    box3D(cx - .18, postY - .16, .09, cx + .18, postY + .16, tz, '#CBD5E1', '#94A3B8', '#64748B');
    var gr0 = iso(cx + .04, postY + .17, .14), gr1 = iso(cx + .04, postY + .17, tz - .05);
    g.strokeStyle = 'rgba(15,23,42,.38)'; g.lineWidth = 1.4; ln(gr0[0], gr0[1], gr1[0], gr1[1]);
    if (fx >= 0) drawEdgeBox();

    /* black square mounting plate on T-slot mast with 4 silver socket-head bolts */
    var plateZ0 = tz - 1.12, plateZ1 = tz - .32;
    box3D(cx - .26, postY + .16, plateZ0, cx + .26, postY + .24, plateZ1, '#1E293B', '#0F172A', '#090D16');
    [[-.14, plateZ0 + .16], [.14, plateZ0 + .16], [-.14, plateZ1 - .16], [.14, plateZ1 - .16]].forEach(function (b) {
      var bp = iso(cx + b[0], postY + .26, b[1]);
      g.fillStyle = '#E2E8F0'; g.beginPath(); g.arc(bp[0], bp[1], 1.05 * ZOOM, 0, 6.3); g.fill();
      g.strokeStyle = '#475569'; g.lineWidth = .6; g.stroke();
    });
  }

  /* Volumetric scan cone from C-mount lens down to belt (drawn before near-side mast/rails so it never overlaps the AVLOKTRA box) */
  function camBeam(cx, zoneX0, zoneX1, zoneY, col, flash, floorZ, topZ) {
    var fz = floorZ || BELT_Z, tz = topZ || 5.15;
    var camZ = tz - 1.05;
    var z0 = iso(zoneX0, -zoneY, fz), z1 = iso(zoneX1, -zoneY, fz);
    var z2 = iso(zoneX1, zoneY, fz), z3 = iso(zoneX0, zoneY, fz);
    var lensTip = iso(cx, 0, camZ - .48);

    var bm = g.createLinearGradient(lensTip[0], lensTip[1], (z0[0] + z2[0]) / 2, (z0[1] + z2[1]) / 2);
    bm.addColorStop(0, col === P.bad ? 'rgba(251,113,133,.28)' : (col === P.ok ? 'rgba(52,211,153,.26)' : 'rgba(56,189,248,.24)'));
    bm.addColorStop(1, 'rgba(56,189,248,.02)');
    poly([lensTip, z3, z2, z1], bm);
    poly([lensTip, z0, z3], bm);
    poly([z0, z1, z2, z3], flash > 0 ? (col === P.bad ? 'rgba(251,113,133,.15)' : 'rgba(52,211,153,.13)') : 'rgba(56,189,248,.06)');
  }

  /* Compact matte-black machine-vision camera with stepped C-mount lens & articulated ball-joint arm */
  function camHead(cx, halfSpan, col, topZ) {
    var tz = topZ || 5.15, postY = -halfSpan - .18, camZ = tz - 1.05;
    var fx = Math.cos(YAW) + Math.sin(YAW);
    var lensTip = iso(cx, 0, camZ - .48);

    /* articulated 2-segment ball-joint arm from mast plate to camera rear */
    var jBase = iso(cx, postY + .24, tz - .72);
    var jMid = iso(cx, (postY + .24) * .54, tz - .56);
    var jCam = iso(cx, -.28, camZ + .22);
    g.strokeStyle = '#334155'; g.lineWidth = 4.6 * ZOOM;
    ln(jBase[0], jBase[1], jMid[0], jMid[1]);
    ln(jMid[0], jMid[1], jCam[0], jCam[1]);
    /* compact locking knuckle joint */
    g.fillStyle = '#0F172A'; g.beginPath(); g.arc(jMid[0], jMid[1], 3.6 * ZOOM, 0, 6.3); g.fill();
    g.strokeStyle = '#64748B'; g.lineWidth = 1; g.stroke();
    g.fillStyle = '#94A3B8'; g.beginPath(); g.arc(jMid[0], jMid[1], 1.1 * ZOOM, 0, 6.3); g.fill();

    /* 1. stepped matte-black C-mount manual lens barrel (bottom-to-top) */
    box3D(cx - .16, -.16, camZ - .48, cx + .16, .16, camZ - .30, '#1E293B', '#0F172A', '#020617', '#475569', .8);
    box3D(cx - .19, -.19, camZ - .30, cx + .19, .19, camZ - .14, '#334155', '#1E293B', '#0F172A', '#475569', .8);
    box3D(cx - .15, -.15, camZ - .14, cx + .15, .15, camZ, '#1E293B', '#0F172A', '#020617');
    /* subtle optic ring dot */
    g.fillStyle = col; g.globalAlpha = .55; g.beginPath(); g.arc(lensTip[0], lensTip[1], 1.35 * ZOOM, 0, 6.3); g.fill(); g.globalAlpha = 1;

    /* 2. compact matte-black cube camera body + crisp green & blue micro-LEDs */
    box3D(cx - .28, -.28, camZ, cx + .28, .28, camZ + .50, '#334155', '#1E293B', '#0F172A', '#475569', .9);
    var ledX = fx >= 0 ? cx + .29 : cx - .29;
    var ledG = iso(ledX, -.08, camZ + .34), ledB = iso(ledX, .08, camZ + .34);
    g.fillStyle = '#22C55E'; g.beginPath(); g.arc(ledG[0], ledG[1], 1.0 * ZOOM, 0, 6.3); g.fill();
    g.fillStyle = '#38BDF8'; g.beginPath(); g.arc(ledB[0], ledB[1], 1.0 * ZOOM, 0, 6.3); g.fill();

    /* 3. thick black GigE cable + strain-relief boot curving neatly behind camera to T-slot mast */
    var cTop = iso(cx, -.06, camZ + .50), cArc = iso(cx, postY * .52, camZ + .74), cMast = iso(cx, postY + .16, tz - .25);
    g.strokeStyle = '#0F172A'; g.lineWidth = 3 * ZOOM;
    g.beginPath(); g.moveTo(cTop[0], cTop[1]); g.quadraticCurveTo(cArc[0], cArc[1], cMast[0], cMast[1]); g.stroke();
    g.strokeStyle = '#475569'; g.lineWidth = 1 * ZOOM;
    g.beginPath(); g.moveTo(cTop[0], cTop[1] - 1); g.quadraticCurveTo(cArc[0], cArc[1] - 1, cMast[0], cMast[1] - 1); g.stroke();
  }

  /* Slim-bezel industrial HMI monitor with anodized slate frame, neck, and beveled desk base */
  function hmiMonitor(lbl1, val1, col1, lbl2, val2, col2) {
    var x = 18, y = 322, w = 250, sh = 104, chinH = 7;
    var midX = x + w / 2;
    /* flat beveled desk base + subtle contact shadow */
    g.fillStyle = P.shadow;
    g.beginPath(); g.ellipse(midX, y + sh + chinH + 22, 52, 4.5, 0, 0, 6.3); g.fill();
    var ng = g.createLinearGradient(midX - 10, 0, midX + 10, 0);
    ng.addColorStop(0, '#0F172A'); ng.addColorStop(.4, '#334155'); ng.addColorStop(.75, '#1E293B'); ng.addColorStop(1, '#0F172A');
    g.fillStyle = ng; g.fillRect(midX - 10, y + sh + chinH, 20, 15);
    var bg = g.createLinearGradient(midX - 44, y + sh + chinH + 14, midX + 44, y + sh + chinH + 21);
    bg.addColorStop(0, '#1E293B'); bg.addColorStop(.5, '#475569'); bg.addColorStop(1, '#0F172A');
    g.fillStyle = bg;
    poly([[midX - 36, y + sh + chinH + 13], [midX + 36, y + sh + chinH + 13], [midX + 46, y + sh + chinH + 20], [midX - 46, y + sh + chinH + 20]]);
    g.fillStyle = '#0F172A'; g.fillRect(midX - 46, y + sh + chinH + 20, 92, 2.5);

    /* crisp dark-slate bezel + screen */
    g.fillStyle = P.shadow; g.fillRect(x + 3, y + 5, w, sh + chinH);
    g.fillStyle = P.monBg; g.fillRect(x, y, w, sh);
    g.strokeStyle = '#334155'; g.lineWidth = 1.5; g.strokeRect(x + .75, y + .75, w - 1.5, sh - 1);
    /* anodized dark-slate bottom chin bar + subtle cyan power LED */
    g.fillStyle = '#1E293B'; g.fillRect(x, y + sh, w, chinH);
    g.strokeStyle = '#334155'; g.lineWidth = 1; ln(x, y + sh, x + w, y + sh);
    g.fillStyle = '#38BDF8'; g.beginPath(); g.arc(midX, y + sh + chinH / 2, 1.5, 0, 6.3); g.fill();

    /* inner live crop pane + KPI telemetry */
    g.fillStyle = P.monIn; g.fillRect(x + 8, y + 8, 112, sh - 16);
    g.strokeStyle = '#1E293B'; g.lineWidth = 1; g.strokeRect(x + 8.5, y + 8.5, 111, sh - 17);

    var kx = x + 136; /* 154: 16px clean gap from live pane right edge (138) */
    g.font = MONO; g.fillStyle = '#94A3B8'; g.fillText(lbl1, kx, y + 24);
    g.font = BIG; g.fillStyle = col1; g.fillText(val1, kx, y + 46);
    g.strokeStyle = '#1E293B'; g.lineWidth = 1; ln(kx, y + 57, x + w - 14, y + 57);
    g.font = MONO; g.fillStyle = '#94A3B8'; g.fillText(lbl2, kx, y + 73);
    g.font = BIG; g.fillStyle = col2; g.fillText(val2, kx, y + 95);
  }

  /* 1. Quality Inspection */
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
      m.parts = m.parts.filter(function (p) { return p.x < 11.45 && p.ft < 1.15; });
    },
    draw: function (t) {
      var m = this, fx = Math.cos(YAW) + Math.sin(YAW), fy = Math.cos(YAW) - Math.sin(YAW); pal();
      studioFloor();
      var mCol = m.flash > 0 ? (m.mood === 'bad' ? P.bad : P.ok) : P.sky;
      var drawRejectLip = function () { box3D(6.55, 1.24, 2.94, 8.05, 1.78, 3.12, '#64748B', '#475569', '#334155'); };
      var drawEndLip = function () { box3D(10.56, -.82, 3.05, 10.98, .82, 3.24, '#94A3B8', '#64748B', '#475569'); };
      var drawPusherHousing = function () {
        /* steel mounting bracket + solid brushed-aluminum pneumatic cylinder + status LED */
        box3D(6.72, -1.98, 3.22, 7.68, -1.36, 3.44, '#334155', '#1E293B', '#0F172A');
        if (fy >= 0) {
          box3D(6.80, -1.98, 3.46, 7.60, -1.86, 3.90, '#334155', '#1E293B', '#0F172A');
          box3D(6.84, -1.92, 3.44, 7.56, -1.38, 3.92, '#CBD5E1', '#94A3B8', '#64748B', '#334155', .8);
        } else {
          box3D(6.84, -1.92, 3.44, 7.56, -1.38, 3.92, '#CBD5E1', '#94A3B8', '#64748B', '#334155', .8);
          box3D(6.80, -1.98, 3.46, 7.60, -1.86, 3.90, '#334155', '#1E293B', '#0F172A');
        }
        var ledP = iso(7.20, -1.37, 3.82);
        g.fillStyle = m.push > .08 ? '#F43F5E' : '#38BDF8';
        g.beginPath(); g.arc(ledP[0], ledP[1], 1.4 * ZOOM, 0, 6.3); g.fill();
      };
      var drawPusherBar = function () {
        var reach = -1.38 + m.push * 1.48;
        /* polished chrome piston rod + anodized dark-steel diverter paddle with wear strip */
        box3D(7.10, -1.38, 3.63, 7.30, reach, 3.77, '#E2E8F0', '#CBD5E1', '#94A3B8');
        box3D(6.90, reach, 3.50, 7.50, reach + .08, 3.88, '#334155', '#1E293B', '#0F172A', '#475569', .7);
        box3D(6.92, reach + .08, 3.54, 7.48, reach + .12, 3.84, '#64748B', '#475569', '#334155');
      };
      var drawPart = function (wx, wy, z0, isBad) {
        box3D(wx - .38, wy - .38, z0, wx + .38, wy + .38, z0 + .56, '#CBD5E1', '#94A3B8', '#64748B');
        var ctr = iso(wx, wy, z0 + .57);
        g.fillStyle = '#0F172A'; g.beginPath(); g.ellipse(ctr[0], ctr[1], 7 * ZOOM, 4 * ZOOM, 0, 0, 6.3); g.fill();
        g.strokeStyle = '#E2E8F0'; g.lineWidth = 1; g.stroke();
        if (isBad) {
          var c0 = iso(wx - .2, wy - .15, z0 + .57), c1 = iso(wx + .16, wy + .08, z0 + .57), c2 = iso(wx - .04, wy + .25, z0 + .57);
          g.strokeStyle = '#E11D48'; g.lineWidth = 2.2;
          g.beginPath(); g.moveTo(c0[0], c0[1]); g.lineTo(c1[0], c1[1]); g.lineTo(c2[0], c2[1]); g.stroke();
        }
      };

      var rejected = m.parts.filter(function (p) { return p.ft > .1; });
      var rejAir = rejected.filter(function (p) { return p.ft <= .38; });
      var rejInBin = rejected.filter(function (p) { return p.ft > .38; });
      var passedEnd = m.parts.filter(function (p) { return p.ft <= .1 && p.x > 10.4 && p.x < 11.45; });
      var drawRejBin = function () {
        dropBin3D(6.45, 1.66, 0, 8.25, 3.00, 1.92, '#475569', '#334155', '#1E293B', '#090D16', '#E11D48', function () {
          rejInBin.forEach(function (p) {
            var wy = Math.min(2.35, .25 + p.ft * 2.15), u = (p.ft - .38) / .77;
            drawPart(Math.min(7.7, p.x), wy, BELT_Z + .01 - u * u * 2.25, true);
          });
        });
      };
      var drawEndBin = function () {
        dropBin3D(10.65, -.94, 0, 12.15, .94, 1.92, '#475569', '#334155', '#1E293B', '#0F172A', '#10B981', function () {
          passedEnd.forEach(function (p) {
            var tF = Math.max(0, (p.x - 10.45) / .95);
            drawPart(Math.min(11.45, p.x), 0, BELT_Z + .01 - tF * tF * 2.25, p.bad);
          });
        });
      };

      if (fx < 0) drawEndBin();
      if (fy >= 0) {
        mastBack(5.0, 1.55, 6.85);
        conveyorLegs(0.2, 10.6, 1.15);
        conveyorRail(0.2, 10.6, 1.15, -1);
        drawPusherHousing();
      } else {
        drawRejBin();
        drawRejectLip();
        conveyorRail(0.2, 10.6, 1.15, 1);
        conveyorLegs(0.2, 10.6, 1.15);
      }
      conveyorBelt(0.2, 10.6, 1.15, t, 1.45);
      if (fy >= 0) drawPusherBar();

      var focus = null, best = 1e9, callouts = [];
      m.parts.slice().sort(function (a, b) { return (a.x - b.x) * fx; }).forEach(function (p) {
        if (p.ft > .1) return;
        var wx = p.x, z0 = BELT_Z + .01;
        if (wx < 0.25 || wx > 10.4) return;
        drawPart(wx, 0, z0, p.bad);
        if (Math.abs(wx - 5.0) < 2.2) {
          var d = Math.abs(wx - 5.0);
          if (d < best) { best = d; focus = p; }
        }
        if (wx > 3.6 && wx < 6.5) {
          var col = !p.done ? P.sky : (p.bad ? P.bad : P.ok);
          var pt0 = iso(wx, .38, z0 + .36), tp = iso(wx, .85, z0 - .05);
          callouts.push({ x: tp[0] - 26, y: tp[1], sx: pt0[0], sy: pt0[1], tx: tp[0], ty: tp[1], txt: !p.done ? 'SCANNING' : (p.bad ? 'DEFECT' : 'OK 99%'), col: col });
        }
      });

      camBeam(5.0, 4.1, 5.9, 1.05, mCol, m.flash, BELT_Z + .01, 6.85);
      if (fy >= 0) {
        drawRejectLip();
        conveyorRail(0.2, 10.6, 1.15, 1);
        rejAir.forEach(function (p) { drawPart(p.x, Math.min(2.35, .25 + p.ft * 2.15), BELT_Z + .01, true); });
        drawRejBin();
      } else {
        conveyorRail(0.2, 10.6, 1.15, -1);
        drawPusherBar();
        drawPusherHousing();
        mastBack(5.0, 1.55, 6.85);
      }
      drawEndLip();
      if (fx >= 0) drawEndBin();

      camHead(5.0, 1.55, mCol, 6.85);
      callouts.forEach(function (c) {
        g.strokeStyle = c.col; g.lineWidth = 1.2; ln(c.sx, c.sy, c.tx, c.ty);
        tag(c.x, c.y, c.txt, c.col, P.onTag);
      });

      hmiMonitor('PASSED', pad(m.ok, 4), P.ok, 'REJECTED', pad(m.bad, 4), P.bad);
      g.save(); g.textAlign = 'center';
      if (focus) {
        var colF = !focus.done ? P.sky : (focus.bad ? P.bad : P.ok);
        var pg = g.createLinearGradient(58, 340, 110, 388);
        pg.addColorStop(0, '#E2E8F0'); pg.addColorStop(1, '#64748B');
        g.fillStyle = pg; g.fillRect(58, 340, 48, 46);
        g.fillStyle = '#0F172A'; g.beginPath(); g.arc(82, 363, 10, 0, 6.3); g.fill();
        g.strokeStyle = '#E2E8F0'; g.lineWidth = 1.5; g.stroke();
        if (focus.bad) {
          g.strokeStyle = '#FB7185'; g.lineWidth = 2.4;
          g.beginPath(); g.moveTo(88, 342); g.lineTo(96, 357); g.lineTo(86, 369); g.lineTo(98, 382); g.stroke();
        }
        g.strokeStyle = colF; g.lineWidth = 2; brk(48, 334, 68, 58, 10);
        g.font = MONO; g.fillStyle = colF;
        g.fillText(!focus.done ? 'ANALYSING' : (focus.bad ? 'CRACK FOUND' : 'PART OK'), 82, 412);
      } else {
        g.font = MONO; g.fillStyle = '#64748B'; g.fillText('WAITING', 82, 378);
      }
      g.restore();
      headerCap('CAM-01  ·  LINE INSPECTION');
    }
  };

  /* 2. Worker Safety */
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
      var m = this, gl = Math.min(1, m.alert), fx = Math.cos(YAW) + Math.sin(YAW), fy = Math.cos(YAW) - Math.sin(YAW); pal();
      studioFloor();
      box3D(0.2, -1.35, -0.08, 10.6, 1.35, 0, P.walkway, P.walkwaySide, P.walkwaySide);
      var yl0 = iso(0.3, -1.2, .01), yl1 = iso(10.5, -1.2, .01);
      g.strokeStyle = '#EAB308'; g.lineWidth = 2; ln(yl0[0], yl0[1], yl1[0], yl1[1]);

      var z0 = iso(6.6, -1.1, .02), z1 = iso(9.0, -1.1, .02), z2 = iso(9.0, 1.1, .02), z3 = iso(6.6, 1.1, .02);
      poly([z0, z1, z2, z3], 'rgba(225,29,72,.18)', P.bad, 1.6);

      if (fy >= 0) mastBack(5.2, 1.55, 4.95);

      var focus = null, sTags = [];
      m.ps.slice().sort(function (a, b) {
        var da = fx * a.wx + fy * (a.b ? 0.52 : -0.45);
        var db = fx * b.wx + fy * (b.b ? 0.52 : -0.45);
        return da - db;
      }).forEach(function (p) {
        var wy = p.b ? 0.52 : -0.45, wx = p.wx;
        if (wx < 0.2 || wx > 10.4) return;
        var pt = iso(wx, wy, 0), sw = Math.sin(p.ph) * 6 * ZOOM;
        g.fillStyle = P.shadow; g.beginPath(); g.ellipse(pt[0], pt[1] + 2, 15 * ZOOM, 5 * ZOOM, 0, 0, 6.3); g.fill();
        g.strokeStyle = '#C2410C'; g.lineWidth = 5 * ZOOM;
        ln(pt[0] + 6 * ZOOM, pt[1] - 42 * ZOOM, pt[0] + 7 * ZOOM - sw * .7, pt[1] - 24 * ZOOM);
        g.strokeStyle = '#1E3A5F'; g.lineWidth = 6.5 * ZOOM;
        ln(pt[0] - 4.5 * ZOOM, pt[1] - 22 * ZOOM, pt[0] - 4.5 * ZOOM + sw, pt[1] - 2 * ZOOM);
        ln(pt[0] + 4.5 * ZOOM, pt[1] - 22 * ZOOM, pt[0] + 4.5 * ZOOM - sw, pt[1] - 2 * ZOOM);
        g.strokeStyle = '#0F172A'; g.lineWidth = 5 * ZOOM;
        ln(pt[0] - 4.5 * ZOOM + sw, pt[1] - 1, pt[0] - 1 * ZOOM + sw, pt[1] - 1);
        ln(pt[0] + 4.5 * ZOOM - sw, pt[1] - 1, pt[0] + 8 * ZOOM - sw, pt[1] - 1);

        g.fillStyle = '#F97316';
        g.beginPath(); g.roundRect(pt[0] - 10 * ZOOM, pt[1] - 47 * ZOOM, 20 * ZOOM, 27 * ZOOM, 4 * ZOOM); g.fill();
        g.fillStyle = '#F8FAFC';
        g.fillRect(pt[0] - 10 * ZOOM, pt[1] - 37 * ZOOM, 20 * ZOOM, 3 * ZOOM);
        g.fillRect(pt[0] - 10 * ZOOM, pt[1] - 28 * ZOOM, 20 * ZOOM, 3 * ZOOM);
        g.strokeStyle = '#FB923C'; g.lineWidth = 5 * ZOOM;
        ln(pt[0] - 7 * ZOOM, pt[1] - 42 * ZOOM, pt[0] - 8 * ZOOM + sw * .7, pt[1] - 24 * ZOOM);

        g.fillStyle = '#E2B088'; g.beginPath(); g.arc(pt[0], pt[1] - 55 * ZOOM, 7.5 * ZOOM, 0, 6.3); g.fill();
        if (p.h) {
          g.fillStyle = '#FACC15'; g.beginPath(); g.arc(pt[0], pt[1] - 57 * ZOOM, 8.8 * ZOOM, Math.PI, 0); g.fill();
          g.fillRect(pt[0] - 10 * ZOOM, pt[1] - 58 * ZOOM, 20 * ZOOM, 3 * ZOOM);
        } else {
          g.fillStyle = '#1E293B'; g.beginPath(); g.arc(pt[0], pt[1] - 57 * ZOOM, 7.7 * ZOOM, Math.PI * 1.05, Math.PI * 1.95); g.fill();
        }

        if (wx > 4.2 && wx < 6.4) focus = p;
        if (wx > 4.0 && wx < 7.5) {
          var bad = !p.h || p.z, col = bad ? P.bad : P.ok;
          var tp = iso(wx - .35, wy - .35, 2.55);
          sTags.push({ x: tp[0] - 20, y: tp[1], txt: !p.h ? 'NO HELMET' : (p.z ? 'ZONE BREACH' : 'PPE OK'), col: col });
        }
      });

      camBeam(5.2, 4.3, 6.1, 1.15, gl > 0 ? P.bad : P.sky, gl, .02, 4.95);
      if (fy < 0) mastBack(5.2, 1.55, 4.95);
      camHead(5.2, 1.55, gl > 0 ? P.bad : P.sky, 4.95);
      sTags.forEach(function (c) { tagUp(c.x, c.y, c.txt, c.col, P.onTag); });

      hmiMonitor('WORKERS', pad(m.seen, 4), '#F8FAFC', 'ALERTS', pad(m.viol, 4), m.viol ? P.bad : P.ok);
      g.save(); g.textAlign = 'center';
      if (focus) {
        var colF = (!focus.h || focus.z) ? P.bad : P.ok;
        g.fillStyle = '#F97316'; g.fillRect(66, 368, 32, 27);
        g.fillStyle = '#F8FAFC'; g.fillRect(66, 377, 32, 4);
        g.fillStyle = '#E2B088'; g.beginPath(); g.arc(82, 356, 11, 0, 6.3); g.fill();
        if (focus.h) { g.fillStyle = '#FACC15'; g.beginPath(); g.arc(82, 354, 12.5, Math.PI, 0); g.fill(); g.fillRect(68, 353, 28, 4); }
        else { g.fillStyle = '#1E293B'; g.beginPath(); g.arc(82, 354, 11.2, Math.PI, 0); g.fill(); }
        g.strokeStyle = colF; g.lineWidth = 2; brk(50, 336, 64, 62, 9);
        g.font = MONO; g.fillStyle = colF;
        g.fillText(!focus.h ? 'NO HELMET' : (focus.z ? 'ZONE BREACH' : 'PPE OK'), 82, 413);
      } else {
        g.font = MONO; g.fillStyle = '#64748B'; g.fillText('MONITORING', 82, 378);
      }
      g.restore();
      if (m.alert > 0) tag(W - 140, 44, '! ALERT SENT', P.bad, P.onTag);
      headerCap('CAM-02  ·  PPE & ZONE SAFETY');
    }
  };

  /* 3. Live Fruit Counting */
  function drawApple(cx, cy, r, tint) {
    g.fillStyle = P.shadow; g.beginPath(); g.ellipse(cx + 1, cy + r * .88, r * 1.05, r * .4, 0, 0, 6.3); g.fill();
    var ag = g.createRadialGradient(cx - r * .35, cy - r * .35, r * .15, cx, cy, r * 1.1);
    if (tint === 1) { ag.addColorStop(0, '#FCA5A5'); ag.addColorStop(.45, '#DC2626'); ag.addColorStop(1, '#7F1D1D'); }
    else if (tint === 2) { ag.addColorStop(0, '#FDE68A'); ag.addColorStop(.45, '#EF4444'); ag.addColorStop(1, '#991B1B'); }
    else { ag.addColorStop(0, '#BEF264'); ag.addColorStop(.5, '#65A30D'); ag.addColorStop(1, '#365314'); }
    g.fillStyle = ag;
    g.beginPath(); g.arc(cx, cy, r, 0, 6.3); g.fill();
    g.fillStyle = 'rgba(255,255,255,.45)';
    g.beginPath(); g.ellipse(cx - r * .34, cy - r * .34, r * .28, r * .16, -.6, 0, 6.3); g.fill();
    g.strokeStyle = '#78350F'; g.lineWidth = Math.max(1.2, 2 * (r / 10.5));
    ln(cx, cy - r * .75, cx + 2, cy - r * 1.25);
    g.fillStyle = '#4ADE80';
    g.beginPath(); g.ellipse(cx + 5 * (r / 10.5), cy - r * 1.1, r * .32, r * .16, -.35, 0, 6.3); g.fill();
  }

  var count = {
    ap: [], sp: 0, nextSp: 0.42, n: 0, total: 0, flash: 0,
    step: function (dt) {
      var m = this; m.sp += dt;
      if (m.sp > (m.nextSp || 0.45)) {
        m.sp = 0;
        m.nextSp = 0.28 + Math.random() * 0.44;
        var ry = -0.82 + Math.random() * 1.64;
        var tint = Math.random() < 0.25 ? 0 : (Math.random() < 0.5 ? 1 : 2);
        m.ap.push({ x: -0.3 + Math.random() * 0.18, y: ry, tint: tint, counted: false });
      }
      m.flash = Math.max(0, m.flash - dt * 2.4);
      m.ap.forEach(function (a) {
        a.x += dt * 1.25;
        if (!a.counted && a.x > 5.15) { a.counted = true; m.total++; m.flash = 1; }
      });
      m.ap = m.ap.filter(function (a) { return a.x < 11.45; });
    },
    draw: function (t) {
      var m = this, fx = Math.cos(YAW) + Math.sin(YAW), fy = Math.cos(YAW) - Math.sin(YAW); pal();
      studioFloor();
      var dropApples = m.ap.filter(function (a) { return a.x > 10.45 && a.x < 11.45; });
      var drawHarvestBin = function () {
        dropBin3D(10.65, -.98, 0, 12.15, .98, 1.92, '#475569', '#334155', '#1E293B', '#0F172A', '#38BDF8', function () {
          dropApples.forEach(function (a) {
            var tF = Math.max(0, (a.x - 10.45) / .95);
            var p = iso(Math.min(11.45, a.x), a.y, BELT_Z + .18 - tF * tF * 2.25);
            drawApple(p[0], p[1], 7.2 * ZOOM, a.tint);
          });
        });
      };

      if (fx < 0) drawHarvestBin();
      if (fy >= 0) {
        mastBack(5.15, 1.6, 6.85);
        conveyorLegs(0.2, 10.6, 1.2);
        conveyorRail(0.2, 10.6, 1.2, -1);
      } else {
        conveyorRail(0.2, 10.6, 1.2, 1);
        conveyorLegs(0.2, 10.6, 1.2);
      }
      conveyorBelt(0.2, 10.6, 1.2, t, 1.25);

      var cL = iso(5.15, -1.16, BELT_Z + .02), cR = iso(5.15, 1.16, BELT_Z + .02);
      g.strokeStyle = m.flash > 0 ? P.ok : P.sky; g.lineWidth = 2.2;
      ln(cL[0], cL[1], cR[0], cR[1]);

      var inView = 0;
      m.ap.slice().sort(function (a, b) { return (a.x - b.x) * fx + (a.y - b.y) * fy; }).forEach(function (a) {
        if (a.x < 0.25 || a.x > 10.45) return;
        var p = iso(a.x, a.y, BELT_Z + .18);
        drawApple(p[0], p[1], 7.2 * ZOOM, a.tint);
        if (a.x > 4.2 && a.x < 6.1) inView++;
      });

      camBeam(5.15, 4.35, 5.95, 1.12, m.flash > 0 ? P.ok : P.sky, m.flash, BELT_Z + .01, 6.85);
      if (fy >= 0) conveyorRail(0.2, 10.6, 1.2, 1);
      else { conveyorRail(0.2, 10.6, 1.2, -1); mastBack(5.15, 1.6, 6.85); }
      box3D(10.56, -.86, 3.05, 10.98, .86, 3.24, '#94A3B8', '#64748B', '#475569');
      if (fx >= 0) drawHarvestBin();
      camHead(5.15, 1.6, m.flash > 0 ? P.ok : P.sky, 6.85);

      hmiMonitor('COUNTED', pad(m.total, 4), P.ok, 'IN ZONE', pad(inView, 2), P.sky);
      g.save();
      g.beginPath(); g.rect(27, 331, 110, 86); g.clip();
      /* moving belt stripes + center scan line inside live-stream pane */
      var beltOff = ((t * 0.04) % 16);
      g.strokeStyle = 'rgba(148,163,184,.12)'; g.lineWidth = 1;
      for (var sx = 24 + beltOff; sx < 140; sx += 16) ln(sx, 336, sx, 396);
      g.strokeStyle = m.flash > 0 ? P.ok : P.sky; g.lineWidth = 1.5;
      ln(82, 334, 82, 398);
      m.ap.forEach(function (a) {
        if (a.x < 3.5 || a.x > 6.8) return;
        var mx = 26 + ((a.x - 3.5) / 3.3) * 112;
        var my = 366 + (a.y / 1.0) * 23;
        drawApple(mx, my, 5.8, a.tint);
        g.strokeStyle = a.counted ? P.ok : P.sky; g.lineWidth = 1.2;
        brk(mx - 8, my - 8, 16, 16, 4);
      });
      g.fillStyle = P.monIn; g.fillRect(27, 399, 110, 18);
      g.textAlign = 'center';
      g.font = MONO; g.fillStyle = P.ok; g.fillText('LIVE STREAM', 82, 412);
      g.restore();
      headerCap('CAM-03  ·  FRUIT LINE COUNT');
    }
  };

  /* 4. Plastic Waste Sorting */
  function drawPlastic(cx, cy, sc, kind, ang) {
    g.save();
    g.translate(cx, cy);
    g.fillStyle = P.shadow;
    g.beginPath(); g.ellipse(1, 3.5 * sc, 9.5 * sc, 3.5 * sc, 0, 0, 6.3); g.fill();
    g.rotate(ang || 0);
    if (kind === 0) {
      /* Clear/blue PET water bottle */
      var bg = g.createLinearGradient(-8 * sc, -4 * sc, 8 * sc, 4 * sc);
      bg.addColorStop(0, '#E0F2FE'); bg.addColorStop(.55, '#7DD3FC'); bg.addColorStop(1, '#0284C7');
      g.fillStyle = bg; g.strokeStyle = '#0369A1'; g.lineWidth = 1;
      g.beginPath(); g.rect(-8.5 * sc, -3.6 * sc, 13.5 * sc, 7.2 * sc); g.fill(); g.stroke();
      g.fillStyle = '#BAE6FD'; g.fillRect(5 * sc, -2.1 * sc, 2.8 * sc, 4.2 * sc);
      g.fillStyle = '#1D4ED8'; g.fillRect(7.6 * sc, -2.3 * sc, 2.6 * sc, 4.6 * sc);
      g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(-6.5 * sc, -2.4 * sc, 9 * sc, 1.5 * sc);
    } else if (kind === 1) {
      /* White HDPE milk/detergent jug */
      var jg = g.createLinearGradient(-7 * sc, -5 * sc, 7 * sc, 5 * sc);
      jg.addColorStop(0, '#FFFFFF'); jg.addColorStop(.7, '#E2E8F0'); jg.addColorStop(1, '#94A3B8');
      g.fillStyle = jg; g.strokeStyle = '#64748B'; g.lineWidth = 1;
      g.beginPath(); g.rect(-7.5 * sc, -4.6 * sc, 12.5 * sc, 9.2 * sc); g.fill(); g.stroke();
      g.fillStyle = '#CBD5E1'; g.fillRect(-4.5 * sc, -2.2 * sc, 4.2 * sc, 2.2 * sc);
      g.fillStyle = '#EA580C'; g.fillRect(5 * sc, -2.1 * sc, 2.6 * sc, 4.2 * sc);
    } else {
      /* Colored plastic cup / container */
      var cg = g.createLinearGradient(-6 * sc, -4 * sc, 6 * sc, 4 * sc);
      cg.addColorStop(0, '#FDE68A'); cg.addColorStop(.6, '#F59E0B'); cg.addColorStop(1, '#B45309');
      g.fillStyle = cg; g.strokeStyle = '#92400E'; g.lineWidth = 1;
      g.beginPath();
      g.moveTo(-6.5 * sc, -3.2 * sc); g.lineTo(5.5 * sc, -4.2 * sc);
      g.lineTo(5.5 * sc, 4.2 * sc); g.lineTo(-6.5 * sc, 3.2 * sc);
      g.closePath(); g.fill(); g.stroke();
      g.strokeStyle = '#FEF3C7'; g.lineWidth = 1.4;
      ln(5.5 * sc, -4.3 * sc, 5.5 * sc, 4.3 * sc);
    }
    g.restore();
  }

  var plastic = {
    items: [], sp: 0, nextSp: 0.38, total: 0, flash: 0, push: 0,
    step: function (dt) {
      var m = this; m.sp += dt;
      if (m.sp > (m.nextSp || 0.42)) {
        m.sp = 0;
        m.nextSp = 0.26 + Math.random() * 0.38;
        var kind = Math.random() < 0.42 ? 0 : (Math.random() < 0.55 ? 1 : 2);
        m.items.push({
          x: -0.3 + Math.random() * 0.16,
          y: -0.84 + Math.random() * 1.68,
          ang: -0.5 + Math.random() * 1.0,
          kind: kind,
          counted: false,
          ft: 0
        });
      }
      m.flash = Math.max(0, m.flash - dt * 2.4);
      m.push = Math.max(0, m.push - dt * 3.8);
      m.items.forEach(function (it) {
        if (it.ft > 0) { it.ft += dt * 1.4; return; }
        it.x += dt * 1.25;
        if (!it.counted && it.x > 5.15) { it.counted = true; m.total++; m.flash = 1; }
        if (it.kind === 0 && it.x > 7.1 && it.ft === 0) { it.ft = 0.01; m.push = 1; }
      });
      m.items = m.items.filter(function (it) { return it.x < 11.45 && it.ft < 1.15; });
    },
    draw: function (t) {
      var m = this, fx = Math.cos(YAW) + Math.sin(YAW), fy = Math.cos(YAW) - Math.sin(YAW); pal();
      studioFloor();
      var sortedSide = m.items.filter(function (it) { return it.ft > .1; });
      var airSide = sortedSide.filter(function (it) { return it.ft <= .38; });
      var binSide = sortedSide.filter(function (it) { return it.ft > .38; });
      var endItems = m.items.filter(function (it) { return it.ft <= .1 && it.x > 10.45 && it.x < 11.45; });
      var drawSortLip = function () { box3D(6.55, 1.24, 2.94, 8.05, 1.78, 3.12, '#64748B', '#475569', '#334155'); };
      var drawEndLip = function () { box3D(10.56, -.86, 3.05, 10.98, .86, 3.24, '#94A3B8', '#64748B', '#475569'); };
      var drawDiverterHousing = function () {
        box3D(6.72, -1.98, 3.22, 7.68, -1.36, 3.44, '#334155', '#1E293B', '#0F172A');
        if (fy >= 0) {
          box3D(6.80, -1.98, 3.46, 7.60, -1.86, 3.90, '#334155', '#1E293B', '#0F172A');
          box3D(6.84, -1.92, 3.44, 7.56, -1.38, 3.92, '#CBD5E1', '#94A3B8', '#64748B', '#334155', .8);
        } else {
          box3D(6.84, -1.92, 3.44, 7.56, -1.38, 3.92, '#CBD5E1', '#94A3B8', '#64748B', '#334155', .8);
          box3D(6.80, -1.98, 3.46, 7.60, -1.86, 3.90, '#334155', '#1E293B', '#0F172A');
        }
      };
      var drawDiverterBar = function () {
        var reach = -1.38 + m.push * 1.48;
        box3D(7.10, -1.38, 3.63, 7.30, reach, 3.77, '#E2E8F0', '#CBD5E1', '#94A3B8');
        box3D(6.90, reach, 3.50, 7.50, reach + .08, 3.88, '#334155', '#1E293B', '#0F172A', '#475569', .7);
      };
      var drawPetBin = function () {
        dropBin3D(6.45, 1.66, 0, 8.25, 3.00, 1.92, '#475569', '#334155', '#1E293B', '#090D16', '#38BDF8', function () {
          binSide.forEach(function (it) {
            var wy = Math.min(2.35, .25 + it.ft * 2.15), u = (it.ft - .38) / .77;
            var p = iso(Math.min(7.7, it.x), wy, BELT_Z + .14 - u * u * 2.25);
            drawPlastic(p[0], p[1], .82 * ZOOM, it.kind, it.ang);
          });
        });
      };
      var drawMixBin = function () {
        dropBin3D(10.65, -.98, 0, 12.15, .98, 1.92, '#475569', '#334155', '#1E293B', '#0F172A', '#10B981', function () {
          endItems.forEach(function (it) {
            var tF = Math.max(0, (it.x - 10.45) / .95);
            var p = iso(Math.min(11.45, it.x), it.y, BELT_Z + .14 - tF * tF * 2.25);
            drawPlastic(p[0], p[1], .82 * ZOOM, it.kind, it.ang);
          });
        });
      };

      if (fx < 0) drawMixBin();
      if (fy >= 0) {
        mastBack(5.15, 1.6, 6.85);
        conveyorLegs(0.2, 10.6, 1.2);
        conveyorRail(0.2, 10.6, 1.2, -1);
        drawDiverterHousing();
      } else {
        drawPetBin();
        drawSortLip();
        conveyorRail(0.2, 10.6, 1.2, 1);
        conveyorLegs(0.2, 10.6, 1.2);
      }
      conveyorBelt(0.2, 10.6, 1.2, t, 1.25);
      if (fy >= 0) drawDiverterBar();

      var cL = iso(5.15, -1.16, BELT_Z + .02), cR = iso(5.15, 1.16, BELT_Z + .02);
      g.strokeStyle = m.flash > 0 ? P.ok : P.sky; g.lineWidth = 2.2;
      ln(cL[0], cL[1], cR[0], cR[1]);

      var inView = 0;
      m.items.slice().sort(function (a, b) { return (a.x - b.x) * fx + (a.y - b.y) * fy; }).forEach(function (it) {
        if (it.ft > .1 || it.x < 0.25 || it.x > 10.45) return;
        var p = iso(it.x, it.y, BELT_Z + .14);
        drawPlastic(p[0], p[1], .84 * ZOOM, it.kind, it.ang);
        if (it.x > 4.2 && it.x < 6.1) inView++;
      });

      camBeam(5.15, 4.35, 5.95, 1.12, m.flash > 0 ? P.ok : P.sky, m.flash, BELT_Z + .01, 6.85);
      if (fy >= 0) {
        drawSortLip();
        conveyorRail(0.2, 10.6, 1.2, 1);
        airSide.forEach(function (it) {
          var p = iso(it.x, Math.min(2.35, .25 + it.ft * 2.15), BELT_Z + .14);
          drawPlastic(p[0], p[1], .82 * ZOOM, it.kind, it.ang);
        });
        drawPetBin();
      } else {
        conveyorRail(0.2, 10.6, 1.2, -1);
        drawDiverterBar();
        drawDiverterHousing();
        mastBack(5.15, 1.6, 6.85);
      }
      drawEndLip();
      if (fx >= 0) drawMixBin();
      camHead(5.15, 1.6, m.flash > 0 ? P.ok : P.sky, 6.85);

      hmiMonitor('SORTED', pad(m.total, 4), P.ok, 'IN ZONE', pad(inView, 2), P.sky);
      g.save();
      g.beginPath(); g.rect(27, 331, 110, 86); g.clip();
      var beltOff = ((t * 0.04) % 16);
      g.strokeStyle = 'rgba(148,163,184,.12)'; g.lineWidth = 1;
      for (var sx = 24 + beltOff; sx < 140; sx += 16) ln(sx, 336, sx, 396);
      g.strokeStyle = m.flash > 0 ? P.ok : P.sky; g.lineWidth = 1.5;
      ln(82, 334, 82, 398);
      m.items.forEach(function (it) {
        if (it.ft > .1 || it.x < 3.5 || it.x > 6.8) return;
        var mx = 26 + ((it.x - 3.5) / 3.3) * 112;
        var my = 366 + (it.y / 1.0) * 23;
        drawPlastic(mx, my, .68, it.kind, it.ang);
        g.strokeStyle = it.counted ? (it.kind === 0 ? P.sky : P.ok) : '#94A3B8'; g.lineWidth = 1.2;
        brk(mx - 9, my - 8, 18, 16, 4);
      });
      g.fillStyle = P.monIn; g.fillRect(27, 399, 110, 18);
      g.textAlign = 'center';
      g.font = MONO; g.fillStyle = P.ok; g.fillText('LIVE STREAM', 82, 412);
      g.restore();
      headerCap('CAM-04  ·  PLASTIC SORTING');
    }
  };

  function freshCount() { return { ap: [], sp: 0, n: 0, total: 0, flash: 0, step: count.step, draw: count.draw }; }
  var S = { inspect: inspect, safety: safety, count: count, plastic: plastic };

  function syncGlobals(c) {
    YAW = c.yaw; PITCH = c.pitch; ZOOM = c.zoom; PANX = c.px; PANY = c.py; HOVER = c.hv;
  }

  function renderOne(c, ts) {
    g = c.g; setFs(c); pal(); syncGlobals(c);
    c.sc.draw(ts);
  }

  cvs.forEach(function (c) {
    var sc = c.closest('.feed') && c.dataset.k === 'count' ? freshCount() : S[c.dataset.k];
    if (!sc) return;
    c.sc = sc; c.g = c.getContext('2d'); c.g.scale(2, 2);
    c.yaw = 0; c.pitch = 0; c.ty = 0; c.tp = 0;
    c.zoom = 1; c.tz = 1; c.px = 0; c.py = 0; c.tpx = 0; c.tpy = 0;
    c.hv = false; c.tool = 'orbit';

    /* wrap canvas inside .feed if not already in .scene so HUD controls sit neatly on top-right */
    var wrap = c.closest('.scene');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.className = 'cv-wrap';
      c.parentNode.insertBefore(wrap, c);
      wrap.appendChild(c);
    }

    var ctrl = document.createElement('div');
    ctrl.className = 'cv-ctrl';
    ctrl.innerHTML =
      '<button type="button" class="on cv-txt" data-act="orbit" title="Drag to rotate view" aria-label="Rotate view">Rotate</button>' +
      '<button type="button" class="cv-txt" data-act="pan" title="Drag to move view" aria-label="Move view">Move</button>' +
      '<span class="cv-sep"></span>' +
      '<button type="button" data-act="out" title="Zoom out" aria-label="Zoom out">−</button>' +
      '<span class="cv-zoom">100%</span>' +
      '<button type="button" data-act="in" title="Zoom in" aria-label="Zoom in">+</button>' +
      '<span class="cv-sep"></span>' +
      '<button type="button" class="cv-txt" data-act="rst" title="Reset view (Double-click)" aria-label="Reset view">Reset</button>' +
      '<button type="button" class="cv-txt" data-act="exp" title="Expand view" aria-label="Expand view">Expand</button>';
    wrap.appendChild(ctrl);
    var zLabel = ctrl.querySelector('.cv-zoom'), expBtn = ctrl.querySelector('[data-act="exp"]');
    var orbBtn = ctrl.querySelector('[data-act="orbit"]'), panBtn = ctrl.querySelector('[data-act="pan"]');

    var hint = document.createElement('span');
    hint.className = 'cv-hint';
    hint.textContent = 'Drag to rotate · Scroll to zoom · Double-click to reset';
    wrap.appendChild(hint);

    function setTool(t) {
      c.tool = t;
      orbBtn.classList.toggle('on', t === 'orbit');
      panBtn.classList.toggle('on', t === 'pan');
      c.classList.toggle('pan-mode', t === 'pan');
    }

    function updateZoomLabel() {
      if (zLabel) zLabel.textContent = Math.round(c.tz * 100) + '%';
    }

    function clampView() {
      c.ty = Math.max(-1.25, Math.min(1.25, c.ty));
      c.tp = Math.max(-0.38, Math.min(0.68, c.tp));
      c.tz = Math.max(0.5, Math.min(3.5, c.tz));
      var pLim = 320 * Math.max(1, c.tz);
      c.tpx = Math.max(-pLim, Math.min(pLim, c.tpx));
      c.tpy = Math.max(-pLim * .8, Math.min(pLim * .8, c.tpy));
      updateZoomLabel();
    }

    /* Blender-style Zoom to Mouse Position around canvas coords (mx, my) */
    function zoomAt(newZ, mx, my) {
      var oldZ = c.tz;
      newZ = Math.max(0.5, Math.min(3.5, newZ));
      var cx = 318, cy = 220, ratio = newZ / oldZ;
      c.tpx = (mx - cx) - (mx - cx - c.tpx) * ratio;
      c.tpy = (my - cy) - (my - cy - c.tpy) * ratio;
      c.tz = newZ;
      clampView();
    }

    function resetView() {
      c.ty = 0; c.tp = 0; c.tz = 1; c.tpx = 0; c.tpy = 0;
      clampView();
    }

    function snapNow() {
      if (rm) { c.yaw = c.ty; c.pitch = c.tp; c.zoom = c.tz; c.px = c.tpx; c.py = c.tpy; renderOne(c, performance.now()); }
    }

    var placeholder = document.createComment('cv-slot'), backdrop = null;
    function setExpanded(open) {
      if (open && !wrap.classList.contains('big')) {
        wrap.parentNode.insertBefore(placeholder, wrap);
        backdrop = document.createElement('div');
        backdrop.className = 'cv-backdrop';
        backdrop.addEventListener('click', function () { setExpanded(false); });
        document.body.appendChild(backdrop);
        document.body.appendChild(wrap);
        wrap.classList.add('big');
        expBtn.textContent = 'Close';
        expBtn.setAttribute('aria-label', 'Close expanded view');
        c.vis = true;
      } else if (!open && wrap.classList.contains('big')) {
        wrap.classList.remove('big');
        if (placeholder.parentNode) {
          placeholder.parentNode.insertBefore(wrap, placeholder);
          placeholder.remove();
        }
        if (backdrop) { backdrop.remove(); backdrop = null; }
        expBtn.textContent = 'Expand';
        expBtn.setAttribute('aria-label', 'Expand view');
      }
      renderOne(c, performance.now());
    }

    addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && wrap.classList.contains('big')) { setExpanded(false); return; }
      if (!c.hv && !wrap.classList.contains('big')) return;
      var tagN = (e.target && e.target.tagName) || '';
      if (tagN === 'INPUT' || tagN === 'TEXTAREA' || tagN === 'SELECT') return;
      if (e.key === '1' || e.code === 'Numpad1') { c.ty = 0; c.tp = -0.22; clampView(); }
      else if (e.key === '3' || e.code === 'Numpad3') { c.ty = -1.12; c.tp = -0.05; clampView(); }
      else if (e.key === '7' || e.code === 'Numpad7') { c.ty = 0; c.tp = 0.65; clampView(); }
      else if (e.key === '0' || e.code === 'Numpad0' || e.key === 'r' || e.key === 'R' || e.key === 'Home' || e.key === '.') { resetView(); }
      else if (e.key === 'g' || e.key === 'G') { setTool(c.tool === 'pan' ? 'orbit' : 'pan'); return; }
      else if (e.key === '+' || e.key === '=' || e.code === 'NumpadAdd') { zoomAt(c.tz * 1.18, 318, 220); }
      else if (e.key === '-' || e.code === 'NumpadSubtract') { zoomAt(c.tz / 1.18, 318, 220); }
      else return;
      snapNow();
    });

    ctrl.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var act = b.dataset.act;
      if (act === 'orbit' || act === 'pan') { setTool(act); return; }
      if (act === 'in') zoomAt(c.tz * 1.2, 318, 220);
      else if (act === 'out') zoomAt(c.tz / 1.2, 318, 220);
      else if (act === 'rst') resetView();
      else if (act === 'exp') { setExpanded(!wrap.classList.contains('big')); return; }
      snapNow();
    });

    /* Full Blender viewport controls: MMB/Drag=Orbit, Shift+MMB/RMB/Move=Pan, Ctrl+MMB=Dolly, Wheel=Zoom to Cursor, 1/3/7/0=Views */
    var ptrs = new Map(), pinch0 = 0, zoom0 = 1, mid0 = null, pan0 = { x: 0, y: 0 }, mode = '';
    var sx = 0, sy = 0, mx0 = 330, my0 = 235, yaw0 = 0, pitch0 = 0, moved = false;

    function toCanvas(clientX, clientY) {
      var r = c.getBoundingClientRect();
      return { x: (clientX - r.left) * (W / (r.width || 1)), y: (clientY - r.top) * (H / (r.height || 1)), w: r.width || W, h: r.height || H };
    }

    c.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      e.stopPropagation();
      if (window.getSelection) window.getSelection().removeAllRanges();
      c.setPointerCapture(e.pointerId);
      ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
      c.hv = true;
      var pt = toCanvas(e.clientX, e.clientY);
      if (ptrs.size === 1) {
        sx = e.clientX; sy = e.clientY; mx0 = pt.x; my0 = pt.y;
        yaw0 = c.ty; pitch0 = c.tp; zoom0 = c.tz;
        pan0 = { x: c.tpx, y: c.tpy };
        moved = false;
        if (e.button === 1 && e.ctrlKey || (e.button === 0 && e.ctrlKey) || (e.button === 2 && e.altKey)) mode = 'zoom';
        else if (e.button === 2 || e.shiftKey || (e.button === 0 && c.tool === 'pan')) mode = 'pan';
        else mode = 'orbit';
        if (e.button === 1) e.preventDefault();
        c.classList.add('dragging');
        c.classList.toggle('pan-mode', mode === 'pan');
        c.classList.toggle('zooming', mode === 'zoom');
      } else if (ptrs.size === 2) {
        mode = 'pinch';
        var arr = Array.from(ptrs.values());
        pinch0 = Math.hypot(arr[0].x - arr[1].x, arr[0].y - arr[1].y);
        zoom0 = c.tz;
        var mMid = toCanvas((arr[0].x + arr[1].x) / 2, (arr[0].y + arr[1].y) / 2);
        mid0 = mMid;
        pan0 = { x: c.tpx, y: c.tpy };
      }
    });

    c.addEventListener('pointermove', function (e) {
      c.hv = true;
      if (!ptrs.has(e.pointerId)) return;
      ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (Math.hypot(e.clientX - sx, e.clientY - sy) > 4) moved = true;
      var r = c.getBoundingClientRect();
      if (ptrs.size === 1) {
        if (mode === 'pan') {
          c.tpx = pan0.x + (e.clientX - sx) * (W / (r.width || 1));
          c.tpy = pan0.y + (e.clientY - sy) * (H / (r.height || 1));
          clampView();
        } else if (mode === 'zoom') {
          var dyZ = (e.clientY - sy) / Math.max(120, r.height);
          var newZ = zoom0 * Math.exp(-dyZ * 2.6);
          c.tz = zoom0; c.tpx = pan0.x; c.tpy = pan0.y;
          zoomAt(newZ, mx0, my0);
        } else if (mode === 'orbit') {
          var dx = (e.clientX - sx) / Math.max(200, r.width);
          var dy = (e.clientY - sy) / Math.max(150, r.height);
          c.ty = yaw0 + dx * 2.2;
          c.tp = pitch0 + dy * 1.1;
          clampView();
        }
      } else if (ptrs.size === 2 && pinch0 > 10) {
        var arr = Array.from(ptrs.values());
        var dist = Math.hypot(arr[0].x - arr[1].x, arr[0].y - arr[1].y);
        var mid = toCanvas((arr[0].x + arr[1].x) / 2, (arr[0].y + arr[1].y) / 2);
        c.tpx = pan0.x + (mid.x - mid0.x);
        c.tpy = pan0.y + (mid.y - mid0.y);
        c.tz = zoom0 * (dist / pinch0);
        clampView();
      }
      snapNow();
    });

    function endPtr(e) {
      if (!moved && e.type === 'pointerup' && e.button === 0 && c._giz) {
        var pt = toCanvas(e.clientX, e.clientY);
        for (var i = 0; i < c._giz.length; i++) {
          var ax = c._giz[i];
          if (Math.hypot(pt.x - ax.p.x, pt.y - ax.p.y) < 12) {
            c.ty = ax.v[0]; c.tp = ax.v[1]; clampView(); snapNow(); break;
          }
        }
      }
      ptrs.delete(e.pointerId);
      if (ptrs.size < 2) pinch0 = 0;
      if (ptrs.size === 0) {
        mode = '';
        c.classList.remove('dragging', 'zooming');
        c.classList.toggle('pan-mode', c.tool === 'pan');
      }
    }
    c.addEventListener('pointerup', endPtr);
    c.addEventListener('pointercancel', endPtr);
    c.addEventListener('pointerleave', function () { c.hv = false; });
    c.addEventListener('mousedown', function (e) { e.preventDefault(); e.stopPropagation(); });
    c.addEventListener('selectstart', function (e) { e.preventDefault(); });
    wrap.addEventListener('mousedown', function (e) { e.preventDefault(); });
    wrap.addEventListener('selectstart', function (e) { e.preventDefault(); });
    c.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    c.addEventListener('dblclick', function (e) {
      e.preventDefault(); e.stopPropagation();
      if (window.getSelection) window.getSelection().removeAllRanges();
      resetView(); snapNow();
    });
    c.addEventListener('wheel', function (e) {
      e.preventDefault();
      c.hv = true;
      var pt = toCanvas(e.clientX, e.clientY);
      var factor = e.ctrlKey ? Math.exp(-e.deltaY * 0.008) : (e.deltaY < 0 ? 1.12 : 1 / 1.12);
      zoomAt(c.tz * factor, pt.x, pt.y);
      snapNow();
    }, { passive: false });

    g = c.g; pal(); syncGlobals(c);
    for (var i = 0; i < 180; i++) sc.step(.03);
    renderOne(c, 0);
    c.vis = false;
    new IntersectionObserver(function (es) {
      c.vis = es[0].isIntersecting;
      if (c.vis) renderOne(c, performance.now());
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
          c.yaw += (c.ty - c.yaw) * .18;
          c.pitch += (c.tp - c.pitch) * .18;
          c.zoom += (c.tz - c.zoom) * .22;
          c.px += (c.tpx - c.px) * .22;
          c.py += (c.tpy - c.py) * .22;
          g = c.g; setFs(c); pal(); syncGlobals(c);
          c.sc.step(dt * (c.hv ? 1.2 : 1)); c.sc.draw(ts);
        }
      });
      requestAnimationFrame(f);
    });
  }

  new MutationObserver(function () {
    pal();
    cvs.forEach(function (c) { if (c.sc && c.vis) renderOne(c, performance.now()); });
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
})();
