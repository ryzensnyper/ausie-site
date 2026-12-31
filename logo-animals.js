/* AU/SIE animal logo variants — koala and kangaroo marks in each theme language. */
(function (global) {
  "use strict";

  var AU_MAINLAND = [
    [0.68, 0.08], [0.71, 0.19], [0.76, 0.27], [0.85, 0.37], [0.92, 0.48],
    [0.88, 0.59], [0.84, 0.69], [0.74, 0.73], [0.67, 0.70], [0.63, 0.67],
    [0.57, 0.64], [0.52, 0.59], [0.42, 0.56], [0.31, 0.59], [0.21, 0.64],
    [0.12, 0.65], [0.10, 0.56], [0.08, 0.44], [0.11, 0.30], [0.22, 0.24],
    [0.33, 0.16], [0.46, 0.10], [0.53, 0.14], [0.54, 0.22], [0.61, 0.24],
    [0.65, 0.17]
  ];
  var AU_TASMANIA = [
    [0.73, 0.79], [0.77, 0.805], [0.81, 0.79], [0.80, 0.86], [0.77, 0.895], [0.74, 0.855]
  ];

  function lerp(a, b, t) { return a + (b - a) * t; }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }
  function easeInOutQuart(t) { return t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2; }
  function easeInOut(t) { return t * t * (3 - 2 * t); }
  function hash(i) {
    var x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  }

  function tracePoly(ctx, poly, ox, oy, scale) {
    ctx.beginPath();
    for (var i = 0; i < poly.length; i++) {
      var x = ox + (poly[i][0] - 0.5) * scale;
      var y = oy + (poly[i][1] - 0.5) * scale;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
  }

  function layoutOf(w, h, compact) {
    if (compact) {
      return { compact: true, cx: w * 0.5, cy: h * 0.54, scale: Math.min(w, h) * 0.96, wx: 0, wy: 0, titleSize: 0 };
    }
    return {
      compact: false,
      cx: w * 0.32,
      cy: h * 0.50,
      scale: Math.min(w * 0.46, h * 0.78),
      wx: w * 0.71,
      wy: h * 0.46,
      titleSize: Math.max(22, Math.min(48, w * 0.082))
    };
  }

  function rooLayout(w, h, compact) {
    var L = layoutOf(w, h, compact);
    var top = 0.92;
    var bot = 0.62;
    var pad = compact ? 2 : 16;
    var scale = Math.min(
      compact ? Math.min(w, h) * 0.62 : w * 0.34,
      (h - pad * 2) / (top + bot)
    );
    if (!compact) {
      L.cx = w * 0.27;
      var wordLeft = L.wx - L.titleSize * 1.9;
      var maxScale = (wordLeft - 14 - L.cx) / 0.62;
      if (scale > maxScale) scale = Math.max(48, maxScale);
    }
    L.scale = scale;
    L.cy = pad + top * scale;
    return L;
  }

  function koalaLayout(w, h, compact) {
    var L = layoutOf(w, h, compact);
    if (compact) {
      L.scale = Math.min(w, h) * 0.78;
      L.cy = h * 0.50;
      return L;
    }
    L.cx = w * 0.27;
    L.cy = h * 0.48;
    L.scale = Math.min(w * 0.40, h * 0.72);
    var wordLeft = L.wx - L.titleSize * 1.9;
    var maxScale = (wordLeft - 12 - L.cx) / 0.92;
    if (L.scale > maxScale) L.scale = Math.max(64, maxScale);
    return L;
  }

  function drawWord(ctx, w, L, p, color, dim, caption, captionOn) {
    if (L.compact) return;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "700 " + L.titleSize + "px 'IBM Plex Mono', ui-monospace, monospace";
    if (p > 0.25) {
      ctx.shadowColor = color;
      ctx.shadowBlur = 16 * p;
    }
    ctx.fillStyle = p > 0.4 ? color : dim;
    ctx.fillText("AU/SIE", L.wx, L.wy);
    ctx.shadowBlur = 0;
    if (w >= 500 && caption) {
      ctx.font = "500 11px 'IBM Plex Mono', ui-monospace, monospace";
      ctx.fillStyle = captionOn;
      ctx.fillText(caption, L.wx, L.wy + L.titleSize * 0.72);
    }
  }

  function drawAusGhost(ctx, cx, cy, scale, stroke, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1;
    tracePoly(ctx, AU_MAINLAND, cx + scale * 0.34, cy + scale * 0.22, scale * 0.30);
    ctx.stroke();
    tracePoly(ctx, AU_TASMANIA, cx + scale * 0.34, cy + scale * 0.22, scale * 0.30);
    ctx.stroke();
    ctx.restore();
  }

  function fillStroke(ctx, fill, stroke, lineW) {
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lineW || 1.6;
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      ctx.stroke();
    }
  }

  /* ---------- kangaroo silhouette + bound cycle ---------- */

  var OUTLINE_KEYS = [
    "tailTip", "tailTopA", "tailTopB", "tailBase", "rump", "back", "nape",
    "earBackBase", "earBackTip", "earBackIn", "earFrontBase", "earFrontTip", "earFrontIn",
    "forehead", "muzzleTop", "nose", "chin", "throat",
    "paw", "wrist", "chest", "belly",
    "knee", "shin", "toeTop", "toe", "sole", "heel",
    "ankleBack", "thighBack", "tailBotB", "tailBotA"
  ];

  function poseFrom(list, lift) {
    var pose = { lift: lift || 0 };
    var i;
    for (i = 0; i < OUTLINE_KEYS.length; i++) {
      pose[OUTLINE_KEYS[i]] = { x: list[i][0], y: list[i][1] };
    }
    pose.eye = { x: list[13][0] - 0.02, y: list[13][1] + 0.02 };
    pose.pouchA = { x: pose.belly.x - 0.12, y: pose.belly.y - 0.06 };
    pose.pouchB = { x: pose.chest.x + 0.06, y: pose.belly.y + 0.01 };
    pose.farHip = { x: pose.thighBack.x - 0.02, y: pose.thighBack.y };
    pose.farKnee = { x: pose.knee.x - 0.16, y: pose.knee.y + 0.02 };
    pose.farAnkle = { x: pose.heel.x - 0.06, y: pose.heel.y - 0.04 };
    pose.farToe = { x: pose.toe.x - 0.18, y: pose.toe.y - 0.02 };
    return pose;
  }

  function setFarLeg(pose, hip, knee, ankle, toe) {
    pose.farHip = { x: hip[0], y: hip[1] };
    pose.farKnee = { x: knee[0], y: knee[1] };
    pose.farAnkle = { x: ankle[0], y: ankle[1] };
    pose.farToe = { x: toe[0], y: toe[1] };
    return pose;
  }

  /* Side profile facing right. Thick tapering tail, Z hind leg, long foot, small raised forearms. */
  var ROO_STAND = setFarLeg(poseFrom([
    [-1.08, 0.08], [-0.86, -0.02], [-0.60, -0.10], [-0.36, -0.14], [-0.20, -0.10], [-0.10, -0.28], [0.00, -0.46],
    [-0.02, -0.58], [-0.08, -0.92], [0.06, -0.56], [0.12, -0.60], [0.18, -0.96], [0.26, -0.56],
    [0.28, -0.48], [0.42, -0.44], [0.60, -0.36], [0.46, -0.24], [0.26, -0.18],
    [0.36, -0.02], [0.24, 0.08], [0.12, 0.02], [0.08, 0.16],
    [0.28, 0.26], [0.04, 0.40], [0.32, 0.52], [0.58, 0.56], [0.06, 0.58], [-0.18, 0.50],
    [-0.10, 0.32], [-0.08, 0.12], [-0.56, 0.14], [-0.86, 0.20]
  ], 0), [-0.16, 0.10], [-0.02, 0.30], [-0.22, 0.46], [-0.02, 0.52]);

  var ROO_CROUCH = setFarLeg(poseFrom([
    [-1.00, 0.34], [-0.78, 0.26], [-0.54, 0.20], [-0.32, 0.16], [-0.16, 0.18], [-0.06, 0.00], [0.04, -0.18],
    [0.02, -0.30], [-0.04, -0.60], [0.10, -0.28], [0.16, -0.32], [0.22, -0.64], [0.30, -0.28],
    [0.32, -0.20], [0.46, -0.16], [0.62, -0.10], [0.48, 0.00], [0.28, 0.06],
    [0.38, 0.16], [0.26, 0.24], [0.14, 0.18], [0.10, 0.32],
    [0.30, 0.40], [0.06, 0.50], [0.34, 0.56], [0.58, 0.58], [0.08, 0.60], [-0.16, 0.54],
    [-0.08, 0.42], [-0.06, 0.28], [-0.52, 0.36], [-0.80, 0.42]
  ], 0), [-0.14, 0.26], [0.00, 0.42], [-0.20, 0.52], [0.00, 0.56]);

  var ROO_LAUNCH = setFarLeg(poseFrom([
    [-1.10, -0.02], [-0.86, -0.08], [-0.60, -0.12], [-0.36, -0.14], [-0.20, -0.12], [-0.10, -0.30], [0.00, -0.48],
    [-0.02, -0.60], [-0.08, -0.94], [0.06, -0.58], [0.12, -0.62], [0.18, -0.98], [0.26, -0.58],
    [0.28, -0.50], [0.42, -0.46], [0.60, -0.38], [0.46, -0.26], [0.26, -0.20],
    [0.36, -0.04], [0.24, 0.06], [0.12, 0.00], [0.08, 0.12],
    [0.16, 0.20], [-0.06, 0.32], [0.16, 0.44], [0.40, 0.48], [-0.04, 0.50], [-0.22, 0.42],
    [-0.14, 0.26], [-0.12, 0.08], [-0.58, 0.04], [-0.88, 0.06]
  ], 0.10), [-0.20, 0.06], [-0.08, 0.24], [-0.28, 0.38], [-0.08, 0.44]);

  var ROO_AIR = setFarLeg(poseFrom([
    [-1.22, -0.18], [-0.94, -0.22], [-0.64, -0.20], [-0.36, -0.14], [-0.16, -0.06], [-0.06, -0.24], [0.04, -0.42],
    [0.02, -0.54], [-0.04, -0.86], [0.10, -0.52], [0.16, -0.56], [0.22, -0.90], [0.30, -0.52],
    [0.32, -0.44], [0.46, -0.40], [0.64, -0.32], [0.50, -0.20], [0.30, -0.14],
    [0.42, -0.02], [0.30, 0.08], [0.16, 0.02], [0.08, 0.12],
    [-0.22, 0.08], [-0.54, 0.06], [-0.86, 0.02], [-1.12, -0.02], [-0.78, 0.12], [-0.42, 0.12],
    [-0.34, -0.02], [-0.32, -0.08], [-0.76, -0.08], [-1.06, -0.10]
  ], 0.24), [-0.38, -0.02], [-0.66, -0.02], [-0.94, -0.06], [-1.16, -0.10]);

  var ROO_LAND = setFarLeg(poseFrom([
    [-1.02, 0.04], [-0.80, -0.02], [-0.54, -0.06], [-0.32, -0.08], [-0.18, -0.04], [-0.08, -0.22], [0.02, -0.40],
    [0.00, -0.52], [-0.06, -0.84], [0.08, -0.50], [0.14, -0.54], [0.20, -0.88], [0.28, -0.50],
    [0.30, -0.42], [0.44, -0.38], [0.62, -0.30], [0.48, -0.18], [0.28, -0.12],
    [0.38, 0.04], [0.26, 0.14], [0.14, 0.08], [0.10, 0.22],
    [0.26, 0.32], [0.04, 0.44], [0.32, 0.54], [0.58, 0.58], [0.06, 0.60], [-0.16, 0.52],
    [-0.08, 0.36], [-0.06, 0.16], [-0.54, 0.12], [-0.82, 0.14]
  ], 0.02), [-0.14, 0.14], [0.00, 0.34], [-0.20, 0.48], [0.00, 0.54]);

  function copyPose(src) {
    var out = { lift: src.lift || 0 };
    var k;
    for (k in src) {
      if (!src.hasOwnProperty(k) || k === "lift" || k === "cycle") continue;
      if (src[k] && typeof src[k].x === "number") out[k] = { x: src[k].x, y: src[k].y };
    }
    if (src.cycle != null) out.cycle = src.cycle;
    return out;
  }

  function mixPose(a, b, t) {
    t = easeInOut(clamp(t, 0, 1));
    var out = copyPose(a);
    var k;
    for (k in b) {
      if (!b.hasOwnProperty(k)) continue;
      if (k === "lift") out.lift = lerp(a.lift || 0, b.lift || 0, t);
      else if (b[k] && typeof b[k].x === "number" && a[k]) {
        out[k] = { x: lerp(a[k].x, b[k].x, t), y: lerp(a[k].y, b[k].y, t) };
      }
    }
    return out;
  }

  function boundCycle(time, speed) {
    return (time * (speed || 0.72)) % 1;
  }

  function poseAt(cycle) {
    if (cycle < 0.18) return mixPose(ROO_STAND, ROO_CROUCH, cycle / 0.18);
    if (cycle < 0.32) return mixPose(ROO_CROUCH, ROO_LAUNCH, (cycle - 0.18) / 0.14);
    if (cycle < 0.62) return mixPose(ROO_LAUNCH, ROO_AIR, (cycle - 0.32) / 0.30);
    if (cycle < 0.80) return mixPose(ROO_AIR, ROO_LAND, (cycle - 0.62) / 0.18);
    return mixPose(ROO_LAND, ROO_STAND, (cycle - 0.80) / 0.20);
  }

  function idlePose(time) {
    var pose = copyPose(ROO_STAND);
    var breath = Math.sin(time * 1.5) * 0.008;
    pose.chest.y += breath;
    pose.belly.y += breath * 0.5;
    pose.earFrontTip.y += Math.sin(time * 2.1) * 0.014;
    pose.earBackTip.y += Math.sin(time * 2.1 + 0.4) * 0.01;
    pose.tailTip.y += Math.sin(time * 1.15) * 0.016;
    return pose;
  }

  function rooPose(time, p) {
    if (p < 0.28) return idlePose(time);
    var cycle = boundCycle(time, 0.62 + p * 0.28);
    var bound = poseAt(cycle);
    bound.cycle = cycle;
    if (p >= 0.92) return bound;
    var mixed = mixPose(idlePose(time), bound, (p - 0.28) / 0.64);
    mixed.cycle = cycle;
    return mixed;
  }

  function mapPt(pt, cx, cy, scale, ox, oy) {
    return { x: cx + pt.x * scale + (ox || 0), y: cy + pt.y * scale + (oy || 0) };
  }

  function outlineMapped(pose, cx, cy, scale, ox, oy) {
    var lift = (pose.lift || 0) * scale;
    var pts = [];
    var i;
    for (i = 0; i < OUTLINE_KEYS.length; i++) {
      pts.push(mapPt(pose[OUTLINE_KEYS[i]], cx, cy, scale, ox, (oy || 0) - lift));
    }
    return pts;
  }

  function traceSmooth(ctx, pts) {
    var n = pts.length;
    var i, p, q;
    ctx.beginPath();
    ctx.moveTo((pts[n - 1].x + pts[0].x) * 0.5, (pts[n - 1].y + pts[0].y) * 0.5);
    for (i = 0; i < n; i++) {
      p = pts[i];
      q = pts[(i + 1) % n];
      ctx.quadraticCurveTo(p.x, p.y, (p.x + q.x) * 0.5, (p.y + q.y) * 0.5);
    }
    ctx.closePath();
  }

  function drawKangaroo(ctx, pose, cx, cy, scale, ox, oy, opt) {
    opt = opt || {};
    var lift = (pose.lift || 0) * scale;
    var yOff = (oy || 0) - lift;
    var pts = outlineMapped(pose, cx, cy, scale, ox, oy);
    var eye = mapPt(pose.eye, cx, cy, scale, ox, yOff);
    var pouchA = mapPt(pose.pouchA, cx, cy, scale, ox, yOff);
    var pouchB = mapPt(pose.pouchB, cx, cy, scale, ox, yOff);
    var farHip = mapPt(pose.farHip, cx, cy, scale, ox, yOff);
    var farKnee = mapPt(pose.farKnee, cx, cy, scale, ox, yOff);
    var farAnkle = mapPt(pose.farAnkle, cx, cy, scale, ox, yOff);
    var farToe = mapPt(pose.farToe, cx, cy, scale, ox, yOff);

    ctx.save();
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    if (opt.farAlpha !== 0) {
      ctx.beginPath();
      ctx.moveTo(farHip.x, farHip.y);
      ctx.quadraticCurveTo(farKnee.x, farKnee.y, farAnkle.x, farAnkle.y);
      ctx.lineTo(farToe.x, farToe.y);
      ctx.strokeStyle = opt.far || opt.stroke || opt.fill || "#ffffff";
      ctx.globalAlpha = opt.farAlpha == null ? 0.7 : opt.farAlpha;
      ctx.lineWidth = Math.max(2.4, scale * 0.045);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    traceSmooth(ctx, pts);
    fillStroke(ctx, opt.fill, opt.stroke, opt.lineW || 1.7);

    ctx.beginPath();
    ctx.moveTo(pouchA.x, pouchA.y);
    ctx.quadraticCurveTo((pouchA.x + pouchB.x) * 0.5, Math.max(pouchA.y, pouchB.y) + scale * 0.13, pouchB.x, pouchB.y);
    ctx.quadraticCurveTo((pouchA.x + pouchB.x) * 0.52, (pouchA.y + pouchB.y) * 0.5 + scale * 0.03, pouchA.x, pouchA.y);
    ctx.closePath();
    if (opt.pouchFill) {
      ctx.fillStyle = opt.pouchFill;
      ctx.fill();
    }
    ctx.strokeStyle = opt.pouch || opt.stroke || opt.fill || "#ffffff";
    ctx.lineWidth = Math.max(1.8, (opt.lineW || 1.7) * 1.45);
    ctx.stroke();

    if (opt.joey) {
      var jx = (pouchA.x + pouchB.x) * 0.5;
      var jy = (pouchA.y + pouchB.y) * 0.5 - scale * 0.03 * opt.joey;
      var js = scale * 0.11 * opt.joey;
      ctx.beginPath();
      ctx.moveTo(jx - js * 0.35, jy + js * 0.2);
      ctx.lineTo(jx - js * 0.55, jy - js * 0.85);
      ctx.lineTo(jx - js * 0.12, jy - js * 0.15);
      ctx.lineTo(jx + js * 0.05, jy - js * 0.95);
      ctx.lineTo(jx + js * 0.28, jy - js * 0.1);
      ctx.lineTo(jx + js * 0.7, jy + js * 0.05);
      ctx.lineTo(jx + js * 0.25, jy + js * 0.35);
      ctx.closePath();
      fillStroke(ctx, opt.joeyFill || opt.fill, opt.joeyStroke || opt.stroke, 1.1);
      ctx.beginPath();
      ctx.arc(jx + js * 0.22, jy + js * 0.02, Math.max(0.9, js * 0.08), 0, Math.PI * 2);
      ctx.fillStyle = opt.eye || "#f8fafc";
      ctx.fill();
    }

    ctx.beginPath();
    ctx.arc(eye.x, eye.y, Math.max(1.3, scale * 0.014), 0, Math.PI * 2);
    ctx.fillStyle = opt.eye || "#f4fff8";
    ctx.fill();
    ctx.restore();

    return {
      toe: mapPt(pose.toe, cx, cy, scale, ox, yOff),
      eye: eye,
      pouchA: pouchA,
      pouchB: pouchB
    };
  }

  /* ---------- koala anatomy ---------- */

  function spoonNosePath(ctx, x, y, w, h) {
    ctx.beginPath();
    ctx.moveTo(x - w * 0.14, y - h * 0.46);
    ctx.quadraticCurveTo(x, y - h * 0.54, x + w * 0.14, y - h * 0.46);
    ctx.bezierCurveTo(x + w * 0.16, y - h * 0.20, x + w * 0.48, y - h * 0.14, x + w * 0.52, y + h * 0.12);
    ctx.bezierCurveTo(x + w * 0.56, y + h * 0.40, x + w * 0.28, y + h * 0.54, x, y + h * 0.52);
    ctx.bezierCurveTo(x - w * 0.28, y + h * 0.54, x - w * 0.56, y + h * 0.40, x - w * 0.52, y + h * 0.12);
    ctx.bezierCurveTo(x - w * 0.48, y - h * 0.14, x - w * 0.16, y - h * 0.20, x - w * 0.14, y - h * 0.46);
    ctx.closePath();
  }

  function koalaHeadPath(ctx, cx, cy, hw, hh) {
    ctx.beginPath();
    ctx.moveTo(cx - hw, cy + hh * 0.08);
    ctx.bezierCurveTo(cx - hw * 1.02, cy - hh * 0.42, cx - hw * 0.62, cy - hh * 0.92, cx - hw * 0.18, cy - hh * 0.86);
    ctx.quadraticCurveTo(cx, cy - hh * 0.70, cx + hw * 0.18, cy - hh * 0.86);
    ctx.bezierCurveTo(cx + hw * 0.62, cy - hh * 0.92, cx + hw * 1.02, cy - hh * 0.42, cx + hw, cy + hh * 0.08);
    ctx.bezierCurveTo(cx + hw * 1.04, cy + hh * 0.62, cx + hw * 0.52, cy + hh * 0.98, cx, cy + hh * 0.90);
    ctx.bezierCurveTo(cx - hw * 0.52, cy + hh * 0.98, cx - hw * 1.04, cy + hh * 0.62, cx - hw, cy + hh * 0.08);
    ctx.closePath();
  }

  function fluffyEar(ctx, x, y, r, side, pal, compact) {
    var i, a, wob, n, px, py;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(side * 0.38);

    n = compact ? 16 : 26;
    for (i = 0; i < n; i++) {
      a = -Math.PI * 0.95 + (i / Math.max(1, n - 1)) * Math.PI * 1.9;
      if (Math.cos(a) * side < -0.12) continue;
      wob = hash(i * 2.7 + side * 11);
      px = Math.cos(a) * r * (0.78 + wob * 0.10);
      py = Math.sin(a) * r * (0.92 + wob * 0.08);
      ctx.beginPath();
      ctx.ellipse(px, py, r * (0.16 + wob * 0.06), r * (0.11 + wob * 0.05), a, 0, Math.PI * 2);
      ctx.fillStyle = i % 2 === 0 ? pal.fluff : pal.fur;
      ctx.globalAlpha = 0.94;
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(
        px + Math.cos(a) * r * 0.10,
        py + Math.sin(a) * r * 0.10,
        r * (0.10 + wob * 0.04),
        r * (0.07 + wob * 0.03),
        a + 0.3,
        0, Math.PI * 2
      );
      ctx.fillStyle = pal.fluff;
      ctx.globalAlpha = 0.88;
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.58, r * 0.74, 0, 0, Math.PI * 2);
    fillStroke(ctx, pal.fur, pal.line, compact ? 1 : 1.2);

    ctx.beginPath();
    ctx.ellipse(side * r * 0.02, r * 0.04, r * 0.24, r * 0.34, side * 0.08, 0, Math.PI * 2);
    fillStroke(ctx, pal.inner, null, 0);

    n = compact ? 5 : 8;
    ctx.lineCap = "round";
    for (i = 0; i < n; i++) {
      wob = hash(i * 4.1 + side);
      a = -0.55 + (i / Math.max(1, n - 1)) * 1.15;
      ctx.strokeStyle = pal.fluff;
      ctx.globalAlpha = 0.45 + wob * 0.25;
      ctx.lineWidth = Math.max(0.9, r * 0.04);
      ctx.beginPath();
      ctx.moveTo(side * r * 0.01, r * 0.06);
      ctx.quadraticCurveTo(
        Math.cos(a) * r * 0.10,
        Math.sin(a) * r * 0.08,
        Math.cos(a) * r * (0.16 + wob * 0.04),
        Math.sin(a) * r * 0.14
      );
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  function cheekFur(ctx, cx, cy, s, fluff, fur, compact) {
    var side, i, wob, n;
    n = compact ? 6 : 10;
    for (side = -1; side <= 1; side += 2) {
      for (i = 0; i < n; i++) {
        wob = hash(i + side * 5);
        ctx.beginPath();
        ctx.ellipse(
          cx + side * s * (0.46 + wob * 0.03),
          cy + s * (0.00 + i * 0.018),
          s * (0.034 + wob * 0.012),
          s * (0.020 + wob * 0.008),
          side * 0.4,
          0, Math.PI * 2
        );
        ctx.fillStyle = i % 2 ? fluff : fur;
        ctx.globalAlpha = 0.72 + wob * 0.22;
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }

  function drawKoalaEyes(ctx, cx, noseY, noseH, noseW, compact, blink, scale) {
    var eyeY = noseY - noseH * 0.58;
    var eyeDX = noseW * 0.20;
    var r = Math.max(compact ? 1.8 : 2.8, (scale || noseW) * 0.020);
    var side;
    if (blink) {
      ctx.strokeStyle = "#1a140e";
      ctx.lineWidth = Math.max(1.2, r * 0.5);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(cx - eyeDX - r * 1.05, eyeY);
      ctx.quadraticCurveTo(cx - eyeDX, eyeY + r * 0.28, cx - eyeDX + r * 1.05, eyeY);
      ctx.moveTo(cx + eyeDX - r * 1.05, eyeY);
      ctx.quadraticCurveTo(cx + eyeDX, eyeY + r * 0.28, cx + eyeDX + r * 1.05, eyeY);
      ctx.stroke();
      return;
    }
    for (side = -1; side <= 1; side += 2) {
      ctx.beginPath();
      ctx.ellipse(cx + side * eyeDX, eyeY, r * 1.05, r * 0.92, 0, 0, Math.PI * 2);
      ctx.fillStyle = "#120e0a";
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx + side * eyeDX + r * 0.28, eyeY - r * 0.28, Math.max(0.45, r * 0.28), 0, Math.PI * 2);
      ctx.fillStyle = "#fffaf2";
      ctx.fill();
    }
  }

  function drawKoalaBody(ctx, cx, cy, s, fur, belly, stroke, lineW) {
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.22, cy + s * 0.10);
    ctx.bezierCurveTo(cx - s * 0.36, cy + s * 0.18, cx - s * 0.38, cy + s * 0.42, cx - s * 0.18, cy + s * 0.54);
    ctx.quadraticCurveTo(cx, cy + s * 0.62, cx + s * 0.18, cy + s * 0.54);
    ctx.bezierCurveTo(cx + s * 0.38, cy + s * 0.42, cx + s * 0.36, cy + s * 0.18, cx + s * 0.22, cy + s * 0.10);
    ctx.closePath();
    fillStroke(ctx, fur, stroke, lineW);
  }

  function drawClingingLimbs(ctx, cx, cy, s, compact, fur, stroke, paw) {
    var side, claw;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (side = -1; side <= 1; side += 2) {
      ctx.beginPath();
      ctx.moveTo(cx + side * s * 0.14, cy + s * 0.16);
      ctx.bezierCurveTo(
        cx + side * s * 0.46, cy + s * 0.18,
        cx + side * s * 0.54, cy + s * 0.36,
        cx + side * s * 0.34, cy + s * 0.50
      );
      ctx.bezierCurveTo(
        cx + side * s * 0.18, cy + s * 0.58,
        cx + side * s * 0.04, cy + s * 0.50,
        cx + side * s * 0.08, cy + s * 0.40
      );
      ctx.bezierCurveTo(
        cx + side * s * 0.22, cy + s * 0.38,
        cx + side * s * 0.32, cy + s * 0.28,
        cx + side * s * 0.16, cy + s * 0.22
      );
      ctx.closePath();
      fillStroke(ctx, fur, stroke, compact ? 1 : 1.25);

      ctx.beginPath();
      ctx.ellipse(cx + side * s * 0.16, cy + s * 0.50, s * 0.058, s * 0.032, side * 0.18, 0, Math.PI * 2);
      fillStroke(ctx, paw, stroke, 1.05);
      ctx.beginPath();
      ctx.ellipse(cx + side * s * 0.30, cy + s * 0.48, s * 0.050, s * 0.028, side * 0.42, 0, Math.PI * 2);
      fillStroke(ctx, paw, stroke, 1.05);

      ctx.beginPath();
      ctx.ellipse(cx + side * s * 0.10, cy + s * 0.58, s * 0.046, s * 0.026, side * 0.12, 0, Math.PI * 2);
      fillStroke(ctx, paw, stroke, 1.0);

      ctx.strokeStyle = stroke;
      ctx.lineWidth = compact ? 0.8 : 1.15;
      for (claw = 0; claw < 3; claw++) {
        ctx.beginPath();
        ctx.moveTo(cx + side * s * (0.12 + claw * 0.022), cy + s * 0.50);
        ctx.quadraticCurveTo(
          cx + side * s * (0.11 + claw * 0.022),
          cy + s * 0.545,
          cx + side * s * (0.145 + claw * 0.020),
          cy + s * 0.575
        );
        ctx.stroke();
      }
    }
  }

  function drawKoalaFace(ctx, cx, cy, s, compact, pal) {
    fluffyEar(ctx, cx - s * 0.44, cy - s * 0.14, s * 0.28, -1, pal, compact);
    fluffyEar(ctx, cx + s * 0.44, cy - s * 0.14, s * 0.28, 1, pal, compact);
    koalaHeadPath(ctx, cx, cy - s * 0.02, s * 0.50, s * 0.28);
    fillStroke(ctx, pal.head, pal.line, compact ? 1.2 : 1.8);
    cheekFur(ctx, cx, cy - s * 0.02, s, pal.fluff, pal.fur, compact);
    return { nw: s * 0.52, nh: s * 0.40, ny: cy + s * 0.06 };
  }

  /* ---------- Obsidian ASCII kangaroo ---------- */

  var ASCII_RAMP = " .'`^\",:;Il!i><~+_-?][}{1)(|\\/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$";
  var ASCII_DUST = [".", ":", "'", "`", ",", "+", "*", "#", "@"];

  function ensureMask(st, key, w, h) {
    var slot = st[key];
    if (slot && slot.w === w && slot.h === h) return slot;
    var c = document.createElement("canvas");
    c.width = Math.max(1, w);
    c.height = Math.max(1, h);
    slot = { canvas: c, ctx: c.getContext("2d", { willReadFrequently: true }), w: w, h: h };
    st[key] = slot;
    return slot;
  }

  function paintRooMask(mask, pose, L, ox, oy) {
    var m = mask.ctx;
    m.setTransform(1, 0, 0, 1, 0, 0);
    m.fillStyle = "#000";
    m.fillRect(0, 0, mask.w, mask.h);
    var g = m.createLinearGradient(L.cx - L.scale * 0.15, L.cy - L.scale * 0.92, L.cx + L.scale * 0.28, L.cy + L.scale * 0.58);
    g.addColorStop(0, "#ffffff");
    g.addColorStop(0.18, "#d8d8d8");
    g.addColorStop(0.42, "#8a8a8a");
    g.addColorStop(0.70, "#3a3a3a");
    g.addColorStop(1, "#101010");
    drawKangaroo(m, pose, L.cx, L.cy, L.scale, ox, oy, {
      fill: g,
      stroke: "#ffffff",
      lineW: Math.max(2.2, L.scale * 0.018),
      eye: "#ffffff",
      pouch: "#ffffff",
      pouchFill: "rgba(255,255,255,0.34)",
      far: "#e8e8e8",
      farAlpha: 0.95
    });
    var yOff = oy - (pose.lift || 0) * L.scale;
    var belly = mapPt(pose.belly, L.cx, L.cy, L.scale, ox, yOff);
    var back = mapPt(pose.back, L.cx, L.cy, L.scale, ox, yOff);
    m.globalCompositeOperation = "source-atop";
    var shade = m.createRadialGradient(belly.x, belly.y, L.scale * 0.02, belly.x + L.scale * 0.04, belly.y + L.scale * 0.06, L.scale * 0.34);
    shade.addColorStop(0, "rgba(0,0,0,0.62)");
    shade.addColorStop(1, "rgba(0,0,0,0)");
    m.fillStyle = shade;
    m.fillRect(0, 0, mask.w, mask.h);
    var hi = m.createRadialGradient(back.x - L.scale * 0.04, back.y - L.scale * 0.08, L.scale * 0.02, back.x, back.y, L.scale * 0.42);
    hi.addColorStop(0, "rgba(255,255,255,0.55)");
    hi.addColorStop(1, "rgba(255,255,255,0)");
    m.fillStyle = hi;
    m.fillRect(0, 0, mask.w, mask.h);
    m.globalCompositeOperation = "source-over";
  }

  function drawObsidianRoo(ctx, w, h, time, st, compact) {
    var p = easeInOutQuart(st.progress);
    var L = rooLayout(w, h, compact);
    var pose = rooPose(time, p);
    var ox = st.mouseX * (compact ? 3 : 8) * p;
    var oy = st.mouseY * (compact ? 2 : 5) * p;
    var step = compact ? 3 : 2;
    var fontPx = compact ? 5.6 : 5.8;
    var mask = ensureMask(st, "asciiMask", w, h);

    ctx.fillStyle = "#05070a";
    ctx.fillRect(0, 0, w, h);

    if (!compact) {
      ctx.strokeStyle = "rgba(255,255,255,0.035)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      var gx, gy;
      for (gx = 0; gx < w; gx += 22) { ctx.moveTo(gx, 0); ctx.lineTo(gx, h); }
      for (gy = 0; gy < h; gy += 22) { ctx.moveTo(0, gy); ctx.lineTo(w, gy); }
      ctx.stroke();
      ctx.fillStyle = "rgba(52, 255, 195, 0.55)";
      ctx.font = "500 11px 'IBM Plex Mono', ui-monospace, monospace";
      ctx.textAlign = "left";
      ctx.fillText("ausie@adl:~$ bound --roo", 14, 16);
    }

    drawAusGhost(ctx, L.cx, L.cy, L.scale, "#34ffc3", 0.12 + 0.08 * p);
    ctx.save();
    ctx.globalAlpha = 0.55;
    drawKangaroo(ctx, pose, L.cx, L.cy, L.scale, ox, oy, {
      stroke: "#9dffdf",
      lineW: compact ? 1.1 : 1.5,
      pouch: "#d8fff2",
      eye: "#eafff8",
      far: "#1f8f6c",
      farAlpha: 0.45
    });
    ctx.restore();
    paintRooMask(mask, pose, L, ox, oy);
    var img = mask.ctx.getImageData(0, 0, w, h).data;

    var mx = (st.mouseX * 0.5 + 0.5) * w;
    var my = (st.mouseY * 0.5 + 0.5) * h;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    var x, y, idx, lum, edge, ch, dx, dy, d, reach, force, flicker, rampI;
    for (y = 2; y < h - 2; y += step) {
      for (x = 2; x < w - 2; x += step) {
        idx = ((y | 0) * w + (x | 0)) * 4;
        lum = img[idx] / 255;
        if (lum < 0.08) continue;
        edge = false;
        if (x + step < w && img[((y | 0) * w + ((x + step) | 0)) * 4] / 255 < 0.08) edge = true;
        if (!edge && y + step < h && img[(((y + step) | 0) * w + (x | 0)) * 4] / 255 < 0.08) edge = true;
        rampI = Math.min(ASCII_RAMP.length - 1, Math.floor(Math.pow(lum, 0.72) * (ASCII_RAMP.length - 1)));
        ch = edge ? (lum > 0.38 ? "@" : "#") : ASCII_RAMP.charAt(Math.max(1, rampI));
        dx = x;
        dy = y;
        if (st.hovered) {
          d = Math.hypot(dx - mx, dy - my);
          reach = compact ? 24 : 54;
          if (d < reach && d > 0.1) {
            force = (1 - d / reach) * (compact ? 3 : 8);
            dx += ((dx - mx) / d) * force;
            dy += ((dy - my) / d) * force;
          }
        }
        flicker = 0.84 + 0.16 * Math.sin(time * 7 + x * 0.05 + y * 0.04);
        ctx.fillStyle = edge
          ? "rgba(220, 255, 246, " + (0.94 + 0.06 * flicker) + ")"
          : "rgba(14, 176, 128, " + (0.08 + Math.pow(lum, 0.85) * 0.90 * flicker) + ")";
        ctx.font = (edge ? 700 : 600) + " " + fontPx + "px 'IBM Plex Mono', ui-monospace, monospace";
        ctx.fillText(ch, dx, dy);
      }
    }

    var cycle = pose.cycle || 0;
    if (!st.dust) st.dust = [];
    if (p > 0.45 && cycle > 0.74 && cycle < 0.90) {
      var foot = mapPt(pose.toe, L.cx, L.cy, L.scale, ox, oy - (pose.lift || 0) * L.scale);
      if (!st.dustBurst || time - st.dustBurst > 0.28) {
        st.dustBurst = time;
        var di;
        for (di = 0; di < (compact ? 22 : 86); di++) {
          st.dust.push({
            x: foot.x + (Math.random() - 0.45) * 56,
            y: foot.y - Math.random() * 10,
            vx: -16 - Math.random() * 130,
            vy: -40 - Math.random() * 90,
            life: 0.55 + Math.random() * 0.55,
            age: 0,
            ch: ASCII_DUST[di % ASCII_DUST.length]
          });
        }
      }
    }
    var dustNext = [];
    var k;
    for (k = 0; k < st.dust.length; k++) {
      var du = st.dust[k];
      du.age += 0.016;
      du.x += du.vx * 0.016;
      du.y += du.vy * 0.016;
      du.vy += 86 * 0.016;
      if (du.age < du.life) {
        ctx.fillStyle = "rgba(150, 255, 226, " + (1 - du.age / du.life) * 0.95 + ")";
        ctx.font = "700 " + (compact ? 10 : 14) + "px 'IBM Plex Mono', ui-monospace, monospace";
        ctx.fillText(du.ch, du.x, du.y);
        dustNext.push(du);
      }
    }
    st.dust = dustNext;

    drawWord(
      ctx, w, L, p, "#e9fff8", "rgba(210,230,236,0.88)",
      p > 0.55 ? "ASCII KANGAROO · BOUND CYCLE" : "TERMINAL ROO · HOVER TO BOUND",
      "rgba(130, 230, 200, " + (0.4 + 0.5 * p) + ")"
    );
  }

  /* ---------- Copper PCB koala ---------- */

  function strokeTrace(ctx, tr, cx, cy, s, tMax, color, width) {
    var total = tr.length - 1;
    var drawn = tMax * total;
    var k, f;
    ctx.beginPath();
    for (k = 0; k < tr.length; k++) {
      var px = cx + tr[k][0] * s;
      var py = cy + tr[k][1] * s;
      if (k === 0) ctx.moveTo(px, py);
      else if (k <= drawn) ctx.lineTo(px, py);
      else {
        f = drawn - (k - 1);
        if (f > 0) ctx.lineTo(cx + lerp(tr[k - 1][0], tr[k][0], f) * s, cy + lerp(tr[k - 1][1], tr[k][1], f) * s);
        break;
      }
    }
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.stroke();
  }

  function drawCopperKoala(ctx, w, h, time, st, compact) {
    var p = easeOutCubic(st.progress);
    var L = koalaLayout(w, h, compact);
    var cx = L.cx + st.mouseX * (compact ? 3 : 8) * p;
    var cy = L.cy + st.mouseY * (compact ? 2 : 6) * p;
    var s = L.scale;
    var blink = ((time * (st.hovered ? 2.4 : 0.7)) % 3.4) < 0.12;
    var route = clamp((p - 0.10) / 0.42, 0, 1);
    var ripple = clamp((p - 0.42) / 0.50, 0, 1);
    var pal = {
      fur: "#3a463c",
      head: "#4a584c",
      fluff: "#f0d7b0",
      line: "rgba(224, 176, 112, " + (0.72 + 0.28 * p) + ")",
      inner: "#2a332c"
    };

    ctx.fillStyle = "#070c09";
    ctx.fillRect(0, 0, w, h);

    if (!compact) {
      ctx.strokeStyle = "rgba(180, 110, 50, 0.05)";
      ctx.beginPath();
      for (var hx = -h; hx < w + h; hx += 22) {
        ctx.moveTo(hx, 0);
        ctx.lineTo(hx + h, h);
      }
      ctx.stroke();
    }

    drawAusGhost(ctx, cx, cy, s, "#d9863e", 0.1);

    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.70, cy + s * 0.50);
    ctx.quadraticCurveTo(cx, cy + s * 0.40, cx + s * 0.72, cy + s * 0.48);
    ctx.strokeStyle = "#5a3414";
    ctx.lineWidth = compact ? 6 : Math.max(11, s * 0.07);
    ctx.stroke();
    ctx.strokeStyle = "#e09a4a";
    ctx.lineWidth = compact ? 1.3 : 2.2;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + s * 0.42, cy + s * 0.44);
    ctx.quadraticCurveTo(cx + s * 0.58, cy + s * 0.28, cx + s * 0.50, cy + s * 0.16);
    ctx.strokeStyle = "#c9843c";
    ctx.lineWidth = compact ? 2.2 : 3.4;
    ctx.stroke();

    drawKoalaBody(ctx, cx, cy, s, pal.fur, null, "#d9863e", compact ? 1.1 : 1.6);
    drawClingingLimbs(ctx, cx, cy, s, compact, pal.fur, "#d9863e", "#314034");
    var face = drawKoalaFace(ctx, cx, cy, s, compact, pal);

    var traces = [
      [[-0.64, 0.48], [-0.40, 0.36], [-0.18, 0.18], [-0.06, 0.08]],
      [[0.64, 0.47], [0.40, 0.36], [0.18, 0.18], [0.06, 0.08]],
      [[-0.42, -0.04], [-0.26, 0.02], [-0.12, 0.08]],
      [[0.42, -0.04], [0.26, 0.02], [0.12, 0.08]],
      [[-0.30, 0.20], [-0.16, 0.22], [-0.04, 0.14]],
      [[0.30, 0.20], [0.16, 0.22], [0.04, 0.14]],
      [[-0.16, -0.18], [-0.08, -0.08], [0.00, 0.00]],
      [[0.16, -0.18], [0.08, -0.08], [0.00, 0.00]]
    ];
    var i;
    for (i = 0; i < traces.length; i++) {
      strokeTrace(ctx, traces[i], cx, cy, s, 1, "rgba(180, 115, 62, " + (0.18 + 0.12 * route) + ")", compact ? 1 : 1.5);
      if (route > 0.02) {
        var local = clamp(route * 1.35 - i * 0.08, 0, 1);
        ctx.shadowColor = "rgba(245, 158, 11, 0.75)";
        ctx.shadowBlur = 10 * local;
        strokeTrace(ctx, traces[i], cx, cy, s, local, "#ffd27a", compact ? 1.5 : 2.4);
        ctx.shadowBlur = 0;
      }
    }

    koalaHeadPath(ctx, cx, cy - s * 0.02, s * 0.50, s * 0.28);
    fillStroke(ctx, pal.head, pal.line, compact ? 1.2 : 1.8);
    cheekFur(ctx, cx, cy - s * 0.02, s, pal.fluff, pal.fur, compact);

    var nw = face.nw, nh = face.nh, ny = face.ny;
    spoonNosePath(ctx, cx, ny, nw, nh);
    fillStroke(ctx, "#090705", ripple > 0.1 ? "#fbbf24" : "#8a5420", compact ? 1.3 : 1.8);

    ctx.save();
    spoonNosePath(ctx, cx, ny, nw * 0.90, nh * 0.88);
    ctx.clip();
    var leds = [];
    var rr, cc;
    for (rr = 0; rr < 4; rr++) {
      for (cc = 0; cc < 3; cc++) leds.push([(cc - 1) * 0.18, (rr - 1.4) * 0.16]);
    }
    for (i = 0; i < leds.length; i++) {
      var wave = Math.sin(time * 5.2 - i * 0.62) * 0.5 + 0.5;
      var on = ripple > 0.08 && wave > (1 - ripple) * 0.42;
      ctx.beginPath();
      ctx.arc(cx + leds[i][0] * nw, ny + leds[i][1] * nh, compact ? 1.45 : 2.7, 0, Math.PI * 2);
      ctx.fillStyle = on ? "#fbbf24" : "#2a1a0c";
      if (on) {
        ctx.shadowColor = "#fde68a";
        ctx.shadowBlur = compact ? 6 : 12;
      }
      ctx.fill();
      ctx.shadowBlur = 0;
    }
    ctx.restore();

    drawKoalaEyes(ctx, cx, ny, nh, nw, compact, blink, s);

    drawWord(
      ctx, w, L, p, "#fde68a", "#c48448",
      p > 0.55 ? "PCB KOALA · LED RIPPLE" : "COPPER FUR · HOVER TO ROUTE",
      "rgba(52, 211, 153, " + (0.35 + 0.55 * p) + ")"
    );
  }

  /* ---------- Phosphor CRT kangaroo ---------- */

  function drawPhosphorRoo(ctx, w, h, time, st, compact) {
    var p = st.progress;
    var L = rooLayout(w, h, compact);
    var pose = rooPose(time, p);
    var ox = st.mouseX * (compact ? 3 : 8) * p;
    var oy = st.mouseY * (compact ? 2 : 5) * p;
    var color = p > 0.45 ? "#7dffab" : "#3ee07a";

    ctx.fillStyle = "#030805";
    ctx.fillRect(0, 0, w, h);

    var glow = ctx.createRadialGradient(w * 0.42, h * 0.5, 16, w * 0.42, h * 0.5, w * 0.55);
    glow.addColorStop(0, "rgba(34, 255, 110, " + (0.08 + 0.12 * p) + ")");
    glow.addColorStop(1, "rgba(0, 0, 0, 0.5)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    if (!compact) {
      ctx.strokeStyle = "rgba(84, 255, 143, 0.10)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      var gx, gy;
      for (gx = 0; gx < w; gx += 28) { ctx.moveTo(gx, 0); ctx.lineTo(gx, h); }
      for (gy = 0; gy < h; gy += 18) { ctx.moveTo(0, gy); ctx.lineTo(w, gy); }
      ctx.stroke();
    }

    drawAusGhost(ctx, L.cx, L.cy, L.scale, "#54ff8f", 0.14);

    if (p > 0.32) {
      var cycleNow = pose.cycle != null ? pose.cycle : boundCycle(time, 0.62 + p * 0.28);
      var ghosts = [
        { pose: poseAt((cycleNow + 0.42) % 1), dx: compact ? 72 : 148, a: 0.14 },
        { pose: poseAt((cycleNow + 0.62) % 1), dx: compact ? 46 : 96, a: 0.22 },
        { pose: poseAt((cycleNow + 0.82) % 1), dx: compact ? 22 : 48, a: 0.32 }
      ];
      var gi;
      for (gi = 0; gi < ghosts.length; gi++) {
        ctx.save();
        ctx.globalAlpha = ghosts[gi].a;
        ctx.shadowColor = "#54ff8f";
        ctx.shadowBlur = compact ? 3 : 6;
        drawKangaroo(ctx, ghosts[gi].pose, L.cx - ghosts[gi].dx, L.cy, L.scale * 0.96, ox, oy, {
          fill: "rgba(84, 255, 143, 0.04)",
          stroke: "#9dffc0",
          lineW: compact ? 1 : 1.3,
          pouch: "#d8ffe8",
          eye: "rgba(216,255,232,0.5)",
          farAlpha: 0.18
        });
        ctx.restore();
      }

      if (w >= 520) {
        var studies = [ROO_CROUCH, ROO_LAUNCH, ROO_AIR, ROO_LAND];
        var labels = ["CROUCH", "LAUNCH", "AIR", "LAND"];
        var si;
        var studyScale = Math.min(34, L.scale * 0.34);
        var frameW = studyScale * 1.7;
        var frameH = studyScale * 1.85;
        var gap = 5;
        var stripW = studies.length * frameW + (studies.length - 1) * gap;
        var stripX = Math.min(w - stripW - 8, Math.max(8, L.wx - stripW * 0.5));
        var stripY = h - frameH - 6;
        for (si = 0; si < studies.length; si++) {
          var fx = stripX + si * (frameW + gap);
          ctx.save();
          ctx.beginPath();
          ctx.rect(fx, stripY, frameW, frameH);
          ctx.clip();
          ctx.fillStyle = "rgba(3, 12, 8, 0.72)";
          ctx.fillRect(fx, stripY, frameW, frameH);
          ctx.strokeStyle = "rgba(84, 255, 143, " + (0.38 + 0.4 * p) + ")";
          ctx.lineWidth = 1;
          ctx.strokeRect(fx + 0.5, stripY + 0.5, frameW - 1, frameH - 1);
          ctx.shadowColor = "#54ff8f";
          ctx.shadowBlur = 4;
          drawKangaroo(ctx, studies[si], fx + frameW * 0.58, stripY + frameH * 0.64, studyScale, 0, 0, {
            fill: "rgba(84, 255, 143, 0.16)",
            stroke: "#9dffc0",
            lineW: 1.15,
            pouch: "#d8ffe8",
            eye: "rgba(216,255,232,0.9)",
            far: "#2f8f58",
            farAlpha: 0.75
          });
          ctx.restore();
          ctx.fillStyle = "rgba(125, 255, 171, 0.82)";
          ctx.font = "600 8px 'IBM Plex Mono', ui-monospace, monospace";
          ctx.textAlign = "center";
          ctx.fillText(labels[si], fx + frameW * 0.5, stripY + 9);
        }
      }
    }

    ctx.save();
    ctx.shadowColor = color;
    ctx.shadowBlur = compact ? 7 : 12;
    drawKangaroo(ctx, pose, L.cx, L.cy, L.scale, ox, oy, {
      fill: "rgba(84, 255, 143, 0.12)",
      stroke: color,
      lineW: compact ? 1.4 : 1.9,
      pouch: "#d8ffe8",
      pouchFill: "rgba(216, 255, 232, 0.08)",
      eye: "#f4fff8",
      far: "#2f9a62",
      farAlpha: 0.75
    });
    ctx.restore();
    drawKangaroo(ctx, pose, L.cx, L.cy, L.scale, ox, oy, {
      stroke: "#eafff2",
      lineW: compact ? 1 : 1.25,
      pouch: "#f4fff8",
      eye: "#ffffff",
      farAlpha: 0
    });

    ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
    for (var sy = 0; sy < h; sy += compact ? 2 : 3) ctx.fillRect(0, sy, w, 1);
    var roll = ((time * (26 + 36 * p)) % (h + 40)) - 20;
    var band = ctx.createLinearGradient(0, roll - 16, 0, roll + 16);
    band.addColorStop(0, "rgba(84, 255, 143, 0)");
    band.addColorStop(0.5, "rgba(190, 255, 214, " + (0.07 + 0.10 * p) + ")");
    band.addColorStop(1, "rgba(84, 255, 143, 0)");
    ctx.fillStyle = band;
    ctx.fillRect(0, roll - 16, w, 32);

    var vig = ctx.createRadialGradient(w * 0.5, h * 0.5, Math.min(w, h) * 0.32, w * 0.5, h * 0.5, Math.max(w, h) * 0.68);
    vig.addColorStop(0, "rgba(0,0,0,0)");
    vig.addColorStop(1, "rgba(0,0,0,0.62)");
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);

    drawWord(
      ctx, w, L, p, "#d8ffe8", "#2fd16a",
      p > 0.5 ? "CRT KANGAROO · MUYBRIDGE HOP" : "VECTOR ROO · HOVER TO SCOPE",
      "rgba(110, 255, 165, " + (0.4 + 0.5 * p) + ")"
    );
  }

  /* ---------- Edge Orbit koala ---------- */

  function drawOrbitKoala(ctx, w, h, time, st, compact) {
    var p = easeInOutQuart(st.progress);
    var L = koalaLayout(w, h, compact);
    var cx = L.cx + st.mouseX * (compact ? 4 : 10) * p;
    var cy = L.cy + st.mouseY * (compact ? 3 : 8) * p;
    var s = L.scale;
    var pal = {
      fur: "#1c314c",
      head: "#274066",
      fluff: "#e7f6ff",
      line: "#c5e7f8",
      inner: "#16304c"
    };

    ctx.fillStyle = "#03050c";
    ctx.fillRect(0, 0, w, h);

    var halo = ctx.createRadialGradient(cx, cy, 8, cx, cy, s * 0.82);
    halo.addColorStop(0, "rgba(56, 189, 248, " + (0.16 + 0.2 * p) + ")");
    halo.addColorStop(1, "rgba(3, 5, 12, 0)");
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, w, h);

    drawAusGhost(ctx, cx, cy, s, "#38bdf8", 0.12);

    var n = compact ? 22 : 58;
    var particles = [];
    var i;
    for (i = 0; i < n; i++) {
      var a = time * (0.45 + p * 1.7) + (i / n) * Math.PI * 2;
      var rad = s * (0.62 + (i % 5) * 0.045);
      var tilt = 0.62 + (i % 3) * 0.10;
      var x3 = Math.cos(a) * rad;
      var z3 = Math.sin(a) * rad;
      var y3 = Math.sin(a * 1.15 + i * 0.35) * rad * 0.18;
      var y2 = y3 * 0.5 - z3 * tilt;
      var z2 = y3 * 0.25 + z3 * 0.92;
      var depth = z2 / rad;
      particles.push({
        x: cx + x3,
        y: cy + y2 + s * 0.04,
        z: z2,
        r: (compact ? 1.9 : 3.8) * (0.38 + 1.15 * (depth * 0.5 + 0.5)),
        hot: i % 3 === 0
      });
    }
    particles.sort(function (a, b) { return a.z - b.z; });

    function drawRing(front) {
      ctx.beginPath();
      ctx.ellipse(cx, cy + s * 0.16, s * 0.50, s * 0.18, -0.32, front ? 0.05 : Math.PI, front ? Math.PI - 0.05 : Math.PI * 2);
      ctx.strokeStyle = "rgba(56, 189, 248, " + (0.38 + 0.5 * p) + ")";
      ctx.lineWidth = compact ? 1.2 : 1.8;
      ctx.stroke();
    }

    function drawParticles(front) {
      var k;
      for (k = 0; k < particles.length; k++) {
        var pt = particles[k];
        if (front ? pt.z < 0 : pt.z >= 0) continue;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
        ctx.fillStyle = pt.hot ? "#e8f7ff" : "#38bdf8";
        ctx.globalAlpha = front ? 0.98 : 0.34;
        ctx.shadowColor = "#38bdf8";
        ctx.shadowBlur = front ? 14 : 3;
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.globalAlpha = 1;
      }
    }

    drawRing(false);
    drawParticles(false);

    drawKoalaBody(ctx, cx, cy, s, pal.fur, null, "#7dd3fc", compact ? 1.1 : 1.6);

    var chip = s * 0.30;
    var chipY = cy + s * 0.34;
    ctx.fillStyle = "#081428";
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = compact ? 1.1 : 1.6;
    ctx.fillRect(cx - chip * 0.5, chipY, chip, chip * 0.72);
    ctx.strokeRect(cx - chip * 0.5, chipY, chip, chip * 0.72);
    ctx.fillStyle = "#7dd3fc";
    ctx.font = "700 " + (compact ? 7 : 11) + "px 'IBM Plex Mono', ui-monospace, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("SI", cx, chipY + chip * 0.36);
    var pin;
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 1.05;
    for (pin = 0; pin < 4; pin++) {
      var py = chipY + chip * (0.12 + pin * 0.15);
      ctx.beginPath();
      ctx.moveTo(cx - chip * 0.5, py);
      ctx.lineTo(cx - chip * 0.5 - (compact ? 4 : 6), py);
      ctx.moveTo(cx + chip * 0.5, py);
      ctx.lineTo(cx + chip * 0.5 + (compact ? 4 : 6), py);
      ctx.stroke();
    }

    drawClingingLimbs(ctx, cx, cy, s, compact, pal.fur, "#7dd3fc", "#1a2c4e");
    var face = drawKoalaFace(ctx, cx, cy, s, compact, pal);
    var nw = face.nw, nh = face.nh, ny = face.ny;
    spoonNosePath(ctx, cx, ny, nw, nh);
    fillStroke(ctx, "#1a100c", "#9ad8f5", compact ? 1.2 : 1.7);
    ctx.fillStyle = "#0a0706";
    ctx.beginPath();
    ctx.ellipse(cx - nw * 0.16, ny + nh * 0.16, nw * 0.055, nh * 0.08, -0.35, 0, Math.PI * 2);
    ctx.ellipse(cx + nw * 0.16, ny + nh * 0.16, nw * 0.055, nh * 0.08, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx - nw * 0.10, ny - nh * 0.18, nw * 0.10, nh * 0.055, -0.45, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(214, 236, 255, 0.28)";
    ctx.fill();
    drawKoalaEyes(ctx, cx, ny, nh, nw, compact, false, s);

    drawRing(true);
    drawParticles(true);

    drawWord(
      ctx, w, L, p, "#f0f9ff", "#8b9bb4",
      p > 0.5 ? "ORBIT KOALA · AGENTS IN 3D" : "EDGE KOALA · HOVER TO ORBIT",
      p > 0.5 ? "#7dd3fc" : "rgba(148, 163, 184, 0.55)"
    );
  }

  /* ---------- Tensorfold origami kangaroo ---------- */

  function project3D(pt, rotY, rotX, cx, cy, scale) {
    var cosY = Math.cos(rotY), sinY = Math.sin(rotY);
    var x1 = pt[0] * cosY - pt[2] * sinY;
    var z1 = pt[0] * sinY + pt[2] * cosY;
    var cosX = Math.cos(rotX), sinX = Math.sin(rotX);
    var y2 = pt[1] * cosX - z1 * sinX;
    var z2 = pt[1] * sinX + z1 * cosX;
    var persp = 2.4 / (2.4 - z2);
    return { x: cx + x1 * scale * persp, y: cy + y2 * scale * persp, z: z2 };
  }

  function faceNormal(a, b, c) {
    var ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
    var vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    var nx = uy * vz - uz * vy;
    var ny = uz * vx - ux * vz;
    var nz = ux * vy - uy * vx;
    var len = Math.hypot(nx, ny, nz) || 1;
    return [nx / len, ny / len, nz / len];
  }

  function drawTensorfoldRoo(ctx, w, h, time, st, compact) {
    var p = easeInOutQuart(st.progress);
    var L = rooLayout(w, h, compact);
    var cx = L.cx, cy = L.cy;
    var scale = L.scale;
    var reducedStill = st.progress >= 0.99 && !st.hovered;
    var fold = reducedStill ? 1 : clamp((time - 0.05) / 1.25, 0, 1);
    fold = easeInOutQuart(fold);
    var pose = (fold > 0.92 && p > 0.4) ? rooPose(time, Math.max(p, 0.55)) : idlePose(time);
    var lift = pose.lift || 0;

    ctx.fillStyle = "#06060d";
    ctx.fillRect(0, 0, w, h);

    var aura = ctx.createRadialGradient(cx, cy, 10, cx, cy, scale * 0.9);
    aura.addColorStop(0, "rgba(139, 92, 246, " + (0.10 + 0.16 * p) + ")");
    aura.addColorStop(0.55, "rgba(20, 184, 166, " + (0.07 + 0.12 * p) + ")");
    aura.addColorStop(1, "rgba(6, 6, 13, 0)");
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, w, h);

    drawAusGhost(ctx, cx, cy, scale, "#5eead4", 0.1);

    var rotY = st.mouseX * 0.18 * p + Math.sin(time * 0.45) * 0.025;
    var rotX = -0.08 + st.mouseY * 0.10 * p;
    var light = [0.32, -0.58, 0.74];

    function P(name, z) {
      return [pose[name].x, pose[name].y - lift, z == null ? 0.05 : z];
    }

    var plates = [
      ["tailTip", "tailTopA", "tailBotA", 0.02, 168],
      ["tailTopA", "tailTopB", "tailBotA", 0.05, 176],
      ["tailTopB", "tailBase", "tailBotB", 0.06, 184],
      ["tailBase", "rump", "tailBotB", 0.08, 190],
      ["rump", "thighBack", "tailBotB", 0.07, 196],
      ["rump", "back", "belly", 0.12, 204],
      ["rump", "belly", "thighBack", 0.09, 198],
      ["back", "nape", "chest", 0.13, 210],
      ["back", "chest", "belly", 0.11, 206],
      ["nape", "forehead", "throat", 0.12, 214],
      ["forehead", "muzzleTop", "chin", 0.10, 220],
      ["muzzleTop", "nose", "chin", 0.08, 226],
      ["earBackBase", "earBackTip", "earBackIn", 0.07, 232],
      ["earFrontBase", "earFrontTip", "earFrontIn", 0.10, 238],
      ["chest", "wrist", "paw", 0.14, 188],
      ["chest", "paw", "belly", 0.12, 182],
      ["belly", "knee", "thighBack", 0.08, 174],
      ["knee", "shin", "heel", 0.07, 170],
      ["shin", "toeTop", "sole", 0.05, 166],
      ["toeTop", "toe", "sole", 0.04, 162],
      ["shin", "sole", "heel", 0.05, 160],
      ["thighBack", "heel", "ankleBack", 0.06, 164]
    ];

    function flatCorner(i, k) {
      var col = i % 6;
      var row = Math.floor(i / 6);
      var x0 = -0.50 + col * 0.16;
      var y0 = -0.40 + row * 0.18;
      if (k === 0) return [x0, y0, 0];
      if (k === 1) return [x0 + 0.14, y0, 0];
      return [x0 + 0.07, y0 + 0.14, 0];
    }

    var drawn = [];
    var i, k;
    for (i = 0; i < plates.length; i++) {
      var plate = plates[i];
      var pts3 = [];
      for (k = 0; k < 3; k++) {
        var folded = P(plate[k], plate[3] + (k === 1 ? 0.035 : 0));
        var flat = flatCorner(i, k);
        pts3.push([
          lerp(flat[0], folded[0], fold),
          lerp(flat[1], folded[1], fold),
          lerp(flat[2], folded[2], fold)
        ]);
      }
      var nrm = faceNormal(pts3[0], pts3[1], pts3[2]);
      var ndot = Math.abs(nrm[0] * light[0] + nrm[1] * light[1] + nrm[2] * light[2]);
      var proj = [
        project3D(pts3[0], rotY, rotX, cx, cy, scale),
        project3D(pts3[1], rotY, rotX, cx, cy, scale),
        project3D(pts3[2], rotY, rotX, cx, cy, scale)
      ];
      drawn.push({
        proj: proj,
        ndot: ndot,
        hue: plate[4],
        z: (proj[0].z + proj[1].z + proj[2].z) / 3
      });
    }
    if (fold > 0.62) {
      ctx.save();
      ctx.globalAlpha = clamp((fold - 0.62) / 0.28, 0, 1) * 0.92;
      var sil = [];
      for (i = 0; i < OUTLINE_KEYS.length; i++) {
        sil.push(project3D([pose[OUTLINE_KEYS[i]].x, pose[OUTLINE_KEYS[i]].y - lift, 0.04], rotY, rotX, cx, cy, scale));
      }
      traceSmooth(ctx, sil);
      ctx.fillStyle = "#16343a";
      ctx.fill();
      ctx.restore();
    }

    drawn.sort(function (a, b) { return a.z - b.z; });
    for (i = 0; i < drawn.length; i++) {
      var d = drawn[i];
      var lit = 18 + d.ndot * 48 + Math.sin(time * 1.3 + i) * 3;
      ctx.beginPath();
      ctx.moveTo(d.proj[0].x, d.proj[0].y);
      ctx.lineTo(d.proj[1].x, d.proj[1].y);
      ctx.lineTo(d.proj[2].x, d.proj[2].y);
      ctx.closePath();
      ctx.fillStyle = "hsla(" + d.hue + ", 70%, " + lit + "%, 0.97)";
      ctx.fill();
      ctx.strokeStyle = "hsla(" + (d.hue + 16) + ", 88%, " + (68 + d.ndot * 22) + "%, 0.95)";
      ctx.lineWidth = compact ? 0.8 : 1.2;
      ctx.stroke();
    }

    if (fold > 0.55) {
      ctx.save();
      ctx.globalAlpha = clamp((fold - 0.55) / 0.35, 0, 1);
      ctx.beginPath();
      for (i = 0; i < OUTLINE_KEYS.length; i++) {
        var op = project3D([pose[OUTLINE_KEYS[i]].x, pose[OUTLINE_KEYS[i]].y - lift, 0.16], rotY, rotX, cx, cy, scale);
        if (i === 0) ctx.moveTo(op.x, op.y);
        else ctx.lineTo(op.x, op.y);
      }
      ctx.closePath();
      ctx.strokeStyle = "rgba(237, 233, 254, 0.92)";
      ctx.lineWidth = compact ? 1.3 : 1.9;
      ctx.shadowColor = "rgba(196, 181, 253, 0.4)";
      ctx.shadowBlur = compact ? 3 : 6;
      ctx.stroke();
      ctx.shadowBlur = 0;

      var pouchA = project3D([pose.pouchA.x, pose.pouchA.y - lift, 0.18], rotY, rotX, cx, cy, scale);
      var pouchB = project3D([pose.pouchB.x, pose.pouchB.y - lift, 0.18], rotY, rotX, cx, cy, scale);
      ctx.beginPath();
      ctx.moveTo(pouchA.x, pouchA.y);
      ctx.quadraticCurveTo((pouchA.x + pouchB.x) * 0.5, pouchA.y + scale * 0.09, pouchB.x, pouchB.y);
      ctx.strokeStyle = "rgba(153, 246, 228, 0.95)";
      ctx.lineWidth = compact ? 1.2 : 1.7;
      ctx.stroke();

      var eye = project3D([pose.eye.x, pose.eye.y - lift, 0.18], rotY, rotX, cx, cy, scale);
      ctx.beginPath();
      ctx.arc(eye.x, eye.y, Math.max(1.3, scale * 0.012), 0, Math.PI * 2);
      ctx.fillStyle = "#f8fafc";
      ctx.fill();
      ctx.restore();
    }

    var joeyP = fold > 0.88 ? clamp((fold - 0.88) / 0.12, 0, 1) : 0;
    if (reducedStill) joeyP = 1;
    if (joeyP > 0.02 && fold > 0.88) {
      var jp = project3D([
        (pose.pouchA.x + pose.pouchB.x) * 0.5 + 0.01,
        (pose.pouchA.y + pose.pouchB.y) * 0.5 - lift - 0.08 * joeyP,
        0.30
      ], rotY, rotX, cx, cy, scale);
      var js = scale * (compact ? 0.30 : 0.42);
      ctx.save();
      ctx.globalAlpha = Math.min(1, joeyP + 0.15);
      ctx.beginPath();
      ctx.moveTo(jp.x - js * 0.22, jp.y + js * 0.38);
      ctx.lineTo(jp.x - js * 0.46, jp.y - js * 0.92 * joeyP);
      ctx.lineTo(jp.x - js * 0.08, jp.y - js * 0.08);
      ctx.lineTo(jp.x + js * 0.10, jp.y - js * 1.05 * joeyP);
      ctx.lineTo(jp.x + js * 0.30, jp.y - js * 0.02);
      ctx.lineTo(jp.x + js * 0.86, jp.y + js * 0.12);
      ctx.lineTo(jp.x + js * 0.40, jp.y + js * 0.30);
      ctx.lineTo(jp.x + js * 0.12, jp.y + js * 0.46);
      ctx.closePath();
      ctx.fillStyle = "#99f6e4";
      ctx.fill();
      ctx.strokeStyle = "#f5f3ff";
      ctx.lineWidth = compact ? 1.1 : 1.5;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(jp.x + js * 0.18, jp.y + js * 0.02);
      ctx.lineTo(jp.x + js * 0.62, jp.y + js * 0.12);
      ctx.strokeStyle = "rgba(15, 23, 42, 0.55)";
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(jp.x + js * 0.34, jp.y + js * 0.04, Math.max(1.5, js * 0.09), 0, Math.PI * 2);
      ctx.fillStyle = "#0f172a";
      ctx.fill();
      ctx.beginPath();
      ctx.arc(jp.x + js * 0.37, jp.y + js * 0.01, Math.max(0.6, js * 0.035), 0, Math.PI * 2);
      ctx.fillStyle = "#f8fafc";
      ctx.fill();
      ctx.restore();
    }

    drawWord(
      ctx, w, L, p, "#f8fafc", "#94a3b8",
      p > 0.5 ? "ORIGAMI KANGAROO · JOEY PEEKS" : "PAPER ROO · HOVER TO BOUND",
      "rgba(196, 181, 253, " + (0.4 + 0.55 * p) + ")"
    );
  }

  global.AusieAnimalLogos = {
    draw: {
      phosphor: drawPhosphorRoo,
      orbit: drawOrbitKoala,
      copper: drawCopperKoala,
      obsidian: drawObsidianRoo,
      tensorfold: drawTensorfoldRoo
    },
    idle: {
      phosphor: 0.18,
      orbit: 0.16,
      copper: 0.18,
      obsidian: 0.20,
      tensorfold: 0.16
    }
  };
})(window);
