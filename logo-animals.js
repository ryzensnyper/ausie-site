/* AU/SIE animal logo variants — original koala and kangaroo marks in each theme language. */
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

  function drawAusGhost(ctx, cx, cy, scale, stroke, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1;
    tracePoly(ctx, AU_MAINLAND, cx + scale * 0.22, cy + scale * 0.18, scale * 0.28);
    ctx.stroke();
    tracePoly(ctx, AU_TASMANIA, cx + scale * 0.22, cy + scale * 0.18, scale * 0.28);
    ctx.stroke();
    ctx.restore();
  }

  function wordBox(w, h, compact) {
    if (compact) return { left: w, wx: 0, wy: 0, titleSize: 0 };
    var titleSize = Math.max(22, Math.min(48, w * 0.082));
    var wx = w * 0.74;
    return {
      left: wx - titleSize * 1.85,
      wx: wx,
      wy: h * 0.42,
      titleSize: titleSize
    };
  }

  function stageBox(w, h, compact, extraBottom) {
    var word = wordBox(w, h, compact);
    var pad = compact ? 5 : 14;
    return {
      compact: compact,
      left: pad,
      right: compact ? w - pad : Math.max(pad + 40, word.left - 32),
      top: compact ? pad : 22,
      bottom: h - pad - (extraBottom || 0),
      word: word
    };
  }

  function fitUnit(box, bounds, parallax) {
    var shift = parallax || 0;
    var availW = Math.max(8, box.right - box.left - shift * 2);
    var availH = Math.max(8, box.bottom - box.top - shift * 2);
    var bw = Math.max(0.2, bounds.maxX - bounds.minX);
    var bh = Math.max(0.2, bounds.maxY - bounds.minY);
    var scale = Math.min(availW / bw, availH / bh);
    var cx = (box.left + box.right) * 0.5 - ((bounds.minX + bounds.maxX) * 0.5) * scale;
    var cy = (box.top + box.bottom) * 0.5 - ((bounds.minY + bounds.maxY) * 0.5) * scale;
    return { cx: cx, cy: cy, scale: scale, box: box };
  }

  function drawWord(ctx, w, box, p, color, dim, caption, captionOn) {
    if (box.compact) return;
    var word = box.word;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "700 " + word.titleSize + "px 'IBM Plex Mono', ui-monospace, monospace";
    if (p > 0.25) {
      ctx.shadowColor = color;
      ctx.shadowBlur = 16 * p;
    }
    ctx.fillStyle = p > 0.4 ? color : dim;
    ctx.fillText("AU/SIE", word.wx, word.wy);
    ctx.shadowBlur = 0;
    if (w >= 500 && caption) {
      ctx.font = "500 11px 'IBM Plex Mono', ui-monospace, monospace";
      ctx.fillStyle = captionOn;
      ctx.fillText(caption, word.wx, word.wy + word.titleSize * 0.72);
    }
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

  function unionBounds(a, b) {
    return {
      minX: Math.min(a.minX, b.minX),
      maxX: Math.max(a.maxX, b.maxX),
      minY: Math.min(a.minY, b.minY),
      maxY: Math.max(a.maxY, b.maxY)
    };
  }

  /* ---------- leaping kangaroo: one body sweep, long straight tail ---------- */

  var LEAP_PARAMS = ["lift", "dy", "leg", "legX", "tail", "head"];

  function leapPose(spec) {
    spec = spec || {};
    return {
      lift: spec.lift || 0,
      dy: spec.dy || 0,
      leg: spec.leg || 0,
      legX: spec.legX || 0,
      tail: spec.tail || 0,
      head: spec.head || 0
    };
  }

  var LEAP_IDLE = leapPose({ lift: 0.02 });
  var LEAP_CROUCH = leapPose({ dy: 0.22, leg: 0.24, tail: 0.14, head: 0.08 });
  var LEAP_LAUNCH = leapPose({ lift: 0.24, leg: -0.04, legX: -0.22, head: -0.05 });
  var LEAP_AIR = leapPose({ lift: 0.44, leg: -0.08, legX: -0.42, tail: -0.10, head: -0.06 });
  var LEAP_LAND = leapPose({ dy: 0.14, leg: 0.22, tail: 0.08, head: 0.04, lift: 0.02 });

  function copyLeap(src) {
    var out = leapPose(src);
    if (src && src.cycle != null) out.cycle = src.cycle;
    return out;
  }

  function mixLeap(a, b, t) {
    t = easeInOut(clamp(t, 0, 1));
    var out = leapPose({});
    var i, key;
    for (i = 0; i < LEAP_PARAMS.length; i++) {
      key = LEAP_PARAMS[i];
      out[key] = lerp(a[key] || 0, b[key] || 0, t);
    }
    if (b.cycle != null) out.cycle = b.cycle;
    else if (a.cycle != null) out.cycle = a.cycle;
    return out;
  }

  function boundCycle(time, speed) {
    return (time * (speed || 0.7)) % 1;
  }

  function leapAt(cycle) {
    if (cycle < 0.16) return mixLeap(LEAP_IDLE, LEAP_CROUCH, cycle / 0.16);
    if (cycle < 0.30) return mixLeap(LEAP_CROUCH, LEAP_LAUNCH, (cycle - 0.16) / 0.14);
    if (cycle < 0.62) return mixLeap(LEAP_LAUNCH, LEAP_AIR, (cycle - 0.30) / 0.32);
    if (cycle < 0.80) return mixLeap(LEAP_AIR, LEAP_LAND, (cycle - 0.62) / 0.18);
    return mixLeap(LEAP_LAND, LEAP_IDLE, (cycle - 0.80) / 0.20);
  }

  function idleLeap(time) {
    var pose = copyLeap(LEAP_IDLE);
    pose.lift += Math.sin(time * 1.6) * 0.012;
    pose.tail += Math.sin(time * 1.2) * 0.01;
    pose.head += Math.sin(time * 2.0) * 0.006;
    return pose;
  }

  function leapMotion(time, p) {
    if (p < 0.28) return idleLeap(time);
    var cycle = boundCycle(time, 0.58 + p * 0.26);
    var bound = leapAt(cycle);
    bound.cycle = cycle;
    if (p >= 0.92) return bound;
    var mixed = mixLeap(idleLeap(time), bound, (p - 0.28) / 0.64);
    mixed.cycle = cycle;
    return mixed;
  }

  function leapXY(pose, x, y, kind) {
    var dy = pose.dy || 0;
    var lift = pose.lift || 0;
    var yy = y + dy - lift;
    var xx = x;
    if (kind === "tail") yy += pose.tail || 0;
    if (kind === "head") yy += pose.head || 0;
    if (kind === "leg") {
      yy += pose.leg || 0;
      xx += pose.legX || 0;
    }
    return { x: xx, y: yy };
  }

  function leapPoint(pose, key, cx, cy, scale, ox, oy) {
    var local = key === "toe"
      ? leapXY(pose, -1.18, 0.30, "leg")
      : key === "eye"
        ? leapXY(pose, 0.70, -0.40, "head")
        : leapXY(pose, 0.98, -0.28, "head");
    return {
      x: cx + local.x * scale + (ox || 0),
      y: cy + local.y * scale + (oy || 0)
    };
  }

  function leapBounds(pose, trail) {
    var samples = [
      leapXY(pose, -2.78, -0.10, "tail"),
      leapXY(pose, -2.78, 0.08, "tail"),
      leapXY(pose, 1.10, -0.28, "head"),
      leapXY(pose, 0.42, -1.08, "head"),
      leapXY(pose, 0.10, -1.02, "head"),
      leapXY(pose, -1.28, 0.34, "leg"),
      leapXY(pose, -0.40, 0.40, "leg"),
      leapXY(pose, -1.28, 0.78, ""),
      leapXY(pose, 0.62, 0.66, ""),
      leapXY(pose, -0.20, 0.92, "")
    ];
    var minX = 9, maxX = -9, minY = 9, maxY = -9;
    var i, pt;
    for (i = 0; i < samples.length; i++) {
      pt = samples[i];
      if (pt.x < minX) minX = pt.x;
      if (pt.x > maxX) maxX = pt.x;
      if (pt.y < minY) minY = pt.y;
      if (pt.y > maxY) maxY = pt.y;
    }
    minX -= 0.10 + (trail || 0);
    maxX += 0.12;
    minY -= 0.10;
    maxY += 0.10;
    return { minX: minX, maxX: maxX, minY: minY, maxY: maxY };
  }

  function leapCycleBounds(trail) {
    var bounds = leapBounds(LEAP_IDLE, trail);
    bounds = unionBounds(bounds, leapBounds(LEAP_CROUCH, trail));
    bounds = unionBounds(bounds, leapBounds(LEAP_LAUNCH, trail));
    bounds = unionBounds(bounds, leapBounds(LEAP_AIR, trail));
    bounds = unionBounds(bounds, leapBounds(LEAP_LAND, trail));
    return bounds;
  }

  function traceLeap(ctx, pose, cx, cy, scale, ox, oy) {
    function X(x, kind) { return cx + leapXY(pose, x, 0, kind).x * scale + (ox || 0); }
    function Y(y, kind) { return cy + leapXY(pose, 0, y, kind).y * scale + (oy || 0); }
    ctx.beginPath();
    ctx.moveTo(X(-2.78, "tail"), Y(-0.04, "tail"));
    ctx.quadraticCurveTo(X(-2.76, "tail"), Y(-0.10, "tail"), X(-2.52, "tail"), Y(-0.10, "tail"));
    ctx.bezierCurveTo(X(-2.08, "tail"), Y(-0.12, "tail"), X(-1.62, "tail"), Y(-0.16, "tail"), X(-1.18, ""), Y(-0.26, ""));
    ctx.bezierCurveTo(X(-0.88, ""), Y(-0.36, ""), X(-0.58, ""), Y(-0.50, ""), X(-0.28, ""), Y(-0.58, ""));
    ctx.bezierCurveTo(X(-0.08, ""), Y(-0.64, ""), X(0.08, "head"), Y(-0.62, "head"), X(0.16, "head"), Y(-0.56, "head"));
    ctx.lineTo(X(0.10, "head"), Y(-0.74, "head"));
    ctx.quadraticCurveTo(X(0.02, "head"), Y(-0.96, "head"), X(0.14, "head"), Y(-1.04, "head"));
    ctx.quadraticCurveTo(X(0.28, "head"), Y(-0.92, "head"), X(0.28, "head"), Y(-0.68, "head"));
    ctx.lineTo(X(0.34, "head"), Y(-0.66, "head"));
    ctx.quadraticCurveTo(X(0.32, "head"), Y(-0.96, "head"), X(0.46, "head"), Y(-1.08, "head"));
    ctx.quadraticCurveTo(X(0.60, "head"), Y(-0.92, "head"), X(0.54, "head"), Y(-0.62, "head"));
    ctx.quadraticCurveTo(X(0.74, "head"), Y(-0.56, "head"), X(0.90, "head"), Y(-0.44, "head"));
    ctx.quadraticCurveTo(X(1.08, "head"), Y(-0.34, "head"), X(1.04, "head"), Y(-0.24, "head"));
    ctx.quadraticCurveTo(X(0.94, "head"), Y(-0.16, "head"), X(0.76, "head"), Y(-0.14, "head"));
    ctx.quadraticCurveTo(X(0.56, "head"), Y(-0.12, "head"), X(0.46, "head"), Y(0.02, "head"));
    ctx.quadraticCurveTo(X(0.42, ""), Y(0.14, ""), X(0.26, ""), Y(0.18, ""));
    ctx.quadraticCurveTo(X(0.34, ""), Y(0.28, ""), X(0.16, ""), Y(0.28, ""));
    ctx.quadraticCurveTo(X(0.02, ""), Y(0.24, ""), X(0.10, ""), Y(0.12, ""));
    ctx.quadraticCurveTo(X(-0.16, ""), Y(0.22, ""), X(-0.42, ""), Y(0.20, ""));
    ctx.quadraticCurveTo(X(-0.62, "leg"), Y(0.22, "leg"), X(-0.70, "leg"), Y(0.32, "leg"));
    ctx.quadraticCurveTo(X(-0.78, "leg"), Y(0.40, "leg"), X(-1.02, "leg"), Y(0.36, "leg"));
    ctx.lineTo(X(-1.22, "leg"), Y(0.32, "leg"));
    ctx.quadraticCurveTo(X(-1.34, "leg"), Y(0.28, "leg"), X(-1.22, "leg"), Y(0.20, "leg"));
    ctx.quadraticCurveTo(X(-0.92, ""), Y(0.14, ""), X(-0.58, ""), Y(0.12, ""));
    ctx.quadraticCurveTo(X(-1.02, ""), Y(0.06, ""), X(-1.42, "tail"), Y(0.02, "tail"));
    ctx.bezierCurveTo(X(-1.86, "tail"), Y(0.00, "tail"), X(-2.28, "tail"), Y(0.00, "tail"), X(-2.56, "tail"), Y(0.02, "tail"));
    ctx.quadraticCurveTo(X(-2.78, "tail"), Y(0.03, "tail"), X(-2.78, "tail"), Y(-0.04, "tail"));
    ctx.closePath();
  }

  function drawLeapRoo(ctx, pose, cx, cy, scale, ox, oy, opt) {
    opt = opt || {};
    traceLeap(ctx, pose, cx, cy, scale, ox, oy);
    fillStroke(ctx, opt.fill, opt.stroke, opt.lineW || 1.7);

    function sx(x) { return cx + x * scale + (ox || 0); }
    function sy(y) { return cy + (y + (pose.dy || 0) - (pose.lift || 0)) * scale + (oy || 0); }
    ctx.beginPath();
    ctx.moveTo(sx(-1.28), sy(0.70));
    ctx.quadraticCurveTo(sx(-0.16), sy(0.88), sx(0.62), sy(0.58));
    ctx.strokeStyle = opt.swoosh || opt.stroke || "#ffffff";
    ctx.lineWidth = Math.max(1.5, scale * 0.028);
    ctx.lineCap = "round";
    ctx.stroke();

    if (opt.detail !== false) {
      ctx.strokeStyle = opt.inner || "rgba(4, 16, 24, 0.35)";
      ctx.lineWidth = Math.max(1, scale * 0.012);
      ctx.beginPath();
      ctx.moveTo(sx(0.16), sy(-0.72 + (pose.head || 0)));
      ctx.quadraticCurveTo(sx(0.10), sy(-0.90 + (pose.head || 0)), sx(0.16), sy(-0.96 + (pose.head || 0)));
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(sx(0.42), sy(-0.70 + (pose.head || 0)));
      ctx.quadraticCurveTo(sx(0.42), sy(-0.92 + (pose.head || 0)), sx(0.48), sy(-1.00 + (pose.head || 0)));
      ctx.stroke();
    }

    var eye = leapPoint(pose, "eye", cx, cy, scale, ox, oy);
    ctx.beginPath();
    ctx.arc(eye.x, eye.y, Math.max(1.2, scale * 0.016), 0, Math.PI * 2);
    ctx.fillStyle = opt.eye || "#f8fafc";
    ctx.fill();

    var nose = leapPoint(pose, "nose", cx, cy, scale, ox, oy);
    ctx.beginPath();
    ctx.ellipse(nose.x, nose.y, scale * 0.028, scale * 0.018, -0.15, 0, Math.PI * 2);
    ctx.fillStyle = opt.nose || opt.eye || "#f8fafc";
    ctx.fill();
  }

  /* ---------- polished koala head ---------- */

  function koalaBounds() {
    return { minX: -1.22, maxX: 1.22, minY: -1.02, maxY: 0.90 };
  }

  function drawKoalaEar(ctx, x, y, r, side, pal) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(side * 0.16);
    var fluff, fa;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.16, r * 1.22, 0, 0, Math.PI * 2);
    ctx.fillStyle = pal.earHi;
    ctx.globalAlpha = 0.32;
    ctx.fill();
    ctx.globalAlpha = 1;
    for (fluff = 0; fluff < 16; fluff++) {
      fa = -2.35 + fluff * 0.28;
      ctx.beginPath();
      ctx.ellipse(Math.cos(fa) * r * 1.04, Math.sin(fa) * r * 1.10, r * 0.11, r * 0.06, fa, 0, Math.PI * 2);
      ctx.fillStyle = fluff % 2 ? pal.earHi : pal.ear;
      ctx.globalAlpha = 0.42;
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.96, r * 1.06, 0, 0, Math.PI * 2);
    var earGrad = ctx.createRadialGradient(-side * r * 0.18, -r * 0.22, r * 0.06, 0, 0, r * 1.06);
    earGrad.addColorStop(0, pal.earHi);
    earGrad.addColorStop(0.50, pal.ear);
    earGrad.addColorStop(1, pal.earLo);
    fillStroke(ctx, earGrad, pal.line, 1.25);

    ctx.beginPath();
    ctx.ellipse(side * r * 0.02, r * 0.05, r * 0.42, r * 0.54, 0, 0, Math.PI * 2);
    ctx.fillStyle = pal.inner;
    ctx.fill();

    ctx.strokeStyle = pal.rim;
    ctx.lineWidth = Math.max(1.2, r * 0.06);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.78, r * 0.88, 0, side < 0 ? Math.PI * 0.72 : -Math.PI * 0.12, side < 0 ? Math.PI * 1.42 : Math.PI * 0.78);
    ctx.stroke();
    ctx.restore();
  }

  function drawKoalaHead(ctx, cx, cy, s, pal, blink) {
    var headR = s * 0.50;
    drawKoalaEar(ctx, cx - s * 0.42, cy - s * 0.18, s * 0.36, -1, pal);
    drawKoalaEar(ctx, cx + s * 0.42, cy - s * 0.18, s * 0.36, 1, pal);

    ctx.beginPath();
    ctx.ellipse(cx, cy + s * 0.02, headR * 1.06, headR * 0.98, 0, 0, Math.PI * 2);
    var headGrad = ctx.createRadialGradient(cx - s * 0.14, cy - s * 0.20, s * 0.03, cx, cy + s * 0.04, headR * 1.22);
    headGrad.addColorStop(0, pal.headHi);
    headGrad.addColorStop(0.38, pal.head);
    headGrad.addColorStop(1, pal.headLo);
    fillStroke(ctx, headGrad, pal.line, 1.6);

    ctx.beginPath();
    ctx.ellipse(cx - s * 0.14, cy - s * 0.24, s * 0.20, s * 0.075, -0.42, 0, Math.PI * 2);
    ctx.fillStyle = pal.gloss;
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx + s * 0.12, cy - s * 0.16, s * 0.08, s * 0.03, 0.3, 0, Math.PI * 2);
    ctx.fillStyle = pal.gloss;
    ctx.globalAlpha = 0.5;
    ctx.fill();
    ctx.globalAlpha = 1;

    var noseW = s * 0.56;
    var noseH = s * 0.50;
    var noseY = cy + s * 0.12;
    ctx.beginPath();
    ctx.moveTo(cx - noseW * 0.22, noseY - noseH * 0.36);
    ctx.bezierCurveTo(cx - noseW * 0.08, noseY - noseH * 0.52, cx + noseW * 0.08, noseY - noseH * 0.52, cx + noseW * 0.22, noseY - noseH * 0.36);
    ctx.bezierCurveTo(cx + noseW * 0.46, noseY - noseH * 0.16, cx + noseW * 0.52, noseY + noseH * 0.08, cx + noseW * 0.46, noseY + noseH * 0.28);
    ctx.bezierCurveTo(cx + noseW * 0.38, noseY + noseH * 0.54, cx + noseW * 0.14, noseY + noseH * 0.60, cx, noseY + noseH * 0.58);
    ctx.bezierCurveTo(cx - noseW * 0.14, noseY + noseH * 0.60, cx - noseW * 0.38, noseY + noseH * 0.54, cx - noseW * 0.46, noseY + noseH * 0.28);
    ctx.bezierCurveTo(cx - noseW * 0.52, noseY + noseH * 0.08, cx - noseW * 0.46, noseY - noseH * 0.16, cx - noseW * 0.22, noseY - noseH * 0.36);
    ctx.closePath();
    var noseGrad = ctx.createLinearGradient(cx, noseY - noseH * 0.55, cx, noseY + noseH * 0.55);
    noseGrad.addColorStop(0, pal.noseHi);
    noseGrad.addColorStop(1, pal.nose);
    fillStroke(ctx, noseGrad, pal.noseLine, 1.3);

    ctx.beginPath();
    ctx.ellipse(cx - noseW * 0.15, noseY + noseH * 0.10, noseW * 0.07, noseH * 0.09, -0.35, 0, Math.PI * 2);
    ctx.ellipse(cx + noseW * 0.15, noseY + noseH * 0.10, noseW * 0.07, noseH * 0.09, 0.35, 0, Math.PI * 2);
    ctx.fillStyle = pal.nostril;
    ctx.fill();

    ctx.beginPath();
    ctx.ellipse(cx - noseW * 0.12, noseY - noseH * 0.24, noseW * 0.13, noseH * 0.06, -0.45, 0, Math.PI * 2);
    ctx.fillStyle = pal.noseGloss;
    ctx.fill();

    var eyeY = noseY - noseH * 0.62;
    var eyeDX = noseW * 0.36;
    var eyeR = Math.max(1.7, s * 0.034);
    var side;
    if (blink) {
      ctx.strokeStyle = pal.eye;
      ctx.lineWidth = Math.max(1.2, eyeR * 0.45);
      ctx.lineCap = "round";
      for (side = -1; side <= 1; side += 2) {
        ctx.beginPath();
        ctx.moveTo(cx + side * eyeDX - eyeR, eyeY);
        ctx.quadraticCurveTo(cx + side * eyeDX, eyeY + eyeR * 0.35, cx + side * eyeDX + eyeR, eyeY);
        ctx.stroke();
      }
    } else {
      for (side = -1; side <= 1; side += 2) {
        ctx.beginPath();
        ctx.ellipse(cx + side * eyeDX, eyeY, eyeR * 1.05, eyeR * 0.9, 0, 0, Math.PI * 2);
        ctx.fillStyle = pal.eye;
        ctx.fill();
        ctx.beginPath();
        ctx.arc(cx + side * eyeDX + eyeR * 0.28, eyeY - eyeR * 0.28, eyeR * 0.28, 0, Math.PI * 2);
        ctx.fillStyle = "#fffaf4";
        ctx.fill();
      }
    }

    return { noseY: noseY, noseW: noseW, noseH: noseH };
  }

  function drawClingBody(ctx, cx, cy, s, pal) {
    ctx.beginPath();
    ctx.ellipse(cx, cy + s * 0.40, s * 0.26, s * 0.18, 0, 0, Math.PI * 2);
    var bodyGrad = ctx.createRadialGradient(cx - s * 0.06, cy + s * 0.32, s * 0.04, cx, cy + s * 0.42, s * 0.30);
    bodyGrad.addColorStop(0, pal.head);
    bodyGrad.addColorStop(1, pal.headLo);
    fillStroke(ctx, bodyGrad, pal.line, 1.3);

    var side;
    for (side = -1; side <= 1; side += 2) {
      ctx.beginPath();
      ctx.moveTo(cx + side * s * 0.14, cy + s * 0.28);
      ctx.quadraticCurveTo(cx + side * s * 0.40, cy + s * 0.34, cx + side * s * 0.32, cy + s * 0.52);
      ctx.quadraticCurveTo(cx + side * s * 0.16, cy + s * 0.58, cx + side * s * 0.08, cy + s * 0.46);
      ctx.quadraticCurveTo(cx + side * s * 0.20, cy + s * 0.40, cx + side * s * 0.14, cy + s * 0.28);
      ctx.closePath();
      fillStroke(ctx, pal.ear, pal.line, 1.15);
      ctx.beginPath();
      ctx.ellipse(cx + side * s * 0.20, cy + s * 0.54, s * 0.07, s * 0.035, side * 0.2, 0, Math.PI * 2);
      fillStroke(ctx, pal.paw, pal.line, 1);
    }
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

  function paintLeapMask(mask, pose, fit, ox, oy) {
    var m = mask.ctx;
    m.setTransform(1, 0, 0, 1, 0, 0);
    m.fillStyle = "#000";
    m.fillRect(0, 0, mask.w, mask.h);
    var g = m.createLinearGradient(
      fit.cx - fit.scale * 0.4, fit.cy - fit.scale * 0.5,
      fit.cx + fit.scale * 0.5, fit.cy + fit.scale * 0.35
    );
    g.addColorStop(0, "#ffffff");
    g.addColorStop(0.35, "#d0d0d0");
    g.addColorStop(0.7, "#6a6a6a");
    g.addColorStop(1, "#3c3c3c");
    drawLeapRoo(m, pose, fit.cx, fit.cy, fit.scale, ox, oy, {
      fill: g,
      stroke: "#ffffff",
      lineW: Math.max(2, fit.scale * 0.018),
      eye: "#111111",
      nose: "#111111",
      inner: "rgba(20,20,20,0.45)",
      swoosh: "#f4f4f4"
    });
  }

  function drawObsidianRoo(ctx, w, h, time, st, compact) {
    var p = easeInOutQuart(st.progress);
    var pose = leapMotion(time, p);
    var box = stageBox(w, h, compact, 0);
    var fit = fitUnit(box, leapCycleBounds(0.06), compact ? 2 : 6);
    var ox = st.mouseX * (compact ? 2 : 4) * p;
    var oy = st.mouseY * (compact ? 1 : 3) * p;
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

    drawAusGhost(ctx, fit.cx, fit.cy, fit.scale * 0.7, "#34ffc3", 0.10);
    paintLeapMask(mask, pose, fit, ox, oy);
    var img = mask.ctx.getImageData(0, 0, w, h).data;
    var mx = (st.mouseX * 0.5 + 0.5) * w;
    var my = (st.mouseY * 0.5 + 0.5) * h;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    var x, y, idx, lum, edge, ch, dx, dy, d, reach, force, flicker, rampI;
    var glyphRight = compact ? w - 4 : box.right - 2;
    for (y = 4; y < h - 4; y += step) {
      for (x = 4; x < glyphRight; x += step) {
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
          reach = compact ? 22 : 48;
          if (d < reach && d > 0.1) {
            force = (1 - d / reach) * (compact ? 2 : 4);
            dx += ((dx - mx) / d) * force;
            dy += ((dy - my) / d) * force;
          }
        }
        dx = clamp(dx, 3, glyphRight);
        dy = clamp(dy, 3, h - 3);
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
      var foot = leapPoint(pose, "toe", fit.cx, fit.cy, fit.scale, ox, oy);
      if (!st.dustBurst || time - st.dustBurst > 0.28) {
        st.dustBurst = time;
        var di;
        for (di = 0; di < (compact ? 16 : 54); di++) {
          st.dust.push({
            x: foot.x + (Math.random() - 0.5) * 28,
            y: foot.y - Math.random() * 8,
            vx: -10 - Math.random() * 70,
            vy: -24 - Math.random() * 50,
            life: 0.45 + Math.random() * 0.4,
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
      du.vy += 80 * 0.016;
      if (du.age < du.life && du.x > 4 && du.x < glyphRight && du.y > box.top && du.y < box.bottom) {
        ctx.fillStyle = "rgba(150, 255, 226, " + (1 - du.age / du.life) * 0.95 + ")";
        ctx.font = "700 " + (compact ? 9 : 12) + "px 'IBM Plex Mono', ui-monospace, monospace";
        ctx.fillText(du.ch, du.x, du.y);
        dustNext.push(du);
      }
    }
    st.dust = dustNext;

    drawWord(
      ctx, w, box, p, "#e9fff8", "rgba(210,230,236,0.88)",
      p > 0.55 ? "ASCII KANGAROO · LEAP CYCLE" : "TERMINAL ROO · HOVER TO LEAP",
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
    var box = stageBox(w, h, compact, 0);
    var fit = fitUnit(box, koalaBounds(), compact ? 2 : 6);
    var cx = fit.cx + st.mouseX * (compact ? 2 : 4) * p;
    var cy = fit.cy + st.mouseY * (compact ? 1 : 3) * p;
    var s = fit.scale;
    var blink = ((time * (st.hovered ? 2.4 : 0.7)) % 3.4) < 0.12;
    var route = clamp((p - 0.10) / 0.42, 0, 1);
    var ripple = clamp((p - 0.42) / 0.50, 0, 1);
    var pal = {
      ear: "#6a5a42",
      earHi: "#e2c49a",
      earLo: "#3a3228",
      rim: "#f6e2c4",
      inner: "#2c241c",
      head: "#8d7656",
      headHi: "#f0d7b4",
      headLo: "#4a3c2c",
      gloss: "rgba(255, 244, 220, 0.68)",
      line: "rgba(224, 176, 112, 0.9)",
      nose: "#1a100c",
      noseHi: "#4a3224",
      noseLine: ripple > 0.1 ? "#fbbf24" : "#8a5420",
      nostril: "#070504",
      noseGloss: "rgba(255, 226, 176, 0.34)",
      eye: "#140e0a",
      paw: "#5a4632"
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

    drawAusGhost(ctx, cx, cy, s * 0.72, "#d9863e", 0.1);

    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.58, cy + s * 0.60);
    ctx.quadraticCurveTo(cx, cy + s * 0.52, cx + s * 0.58, cy + s * 0.60);
    ctx.strokeStyle = "#5a3414";
    ctx.lineWidth = compact ? 5 : Math.max(8, s * 0.055);
    ctx.stroke();
    ctx.strokeStyle = "#e09a4a";
    ctx.lineWidth = compact ? 1.2 : 2;
    ctx.stroke();

    drawClingBody(ctx, cx, cy, s, pal);

    var traces = [
      [[-0.54, 0.58], [-0.30, 0.40], [-0.12, 0.18], [-0.04, 0.06]],
      [[0.54, 0.58], [0.30, 0.40], [0.12, 0.18], [0.04, 0.06]],
      [[-0.34, -0.08], [-0.16, 0.00], [-0.06, 0.08]],
      [[0.34, -0.08], [0.16, 0.00], [0.06, 0.08]],
      [[-0.20, 0.22], [-0.10, 0.16], [0.00, 0.10]],
      [[0.20, 0.22], [0.10, 0.16], [0.00, 0.10]]
    ];
    var i;
    for (i = 0; i < traces.length; i++) {
      strokeTrace(ctx, traces[i], cx, cy, s, 1, "rgba(180, 115, 62, " + (0.22 + 0.16 * route) + ")", compact ? 1 : 1.5);
      if (route > 0.02) {
        var local = clamp(route * 1.35 - i * 0.08, 0, 1);
        ctx.shadowColor = "rgba(245, 158, 11, 0.75)";
        ctx.shadowBlur = 8 * local;
        strokeTrace(ctx, traces[i], cx, cy, s, local, "#ffd27a", compact ? 1.4 : 2.2);
        ctx.shadowBlur = 0;
      }
    }

    var face = drawKoalaHead(ctx, cx, cy - s * 0.04, s, pal, blink);
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(cx, face.noseY, face.noseW * 0.40, face.noseH * 0.36, 0, 0, Math.PI * 2);
    ctx.clip();
    var leds = [];
    var rr, cc;
    for (rr = 0; rr < 4; rr++) {
      for (cc = 0; cc < 3; cc++) leds.push([(cc - 1) * 0.22, (rr - 1.4) * 0.18]);
    }
    for (i = 0; i < leds.length; i++) {
      var wave = Math.sin(time * 5.2 - i * 0.62) * 0.5 + 0.5;
      var on = ripple > 0.08 && wave > (1 - ripple) * 0.42;
      ctx.beginPath();
      ctx.arc(cx + leds[i][0] * face.noseW, face.noseY + leds[i][1] * face.noseH, compact ? 1.3 : 2.3, 0, Math.PI * 2);
      ctx.fillStyle = on ? "#fbbf24" : "#2a1a0c";
      if (on) {
        ctx.shadowColor = "#fde68a";
        ctx.shadowBlur = compact ? 5 : 10;
      }
      ctx.fill();
      ctx.shadowBlur = 0;
    }
    ctx.restore();

    drawWord(
      ctx, w, box, p, "#fde68a", "#c48448",
      p > 0.55 ? "PCB KOALA · LED RIPPLE" : "COPPER FUR · HOVER TO ROUTE",
      "rgba(52, 211, 153, " + (0.35 + 0.55 * p) + ")"
    );
  }

  /* ---------- Phosphor CRT kangaroo ---------- */

  function drawMuybridgeStrip(ctx, w, h, p) {
    var studies = [LEAP_CROUCH, LEAP_LAUNCH, LEAP_AIR, LEAP_LAND];
    var labels = ["CROUCH", "LAUNCH", "AIR", "LAND"];
    var si;
    var frameW = 92;
    var frameH = 74;
    var gap = 6;
    var stripW = studies.length * frameW + (studies.length - 1) * gap;
    var stripX = Math.max(10, (w - stripW) * 0.5);
    var stripY = h - frameH - 8;
    for (si = 0; si < studies.length; si++) {
      var fx = stripX + si * (frameW + gap);
      var studyFit = fitUnit({
        left: fx + 6,
        right: fx + frameW - 6,
        top: stripY + 12,
        bottom: stripY + frameH - 5
      }, leapBounds(studies[si], 0), 0);
      ctx.save();
      ctx.beginPath();
      ctx.rect(fx, stripY, frameW, frameH);
      ctx.clip();
      ctx.fillStyle = "rgba(3, 12, 8, 0.78)";
      ctx.fillRect(fx, stripY, frameW, frameH);
      ctx.strokeStyle = "rgba(84, 255, 143, " + (0.28 + 0.5 * p) + ")";
      ctx.lineWidth = 1;
      ctx.strokeRect(fx + 0.5, stripY + 0.5, frameW - 1, frameH - 1);
      drawLeapRoo(ctx, studies[si], studyFit.cx, studyFit.cy, studyFit.scale, 0, 0, {
        fill: "rgba(84, 255, 143, 0.16)",
        stroke: "#9dffc0",
        lineW: 1.1,
        eye: "#d8ffe8",
        nose: "#d8ffe8",
        swoosh: "#7dffab",
        detail: false
      });
      ctx.restore();
      ctx.fillStyle = "rgba(125, 255, 171, 0.82)";
      ctx.font = "600 8px 'IBM Plex Mono', ui-monospace, monospace";
      ctx.textAlign = "center";
      ctx.fillText(labels[si], fx + frameW * 0.5, stripY + 9);
    }
  }

  function drawPhosphorRoo(ctx, w, h, time, st, compact) {
    var p = st.progress;
    var pose = leapMotion(time, p);
    var trail = compact ? 0.52 : 0.78;
    var stripH = (!compact && w >= 520) ? 98 : 0;
    var box = stageBox(w, h, compact, stripH);
    var fit = fitUnit(box, leapCycleBounds(trail), compact ? 2 : 6);
    var ox = st.mouseX * (compact ? 2 : 4) * p;
    var oy = st.mouseY * (compact ? 1 : 3) * p;
    var color = p > 0.45 ? "#7dffab" : "#3ee07a";

    ctx.fillStyle = "#030805";
    ctx.fillRect(0, 0, w, h);

    var glow = ctx.createRadialGradient(fit.cx, fit.cy, 12, fit.cx, fit.cy, fit.scale * 1.3);
    glow.addColorStop(0, "rgba(34, 255, 110, " + (0.08 + 0.12 * p) + ")");
    glow.addColorStop(1, "rgba(0, 0, 0, 0.45)");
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

    drawAusGhost(ctx, fit.cx, fit.cy, fit.scale * 0.7, "#54ff8f", 0.12);

    if (p > 0.32) {
      var cycleNow = pose.cycle != null ? pose.cycle : boundCycle(time, 0.58 + p * 0.26);
      var ghosts = [
        { pose: leapAt((cycleNow + 0.78) % 1), dx: fit.scale * (compact ? 0.12 : 0.18), a: 0.16 },
        { pose: leapAt((cycleNow + 0.58) % 1), dx: fit.scale * (compact ? 0.22 : 0.34), a: 0.24 },
        { pose: leapAt((cycleNow + 0.38) % 1), dx: fit.scale * (compact ? 0.32 : 0.48), a: 0.14 }
      ];
      var gi;
      for (gi = 0; gi < ghosts.length; gi++) {
        ctx.save();
        ctx.globalAlpha = ghosts[gi].a;
        ctx.shadowColor = "#54ff8f";
        ctx.shadowBlur = compact ? 3 : 6;
        drawLeapRoo(ctx, ghosts[gi].pose, fit.cx - ghosts[gi].dx, fit.cy, fit.scale * 0.96, ox, oy, {
          fill: "rgba(84, 255, 143, 0.05)",
          stroke: "#9dffc0",
          lineW: compact ? 1 : 1.3,
          eye: "rgba(216,255,232,0.55)",
          nose: "rgba(216,255,232,0.4)",
          swoosh: "#9dffc0",
          detail: false
        });
        ctx.restore();
      }

      if (!compact && w >= 520) {
        drawMuybridgeStrip(ctx, w, h, p);
      }
    } else if (!compact && w >= 520) {
      drawMuybridgeStrip(ctx, w, h, p);
    }

    ctx.save();
    ctx.shadowColor = color;
    ctx.shadowBlur = compact ? 7 : 12;
    drawLeapRoo(ctx, pose, fit.cx, fit.cy, fit.scale, ox, oy, {
      fill: "rgba(84, 255, 143, 0.14)",
      stroke: color,
      lineW: compact ? 1.6 : 2.2,
      eye: "#f4fff8",
      nose: "#d8ffe8",
      inner: "rgba(216, 255, 232, 0.45)",
      swoosh: "#b8ffd4"
    });
    ctx.restore();
    drawLeapRoo(ctx, pose, fit.cx, fit.cy, fit.scale, ox, oy, {
      stroke: "#eafff2",
      lineW: compact ? 1 : 1.2,
      eye: "#ffffff",
      nose: "#ffffff",
      inner: "rgba(234, 255, 242, 0.4)",
      swoosh: "#f4fff8"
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
    vig.addColorStop(1, "rgba(0,0,0,0.55)");
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);

    drawWord(
      ctx, w, box, p, "#d8ffe8", "#2fd16a",
      p > 0.5 ? "CRT KANGAROO · MUYBRIDGE HOP" : "VECTOR ROO · HOVER TO SCOPE",
      "rgba(110, 255, 165, " + (0.4 + 0.5 * p) + ")"
    );
  }

  /* ---------- Edge Orbit koala ---------- */

  function drawOrbitKoala(ctx, w, h, time, st, compact) {
    var p = easeInOutQuart(st.progress);
    var orbitPad = compact ? 0.16 : 0.20;
    var bounds = koalaBounds();
    bounds.minX -= orbitPad;
    bounds.maxX += orbitPad;
    bounds.minY -= orbitPad * 0.7;
    bounds.maxY += orbitPad * 0.35;
    var box = stageBox(w, h, compact, 0);
    var fit = fitUnit(box, bounds, compact ? 2 : 6);
    var cx = fit.cx + st.mouseX * (compact ? 2 : 4) * p;
    var cy = fit.cy + st.mouseY * (compact ? 1 : 3) * p;
    var s = fit.scale;
    var pal = {
      ear: "#2a4a72",
      earHi: "#b7e4f8",
      earLo: "#16304c",
      rim: "#f2fbff",
      inner: "#12243c",
      head: "#3f6e9c",
      headHi: "#d4f1ff",
      headLo: "#1c3454",
      gloss: "rgba(245, 252, 255, 0.70)",
      line: "rgba(197, 231, 248, 0.9)",
      nose: "#1a100c",
      noseHi: "#3d2c24",
      noseLine: "#9ad8f5",
      nostril: "#070504",
      noseGloss: "rgba(220, 240, 255, 0.38)",
      eye: "#100c0a",
      paw: "#1a2c4e"
    };

    ctx.fillStyle = "#03050c";
    ctx.fillRect(0, 0, w, h);

    var halo = ctx.createRadialGradient(cx, cy, 8, cx, cy, s * 0.9);
    halo.addColorStop(0, "rgba(56, 189, 248, " + (0.16 + 0.2 * p) + ")");
    halo.addColorStop(1, "rgba(3, 5, 12, 0)");
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, w, h);

    drawAusGhost(ctx, cx, cy, s * 0.7, "#38bdf8", 0.1);

    var n = compact ? 20 : 48;
    var particles = [];
    var i;
    var rad = s * 0.70;
    for (i = 0; i < n; i++) {
      var a = time * (0.45 + p * 1.7) + (i / n) * Math.PI * 2;
      var x3 = Math.cos(a) * rad;
      var z3 = Math.sin(a) * rad;
      var y3 = Math.sin(a * 1.15 + i * 0.35) * rad * 0.16;
      var y2 = y3 * 0.5 - z3 * 0.55;
      var z2 = y3 * 0.25 + z3 * 0.92;
      particles.push({
        x: cx + x3,
        y: cy + y2,
        z: z2,
        r: (compact ? 1.15 : 2.6) * (0.42 + 1.05 * (z2 / rad * 0.5 + 0.5)),
        hot: i % 3 === 0
      });
    }
    particles.sort(function (a, b) { return a.z - b.z; });

    function drawRing(front) {
      ctx.beginPath();
      ctx.ellipse(cx, cy + s * 0.18, s * 0.46, s * 0.16, -0.28, front ? 0.05 : Math.PI, front ? Math.PI - 0.05 : Math.PI * 2);
      ctx.strokeStyle = "rgba(56, 189, 248, " + (0.38 + 0.5 * p) + ")";
      ctx.lineWidth = compact ? 1.2 : 1.8;
      ctx.stroke();
    }

    function drawParticles(front) {
      var k;
      for (k = 0; k < particles.length; k++) {
        var pt = particles[k];
        if (front ? pt.z < 0 : pt.z >= 0) continue;
        if (pt.x - pt.r < box.left || pt.x + pt.r > box.right || pt.y - pt.r < box.top || pt.y + pt.r > box.bottom) continue;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
        ctx.fillStyle = pt.hot ? "#e8f7ff" : "#38bdf8";
        ctx.globalAlpha = front ? 0.98 : 0.34;
        ctx.shadowColor = "#38bdf8";
        ctx.shadowBlur = front ? 12 : 3;
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.globalAlpha = 1;
      }
    }

    drawRing(false);
    drawParticles(false);
    drawClingBody(ctx, cx, cy, s, pal);

    var chip = s * 0.26;
    var chipY = cy + s * 0.42;
    ctx.fillStyle = "#081428";
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = compact ? 1.1 : 1.6;
    ctx.fillRect(cx - chip * 0.5, chipY, chip, chip * 0.62);
    ctx.strokeRect(cx - chip * 0.5, chipY, chip, chip * 0.62);
    ctx.fillStyle = "#7dd3fc";
    ctx.font = "700 " + (compact ? 7 : 10) + "px 'IBM Plex Mono', ui-monospace, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("SI", cx, chipY + chip * 0.31);

    drawKoalaHead(ctx, cx, cy - s * 0.06, s, pal, false);
    drawRing(true);
    drawParticles(true);

    drawWord(
      ctx, w, box, p, "#f0f9ff", "#8b9bb4",
      p > 0.5 ? "ORBIT KOALA · AGENTS IN 3D" : "EDGE KOALA · HOVER TO ORBIT",
      p > 0.5 ? "#7dd3fc" : "rgba(148, 163, 184, 0.55)"
    );
  }

  /* ---------- Tensorfold low-poly kangaroo ---------- */

  var POLY_KEYS = [
    "tailTip", "tailHi", "tailMid", "tailRoot", "tailLo", "tailBot", "tailTipLo",
    "rump", "back", "nape", "shoulder",
    "earB", "earBin", "earJoin", "earF", "earFin",
    "brow", "muzzle", "nose", "lip", "chin", "throat",
    "chest", "arm", "elbow", "paw", "belly",
    "hip", "haunch", "knee", "shin", "ankle", "heel", "sole", "toe", "toeTop"
  ];

  function polyPose(map, lift) {
    var pose = { lift: lift || 0 };
    var i;
    for (i = 0; i < POLY_KEYS.length; i++) {
      pose[POLY_KEYS[i]] = { x: map[POLY_KEYS[i]][0], y: map[POLY_KEYS[i]][1] };
    }
    pose.eye = { x: pose.brow.x + 0.08, y: pose.brow.y + 0.06 };
    pose.pouch = { x: (pose.belly.x + pose.chest.x) * 0.5 + 0.02, y: (pose.belly.y + pose.chest.y) * 0.5 };
    return pose;
  }

  var POLY_STAND_MAP = {
    tailTip: [-1.62, 0.08], tailHi: [-1.28, -0.10], tailMid: [-0.92, -0.08], tailRoot: [-0.62, -0.16],
    tailLo: [-0.78, 0.28], tailBot: [-1.18, 0.22], tailTipLo: [-1.52, 0.26],
    rump: [-0.48, -0.28], back: [-0.30, -0.62], nape: [-0.10, -0.86], shoulder: [-0.02, -0.46],
    earB: [-0.18, -1.36], earBin: [0.00, -0.92], earJoin: [0.10, -0.88],
    earF: [0.18, -1.42], earFin: [0.34, -0.86],
    brow: [0.22, -0.86], muzzle: [0.54, -0.72], nose: [0.66, -0.58], lip: [0.52, -0.46],
    chin: [0.34, -0.42], throat: [0.16, -0.40],
    chest: [0.26, -0.06], arm: [0.40, 0.08], elbow: [0.34, 0.28], paw: [0.16, 0.32],
    belly: [0.00, 0.22], hip: [-0.50, 0.24], haunch: [-0.38, 0.54],
    knee: [0.10, 0.44], shin: [0.32, 0.54], ankle: [-0.14, 0.72],
    heel: [0.30, 0.76], sole: [0.72, 0.72], toe: [0.88, 0.60], toeTop: [0.64, 0.50]
  };

  function morphPoly(spec) {
    var map = {};
    var i, key, pt;
    for (i = 0; i < POLY_KEYS.length; i++) {
      key = POLY_KEYS[i];
      pt = [POLY_STAND_MAP[key][0], POLY_STAND_MAP[key][1]];
      pt[1] += spec.dy || 0;
      if (spec.leg && /haunch|knee|shin|ankle|heel|sole|toe/.test(key)) {
        pt[1] += spec.leg;
        if (spec.legX) pt[0] += spec.legX;
      }
      if (spec.head && /ear|nape|brow|muzzle|nose|lip|chin|throat/.test(key)) pt[1] += spec.head;
      if (spec.tail && key.indexOf("tail") === 0) pt[1] += spec.tail;
      map[key] = pt;
    }
    return polyPose(map, spec.lift || 0);
  }

  var POLY_STAND = polyPose(POLY_STAND_MAP, 0);
  var POLY_CROUCH = morphPoly({ dy: 0.08, leg: 0.02, head: 0.03, tail: 0.03, lift: 0 });
  var POLY_AIR = morphPoly({ dy: -0.10, leg: -0.34, legX: -0.04, head: -0.06, tail: 0.16, lift: 0.62 });
  var POLY_LAND = morphPoly({ dy: 0.05, leg: 0.03, head: 0.02, lift: 0.02 });

  function copyPoly(src) {
    var out = { lift: src.lift || 0 };
    var k;
    for (k in src) {
      if (!src.hasOwnProperty(k) || k === "lift" || k === "cycle") continue;
      if (src[k] && typeof src[k].x === "number") out[k] = { x: src[k].x, y: src[k].y };
    }
    if (src.cycle != null) out.cycle = src.cycle;
    return out;
  }

  function mixPoly(a, b, t) {
    t = easeInOut(clamp(t, 0, 1));
    var out = copyPoly(a);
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

  function polyAt(cycle) {
    if (cycle < 0.18) return mixPoly(POLY_STAND, POLY_CROUCH, cycle / 0.18);
    if (cycle < 0.36) return mixPoly(POLY_CROUCH, POLY_AIR, (cycle - 0.18) / 0.18);
    if (cycle < 0.68) return mixPoly(POLY_AIR, POLY_AIR, 1);
    if (cycle < 0.84) return mixPoly(POLY_AIR, POLY_LAND, (cycle - 0.68) / 0.16);
    return mixPoly(POLY_LAND, POLY_STAND, (cycle - 0.84) / 0.16);
  }

  function polyBounds(pose) {
    var minX = 9, maxX = -9, minY = 9, maxY = -9;
    var i, pt, lift = pose.lift || 0;
    for (i = 0; i < POLY_KEYS.length; i++) {
      pt = pose[POLY_KEYS[i]];
      if (pt.x < minX) minX = pt.x;
      if (pt.x > maxX) maxX = pt.x;
      if (pt.y - lift < minY) minY = pt.y - lift;
      if (pt.y - lift > maxY) maxY = pt.y - lift;
    }
    return { minX: minX - 0.24, maxX: maxX + 0.28, minY: minY - 0.28, maxY: maxY + 0.16 };
  }

  function polyCycleBounds() {
    var bounds = polyBounds(POLY_STAND);
    bounds = unionBounds(bounds, polyBounds(POLY_CROUCH));
    bounds = unionBounds(bounds, polyBounds(POLY_AIR));
    bounds = unionBounds(bounds, polyBounds(POLY_LAND));
    bounds.minX -= 0.16;
    bounds.maxX += 0.16;
    bounds.minY -= 0.16;
    bounds.maxY += 0.10;
    return bounds;
  }

  var POLY_OUTLINE = [
    "tailTip", "tailHi", "tailMid", "tailRoot", "rump", "back", "nape",
    "earB", "earBin", "earJoin", "earF", "earFin",
    "brow", "muzzle", "nose", "lip", "chin", "throat",
    "chest", "arm", "elbow", "paw", "knee", "shin", "toeTop", "toe", "sole", "heel", "ankle", "haunch", "hip",
    "tailLo", "tailBot", "tailTipLo"
  ];

  var POLY_FACES = [
    ["tailTip", "tailHi", "tailTipLo", "#2dd4bf"],
    ["tailHi", "tailMid", "tailBot", "#14b8a6"],
    ["tailHi", "tailBot", "tailTipLo", "#0f766e"],
    ["tailMid", "tailRoot", "tailLo", "#115e59"],
    ["tailMid", "tailLo", "tailBot", "#0f766e"],
    ["tailRoot", "rump", "hip", "#134e4a"],
    ["tailRoot", "hip", "tailLo", "#115e59"],
    ["rump", "back", "shoulder", "#6d5ce0"],
    ["rump", "shoulder", "hip", "#5b4db8"],
    ["back", "nape", "shoulder", "#8b7cf6"],
    ["nape", "brow", "throat", "#f0a36b"],
    ["nape", "throat", "shoulder", "#7c6cf0"],
    ["shoulder", "throat", "chest", "#6d5ce0"],
    ["shoulder", "chest", "belly", "#5b4db8"],
    ["shoulder", "belly", "hip", "#4c3d9a"],
    ["brow", "muzzle", "chin", "#fb923c"],
    ["muzzle", "nose", "lip", "#fdba74"],
    ["muzzle", "lip", "chin", "#f6b27a"],
    ["brow", "chin", "throat", "#e8a06a"],
    ["nape", "earB", "earBin", "#5eead4"],
    ["earB", "earBin", "earJoin", "#2dd4bf"],
    ["brow", "earF", "earFin", "#99f6e4"],
    ["brow", "earFin", "muzzle", "#5eead4"],
    ["throat", "chest", "belly", "#7c6cf0"],
    ["chest", "arm", "elbow", "#c4b5fd"],
    ["chest", "elbow", "paw", "#a78bfa"],
    ["chest", "paw", "belly", "#8b7cf6"],
    ["belly", "paw", "knee", "#7c6cf0"],
    ["hip", "belly", "haunch", "#5b4db8"],
    ["belly", "haunch", "knee", "#6d5ce0"],
    ["haunch", "knee", "shin", "#4c3d9a"],
    ["haunch", "shin", "ankle", "#5b4db8"],
    ["knee", "shin", "toeTop", "#2dd4bf"],
    ["shin", "toeTop", "toe", "#5eead4"],
    ["shin", "toe", "sole", "#14b8a6"],
    ["shin", "sole", "heel", "#2dd4bf"],
    ["haunch", "ankle", "heel", "#4c3d9a"],
    ["shin", "heel", "ankle", "#115e59"]
  ];

  function tracePolyRoo(ctx, pose, cx, cy, scale) {
    var lift = pose.lift || 0;
    var i, key, x, y;
    ctx.beginPath();
    for (i = 0; i < POLY_OUTLINE.length; i++) {
      key = POLY_OUTLINE[i];
      x = cx + pose[key].x * scale;
      y = cy + (pose[key].y - lift) * scale;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
  }

  function shadeHex(hex, ndot) {
    var n = parseInt(hex.slice(1), 16);
    var r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    var lit = 0.48 + ndot * 0.62;
    r = Math.min(255, Math.round(r * lit));
    g = Math.min(255, Math.round(g * lit));
    b = Math.min(255, Math.round(b * lit));
    return "rgb(" + r + "," + g + "," + b + ")";
  }

  function drawTensorfoldRoo(ctx, w, h, time, st, compact) {
    var p = easeInOutQuart(st.progress);
    var reducedStill = st.progress >= 0.99 && !st.hovered;
    if (st.hovered && !st.foldArmed) {
      st.foldArmed = true;
      st.foldStart = time;
    }
    if (!st.hovered) st.foldArmed = false;
    if (st.foldStart == null) st.foldStart = time;
    var fold = reducedStill ? 1 : easeInOutQuart(clamp((time - st.foldStart) / 1.05, 0, 1));
    var pose = POLY_STAND;
    if (fold > 0.94 && p > 0.42) {
      var cycle = boundCycle(time, 0.55 + p * 0.22);
      pose = p >= 0.9 ? polyAt(cycle) : mixPoly(POLY_STAND, polyAt(cycle), (p - 0.42) / 0.48);
      pose.cycle = cycle;
    } else {
      pose = copyPoly(POLY_STAND);
      pose.earF.y += Math.sin(time * 1.8) * 0.01;
    }

    var box = stageBox(w, h, compact, 0);
    var fit = fitUnit(box, polyCycleBounds(), compact ? 2 : 5);
    var cx = fit.cx;
    var cy = fit.cy;
    var scale = fit.scale;
    var lift = pose.lift || 0;

    ctx.fillStyle = "#06060d";
    ctx.fillRect(0, 0, w, h);

    var aura = ctx.createRadialGradient(cx, cy, 8, cx, cy, scale * 1.05);
    aura.addColorStop(0, "rgba(139, 92, 246, " + (0.12 + 0.14 * p) + ")");
    aura.addColorStop(0.55, "rgba(20, 184, 166, " + (0.08 + 0.10 * p) + ")");
    aura.addColorStop(1, "rgba(6, 6, 13, 0)");
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, w, h);

    drawAusGhost(ctx, cx, cy, scale * 0.72, "#5eead4", 0.1);

    var drawn = [];
    var i, k;
    for (i = 0; i < POLY_FACES.length; i++) {
      var face = POLY_FACES[i];
      var local = reducedStill ? 1 : easeOutCubic(clamp((fold - (i / POLY_FACES.length) * 0.7) / 0.3, 0, 1));
      var pts = [];
      for (k = 0; k < 3; k++) {
        var key = face[k];
        var tx = pose[key].x;
        var ty = pose[key].y - lift;
        var slide = (1 - local) * 0.07;
        var flatX = tx + Math.cos(i * 1.7) * slide;
        var flatY = ty + Math.sin(i * 1.15) * slide - (1 - local) * 0.05;
        pts.push({
          x: cx + lerp(flatX, tx, local) * scale,
          y: cy + lerp(flatY, ty, local) * scale,
          z: local * (k === 1 ? 0.08 : 0.02)
        });
      }
      var ax = pts[1].x - pts[0].x, ay = pts[1].y - pts[0].y;
      var bx = pts[2].x - pts[0].x, by = pts[2].y - pts[0].y;
      var nz = ax * by - ay * bx;
      var ndot = clamp(Math.abs(nz) / (scale * scale * 0.08 + 1), 0.15, 1);
      ndot = 0.35 + 0.65 * ndot;
      drawn.push({ pts: pts, color: face[3], ndot: ndot, z: (pts[0].z + pts[1].z + pts[2].z) / 3, local: local });
    }

    if (fold > 0.55) {
      ctx.save();
      ctx.globalAlpha = clamp((fold - 0.55) / 0.35, 0, 1);
      tracePolyRoo(ctx, pose, cx, cy, scale);
      ctx.fillStyle = "#1a1430";
      ctx.fill();
      ctx.restore();
    }

    drawn.sort(function (a, b) { return a.z - b.z; });
    ctx.save();
    if (fold > 0.82) {
      tracePolyRoo(ctx, pose, cx, cy, scale);
      ctx.clip();
    }
    for (i = 0; i < drawn.length; i++) {
      var d = drawn[i];
      ctx.beginPath();
      ctx.moveTo(d.pts[0].x, d.pts[0].y);
      ctx.lineTo(d.pts[1].x, d.pts[1].y);
      ctx.lineTo(d.pts[2].x, d.pts[2].y);
      ctx.closePath();
      ctx.fillStyle = shadeHex(d.color, d.ndot);
      ctx.globalAlpha = 0.78 + 0.22 * d.local;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = "rgba(237, 233, 254, " + (0.40 + 0.42 * d.local) + ")";
      ctx.lineWidth = compact ? 0.7 : 1.05;
      ctx.stroke();
    }
    ctx.restore();

    if (fold > 0.7) {
      ctx.save();
      ctx.globalAlpha = clamp((fold - 0.7) / 0.25, 0, 1);
      tracePolyRoo(ctx, pose, cx, cy, scale);
      ctx.strokeStyle = "rgba(237, 233, 254, 0.92)";
      ctx.lineWidth = compact ? 1.2 : 1.7;
      ctx.stroke();
      ctx.restore();
    }

    if (fold > 0.72) {
      var eye = {
        x: cx + pose.eye.x * scale,
        y: cy + (pose.eye.y - lift) * scale
      };
      ctx.beginPath();
      ctx.arc(eye.x, eye.y, Math.max(1.2, scale * 0.016), 0, Math.PI * 2);
      ctx.fillStyle = "#f8fafc";
      ctx.fill();
    }

    var joeyP = reducedStill ? 1 : (fold > 0.9 ? clamp((fold - 0.9) / 0.1, 0, 1) : 0);
    if (p > 0.45) joeyP = Math.max(joeyP, clamp((p - 0.45) / 0.3, 0, 1));
    if (joeyP > 0.02) {
      var jx = cx + pose.pouch.x * scale;
      var jy = cy + (pose.pouch.y - lift) * scale - scale * 0.16 * joeyP;
      var js = scale * (compact ? 0.40 : 0.56);
      ctx.save();
      ctx.globalAlpha = joeyP;
      ctx.beginPath();
      ctx.moveTo(jx - js * 0.22, jy + js * 0.34);
      ctx.lineTo(jx - js * 0.34, jy - js * 0.62 * joeyP);
      ctx.lineTo(jx - js * 0.08, jy - js * 0.10);
      ctx.lineTo(jx + js * 0.08, jy - js * 0.70 * joeyP);
      ctx.lineTo(jx + js * 0.24, jy - js * 0.06);
      ctx.lineTo(jx + js * 0.52, jy + js * 0.04);
      ctx.lineTo(jx + js * 0.18, jy + js * 0.34);
      ctx.closePath();
      ctx.fillStyle = "#f0a36b";
      ctx.fill();
      ctx.strokeStyle = "#f5f3ff";
      ctx.lineWidth = compact ? 1 : 1.4;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(jx + js * 0.20, jy - js * 0.02, Math.max(1.2, js * 0.08), 0, Math.PI * 2);
      ctx.fillStyle = "#1e1b2e";
      ctx.fill();
      ctx.restore();
    }

    drawWord(
      ctx, w, box, p, "#f8fafc", "#94a3b8",
      p > 0.5 ? "ORIGAMI KANGAROO · JOEY PEEKS" : "PAPER ROO · HOVER TO FOLD",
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
