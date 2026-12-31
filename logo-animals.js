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

  /* Chunky kangaroo built from overlapping ellipses, facing right. */
  var ROO_PARTS = [
    { cx: 0.30, cy: 0.60, rx: 0.16, ry: 0.055, rot: 0.18 },
    { cx: 0.16, cy: 0.64, rx: 0.12, ry: 0.038, rot: 0.22 },
    { cx: 0.07, cy: 0.66, rx: 0.05, ry: 0.024, rot: 0.18 },
    { cx: 0.46, cy: 0.58, rx: 0.16, ry: 0.18, rot: -0.15 },
    { cx: 0.54, cy: 0.44, rx: 0.11, ry: 0.15, rot: 0.18 },
    { cx: 0.66, cy: 0.30, rx: 0.09, ry: 0.075, rot: 0.1 },
    { cx: 0.76, cy: 0.32, rx: 0.07, ry: 0.038, rot: 0.05 },
    { cx: 0.62, cy: 0.16, rx: 0.028, ry: 0.10, rot: -0.18 },
    { cx: 0.70, cy: 0.15, rx: 0.026, ry: 0.105, rot: 0.16 },
    { cx: 0.48, cy: 0.72, rx: 0.075, ry: 0.13, rot: 0.12 },
    { cx: 0.58, cy: 0.86, rx: 0.13, ry: 0.038, rot: 0.04 },
    { cx: 0.64, cy: 0.50, rx: 0.07, ry: 0.035, rot: 0.35 },
    { cx: 0.56, cy: 0.56, rx: 0.055, ry: 0.07, rot: 0.1 }
  ];

  function inEllipse(x, y, part) {
    var dx = x - part.cx;
    var dy = y - part.cy;
    var c = Math.cos(-(part.rot || 0));
    var s = Math.sin(-(part.rot || 0));
    var xr = dx * c - dy * s;
    var yr = dx * s + dy * c;
    return (xr * xr) / (part.rx * part.rx) + (yr * yr) / (part.ry * part.ry) <= 1;
  }

  function pointInKangaroo(x, y) {
    for (var i = 0; i < ROO_PARTS.length; i++) if (inEllipse(x, y, ROO_PARTS[i])) return true;
    return false;
  }

  function kangarooOutline() {
    var pts = [];
    var cx = 0.46, cy = 0.50;
    var i, k;
    for (i = 0; i < 56; i++) {
      var a = (i / 56) * Math.PI * 2;
      var lo = 0, hi = 0.62;
      for (k = 0; k < 16; k++) {
        var mid = (lo + hi) * 0.5;
        if (pointInKangaroo(cx + Math.cos(a) * mid, cy + Math.sin(a) * mid)) lo = mid;
        else hi = mid;
      }
      pts.push([cx + Math.cos(a) * lo, cy + Math.sin(a) * lo]);
    }
    return pts;
  }

  var ROO_OUTLINE = kangarooOutline();

  function traceRooOutline(ctx, cx, cy, scale) {
    ctx.beginPath();
    for (var i = 0; i < ROO_OUTLINE.length; i++) {
      var x = cx + (ROO_OUTLINE[i][0] - 0.5) * scale;
      var y = cy + (ROO_OUTLINE[i][1] - 0.5) * scale;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
  }

  function drawKangarooBody(ctx, cx, cy, scale, pose, fill, stroke, lineW) {
    pose = pose || { x: 0, y: 0 };
    ctx.save();
    ctx.translate(pose.x || 0, pose.y || 0);
    var i;
    for (i = 0; i < ROO_PARTS.length; i++) {
      var p = ROO_PARTS[i];
      ctx.beginPath();
      ctx.ellipse(
        cx + (p.cx - 0.5) * scale,
        cy + (p.cy - 0.5) * scale,
        p.rx * scale,
        p.ry * scale,
        p.rot || 0, 0, Math.PI * 2
      );
      if (fill) {
        ctx.fillStyle = fill;
        ctx.fill();
      }
    }
    if (stroke) {
      traceRooOutline(ctx, cx, cy, scale);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lineW || 1.6;
      ctx.lineJoin = "round";
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(cx + (0.70 - 0.5) * scale, cy + (0.29 - 0.5) * scale, Math.max(1.5, scale * 0.018), 0, Math.PI * 2);
    ctx.fillStyle = "#f4fff8";
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx + (0.56 - 0.5) * scale, cy + (0.56 - 0.5) * scale, scale * 0.04, scale * 0.055, 0.15, 0, Math.PI * 2);
    ctx.strokeStyle = stroke || fill || "#ffffff";
    ctx.lineWidth = Math.max(1, (lineW || 1.6) * 0.8);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx + (0.575 - 0.5) * scale, cy + (0.545 - 0.5) * scale, Math.max(1.1, scale * 0.012), 0, Math.PI * 2);
    ctx.fillStyle = "#f4fff8";
    ctx.fill();
    ctx.restore();
  }

  function lerp(a, b, t) { return a + (b - a) * t; }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }
  function easeInOutQuart(t) { return t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2; }

  function seededRand(seed) {
    var s = seed >>> 0;
    return function () {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function pointInPoly(px, py, poly) {
    var inside = false;
    var i, j;
    for (i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      var xi = poly[i][0], yi = poly[i][1], xj = poly[j][0], yj = poly[j][1];
      if ((yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi + 1e-9) + xi) inside = !inside;
    }
    return inside;
  }

  function tracePoly(ctx, poly, ox, oy, scale, hopX, hopY) {
    hopX = hopX || 0;
    hopY = hopY || 0;
    ctx.beginPath();
    for (var i = 0; i < poly.length; i++) {
      var x = ox + (poly[i][0] - 0.5) * scale + hopX;
      var y = oy + (poly[i][1] - 0.5) * scale + hopY;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
  }

  function layoutOf(w, h, compact) {
    if (compact) {
      return { compact: true, cx: w * 0.5, cy: h * 0.52, scale: Math.min(w, h) * 0.92, wx: 0, wy: 0, titleSize: 0 };
    }
    return {
      compact: false,
      cx: w * 0.33,
      cy: h * 0.52,
      scale: Math.min(w * 0.46, h * 0.82),
      wx: w * 0.71,
      wy: h * 0.48,
      titleSize: Math.max(22, Math.min(48, w * 0.082))
    };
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
      ctx.fillText(caption, L.wx, L.wy + L.titleSize * 0.78);
    }
  }

  function drawAusGhost(ctx, cx, cy, scale, stroke, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1;
    tracePoly(ctx, AU_MAINLAND, cx + scale * 0.28, cy + scale * 0.22, scale * 0.34);
    ctx.stroke();
    tracePoly(ctx, AU_TASMANIA, cx + scale * 0.28, cy + scale * 0.22, scale * 0.34);
    ctx.stroke();
    ctx.restore();
  }

  var ASCII_BODY = ["8", "#", "%", "▓", "▒", "A", "U", "/", "S", "I", "E"];
  var ASCII_EDGE = ["@", "█", "M", "W", "K", "R"];
  var ASCII_TRAIL = [".", ":", "+", "*", "·", "░"];

  function buildKangarooGlyphs(step) {
    var rand = seededRand(9021);
    var list = [];
    var y, x;
    for (y = 0.02; y <= 0.96; y += step) {
      for (x = 0.02; x <= 0.96; x += step) {
        if (!pointInKangaroo(x, y)) continue;
        var edge =
          !pointInKangaroo(x + step, y) ||
          !pointInKangaroo(x - step, y) ||
          !pointInKangaroo(x, y + step) ||
          !pointInKangaroo(x, y - step);
        list.push({
          x: x,
          y: y,
          edge: edge,
          glyph: (edge ? ASCII_EDGE : ASCII_BODY)[Math.floor(rand() * (edge ? ASCII_EDGE.length : ASCII_BODY.length))],
          phase: rand() * Math.PI * 2
        });
      }
    }
    return list;
  }

  var ROO_HERO = buildKangarooGlyphs(0.024);
  var ROO_COMPACT = buildKangarooGlyphs(0.046);

  function hopPose(time, p, compact) {
    var speed = 1.15 + p * 1.35;
    var cycle = (time * speed) % 1;
    var bound = Math.abs(Math.sin(cycle * Math.PI));
    var travel = p * ((cycle * 1.35) - 0.18);
    return {
      x: travel * (compact ? 8 : 42),
      y: -bound * p * (compact ? 7 : 22) + Math.sin(time * 2.2) * (1 - p) * (compact ? 1.2 : 3),
      bound: bound,
      cycle: cycle
    };
  }

  function drawObsidianRoo(ctx, w, h, time, st, compact) {
    var p = easeInOutQuart(st.progress);
    var L = layoutOf(w, h, compact);
    var glyphs = compact ? ROO_COMPACT : ROO_HERO;
    var pose = hopPose(time, p, compact);
    var glyphScale = compact ? Math.max(0.42, L.scale / 150) : Math.max(0.7, L.scale / 210);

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
      ctx.fillText("ausie@adl:~$ bound --roo", 14, 18);
    }

    drawAusGhost(ctx, L.cx, L.cy, L.scale, "#34ffc3", 0.12 + 0.08 * p);

    if (!st.rooTrail) st.rooTrail = [];
    if (p > 0.2 && !compact) {
      st.rooTrail.push({ x: pose.x, y: pose.y, t: time });
      if (st.rooTrail.length > 16) st.rooTrail.shift();
    } else if (p < 0.12) {
      st.rooTrail.length = 0;
    }

    var mx = (st.mouseX * 0.5 + 0.5) * w;
    var my = (st.mouseY * 0.5 + 0.5) * h;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    var ti;
    for (ti = 0; ti < st.rooTrail.length; ti++) {
      var ghost = st.rooTrail[ti];
      var age = (ti + 1) / st.rooTrail.length;
      var gi;
      for (gi = 0; gi < glyphs.length; gi += compact ? 2 : 1) {
        var gp = glyphs[gi];
        var tx = L.cx + (gp.x - 0.5) * L.scale + ghost.x;
        var ty = L.cy + (gp.y - 0.5) * L.scale + ghost.y;
        var resolve = p > 0.55 && age > 0.45;
        var ch = resolve ? "AU/SIE".charAt((gi + ti) % 6) : ASCII_TRAIL[(gi + ti) % ASCII_TRAIL.length];
        ctx.fillStyle = "rgba(52, 255, 195, " + (0.08 + age * 0.28) + ")";
        ctx.font = "500 " + (8.5 * glyphScale).toFixed(1) + "px 'IBM Plex Mono', ui-monospace, monospace";
        ctx.fillText(ch, tx, ty);
      }
    }

    var i;
    for (i = 0; i < glyphs.length; i++) {
      var pt = glyphs[i];
      var x = L.cx + (pt.x - 0.5) * L.scale + pose.x;
      var y = L.cy + (pt.y - 0.5) * L.scale + pose.y;
      if (st.hovered) {
        var dx = x - mx, dy = y - my, d = Math.hypot(dx, dy);
        var reach = compact ? 28 : 64;
        if (d < reach && d > 0.1) {
          var force = (1 - d / reach) * (compact ? 5 : 11);
          x += (dx / d) * force;
          y += (dy / d) * force;
        }
      }
      var flicker = 0.72 + 0.28 * Math.sin(time * 6 + pt.phase);
      ctx.fillStyle = pt.edge
        ? "rgba(52, 255, 195, " + flicker + ")"
        : "rgba(22, 210, 155, " + (0.55 + 0.35 * flicker) + ")";
      ctx.font = (pt.edge ? 700 : 500) + " " + ((pt.edge ? 12 : 10.2) * glyphScale).toFixed(1) + "px 'IBM Plex Mono', ui-monospace, monospace";
      ctx.fillText(pt.glyph, x, y);
    }

    var eyeX = L.cx + (0.70 - 0.5) * L.scale + pose.x;
    var eyeY = L.cy + (0.29 - 0.5) * L.scale + pose.y;
    ctx.beginPath();
    ctx.arc(eyeX, eyeY, compact ? 1.4 : 2.6, 0, Math.PI * 2);
    ctx.fillStyle = "#e9fff8";
    ctx.fill();

    drawWord(
      ctx, w, L, p, "#e9fff8", "rgba(210,230,236,0.88)",
      p > 0.55 ? "ASCII KANGAROO · TRAIL LOCK AU/SIE" : "TERMINAL ROO · HOVER TO BOUND",
      "rgba(130, 230, 200, " + (0.4 + 0.5 * p) + ")"
    );
  }

  function koalaEar(ctx, x, y, r, fill, stroke) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = Math.max(1.2, r * 0.08);
    ctx.stroke();
  }

  function drawCopperKoala(ctx, w, h, time, st, compact) {
    var p = easeOutCubic(st.progress);
    var L = layoutOf(w, h, compact);
    var cx = L.cx + st.mouseX * (compact ? 3 : 8) * p;
    var cy = L.cy + st.mouseY * (compact ? 2 : 6) * p;
    var s = L.scale;
    var blink = ((time * (st.hovered ? 2.4 : 0.7)) % 3.2) < 0.12;
    var power = 0.25 + 0.75 * p;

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

    var earR = s * 0.20;
    var headR = s * 0.30;
    koalaEar(ctx, cx - s * 0.28, cy - s * 0.22, earR, "#1a2418", "#d9863e");
    koalaEar(ctx, cx + s * 0.28, cy - s * 0.22, earR, "#1a2418", "#d9863e");
    koalaEar(ctx, cx - s * 0.28, cy - s * 0.22, earR * 0.52, "#2a1c0c", "#f59e0b");
    koalaEar(ctx, cx + s * 0.28, cy - s * 0.22, earR * 0.52, "#2a1c0c", "#f59e0b");

    ctx.beginPath();
    ctx.arc(cx, cy, headR, 0, Math.PI * 2);
    ctx.fillStyle = "#18261e";
    ctx.fill();
    ctx.strokeStyle = "rgba(217, 134, 62, " + (0.45 + 0.5 * p) + ")";
    ctx.lineWidth = compact ? 1.4 : 2.2;
    ctx.stroke();

    var traces = [
      [[-0.22, -0.08], [-0.10, -0.16], [0.04, -0.14], [0.16, -0.06]],
      [[-0.20, 0.06], [-0.08, 0.02], [0.06, 0.08], [0.20, 0.04]],
      [[-0.16, 0.16], [-0.02, 0.18], [0.12, 0.14]],
      [[-0.26, -0.22], [-0.30, -0.10], [-0.24, 0.04]],
      [[0.26, -0.22], [0.30, -0.10], [0.24, 0.04]],
      [[-0.08, -0.26], [0.00, -0.20], [0.10, -0.26]],
      [[-0.12, 0.22], [0.00, 0.26], [0.14, 0.22]]
    ];
    var i, k;
    for (i = 0; i < traces.length; i++) {
      var tr = traces[i];
      ctx.beginPath();
      for (k = 0; k < tr.length; k++) {
        var px = cx + tr[k][0] * s;
        var py = cy + tr[k][1] * s;
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = "rgba(180, 115, 62, 0.28)";
      ctx.lineWidth = compact ? 1.1 : 2;
      ctx.lineJoin = "round";
      ctx.stroke();
      if (p > 0.15) {
        ctx.strokeStyle = "#d98236";
        ctx.shadowColor = "rgba(245, 158, 11, 0.45)";
        ctx.shadowBlur = 8 * p;
        ctx.stroke();
        ctx.shadowBlur = 0;
        var cycle = (time * (0.35 + i * 0.07) + i * 0.13) % 1;
        var idx = cycle * (tr.length - 1);
        var a = Math.floor(idx);
        var b = Math.min(tr.length - 1, a + 1);
        var f = idx - a;
        var hx2 = cx + lerp(tr[a][0], tr[b][0], f) * s;
        var hy2 = cy + lerp(tr[a][1], tr[b][1], f) * s;
        ctx.beginPath();
        ctx.arc(hx2, hy2, compact ? 1.8 : 3.2, 0, Math.PI * 2);
        ctx.fillStyle = "#fff7d6";
        ctx.shadowColor = "#f59e0b";
        ctx.shadowBlur = compact ? 6 : 12;
        ctx.fill();
        ctx.shadowBlur = 0;
      }
    }

    function led(x, y, size, on) {
      ctx.fillStyle = "#111b15";
      ctx.strokeStyle = on ? "#fbbf24" : "#9a5d29";
      ctx.lineWidth = 1.4;
      ctx.fillRect(x - size * 0.5, y - size * 0.5, size, size);
      ctx.strokeRect(x - size * 0.5, y - size * 0.5, size, size);
      ctx.beginPath();
      ctx.arc(x, y, size * 0.22, 0, Math.PI * 2);
      ctx.fillStyle = on ? "#34d399" : "#7a4c22";
      if (on) {
        ctx.shadowColor = "#34d399";
        ctx.shadowBlur = 10 * power;
      }
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    var eyeS = compact ? 6 : 12;
    if (!blink) {
      led(cx - s * 0.11, cy - s * 0.04, eyeS, p > 0.2);
      led(cx + s * 0.11, cy - s * 0.04, eyeS, p > 0.2);
    } else {
      ctx.strokeStyle = "#d9863e";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(cx - s * 0.15, cy - s * 0.04);
      ctx.lineTo(cx - s * 0.07, cy - s * 0.04);
      ctx.moveTo(cx + s * 0.07, cy - s * 0.04);
      ctx.lineTo(cx + s * 0.15, cy - s * 0.04);
      ctx.stroke();
    }

    var noseW = compact ? 10 : 22;
    var noseH = compact ? 8 : 16;
    ctx.fillStyle = "#1a1408";
    ctx.strokeStyle = p > 0.3 ? "#fbbf24" : "#9a5d29";
    ctx.lineWidth = 1.6;
    ctx.fillRect(cx - noseW * 0.5, cy + s * 0.06, noseW, noseH);
    ctx.strokeRect(cx - noseW * 0.5, cy + s * 0.06, noseW, noseH);
    ctx.beginPath();
    ctx.arc(cx, cy + s * 0.06 + noseH * 0.5, compact ? 1.6 : 3, 0, Math.PI * 2);
    ctx.fillStyle = p > 0.25 ? "#f59e0b" : "#7a4c22";
    ctx.shadowColor = "#f59e0b";
    ctx.shadowBlur = 12 * power;
    ctx.fill();
    ctx.shadowBlur = 0;

    if (!compact) {
      ctx.strokeStyle = "rgba(245, 178, 92, 0.35)";
      ctx.strokeRect(cx - s * 0.34, cy + s * 0.34, s * 0.68, 10);
      ctx.fillStyle = "rgba(52, 211, 153, " + (0.4 + 0.5 * p) + ")";
      ctx.font = "600 9px 'IBM Plex Mono', ui-monospace, monospace";
      ctx.textAlign = "center";
      ctx.fillText(p > 0.5 ? "KOALA-PCB  ·  CURRENT LIVE" : "KOALA-PCB  ·  STANDBY", cx, cy + s * 0.34 + 7);
    }

    drawWord(
      ctx, w, L, p, "#fde68a", "#c48448",
      p > 0.55 ? "PCB KOALA · LEDS ONLINE" : "COPPER FUR · HOVER TO POWER",
      "rgba(52, 211, 153, " + (0.35 + 0.55 * p) + ")"
    );
  }

  function ensurePhos(st, w, h) {
    if (st.phos && st.phos.w === w && st.phos.h === h) return st.phos;
    var c = document.createElement("canvas");
    c.width = Math.max(1, w);
    c.height = Math.max(1, h);
    st.phos = { canvas: c, ctx: c.getContext("2d"), w: w, h: h };
    return st.phos;
  }

  function drawRooVector(ctx, cx, cy, scale, pose, color, width) {
    ctx.save();
    ctx.shadowColor = color;
    ctx.shadowBlur = 14;
    drawKangarooBody(ctx, cx, cy, scale, pose, color === "#7dffab" || color === "#54ff8f" ? "rgba(84, 255, 143, 0.28)" : "rgba(47, 209, 106, 0.22)", color, width);
    ctx.shadowBlur = 0;
    ctx.restore();
  }

  function drawPhosphorRoo(ctx, w, h, time, st, compact) {
    var p = st.progress;
    var L = layoutOf(w, h, compact);
    var pose = hopPose(time, p, compact);
    pose.x += st.mouseX * (compact ? 3 : 8) * p;
    pose.y += st.mouseY * (compact ? 2 : 5) * p;
    var buf = ensurePhos(st, w, h);

    ctx.fillStyle = "#030805";
    ctx.fillRect(0, 0, w, h);

    if (buf.ctx) {
      buf.ctx.globalCompositeOperation = "source-over";
      buf.ctx.fillStyle = "rgba(3, 8, 5, " + (0.10 + 0.16 * (1 - p)) + ")";
      buf.ctx.fillRect(0, 0, w, h);
      drawRooVector(buf.ctx, L.cx, L.cy, L.scale, pose, p > 0.45 ? "#54ff8f" : "#2fd16a", compact ? 1.4 : 2.2);
      ctx.drawImage(buf.canvas, 0, 0, w, h);
    }

    var glow = ctx.createRadialGradient(w * 0.5, h * 0.5, 16, w * 0.5, h * 0.5, w * 0.58);
    glow.addColorStop(0, "rgba(34, 255, 110, " + (0.08 + 0.12 * p) + ")");
    glow.addColorStop(1, "rgba(0, 0, 0, 0.55)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    if (!compact) {
      ctx.strokeStyle = "rgba(84, 255, 143, 0.12)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      var gx, gy;
      for (gx = 0; gx < w; gx += 28) { ctx.moveTo(gx, 0); ctx.lineTo(gx, h); }
      for (gy = 0; gy < h; gy += 18) { ctx.moveTo(0, gy); ctx.lineTo(w, gy); }
      ctx.stroke();
    }

    drawAusGhost(ctx, L.cx, L.cy, L.scale, "#54ff8f", 0.14);
    drawRooVector(ctx, L.cx, L.cy, L.scale, pose, p > 0.5 ? "#7dffab" : "#3ee07a", compact ? 1.5 : 2.4);

    if (!compact) {
      var waveY = L.wy + L.titleSize * 0.82;
      var waveW = L.titleSize * 3.5;
      ctx.beginPath();
      var i;
      for (i = 0; i <= 56; i++) {
        var f = i / 56;
        var x = L.wx - waveW * 0.5 + f * waveW;
        var hop = Math.abs(Math.sin((f + pose.cycle) * Math.PI * 2));
        var y = waveY - hop * (6 + 16 * p) + Math.sin(f * 18 + time * 7) * (2 + 4 * p);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = "rgba(110, 255, 165, " + (0.5 + 0.5 * p) + ")";
      ctx.lineWidth = 1.8;
      ctx.shadowColor = "#34ff7a";
      ctx.shadowBlur = 10 * p;
      ctx.stroke();
      ctx.shadowBlur = 0;
    }

    ctx.fillStyle = "rgba(0, 0, 0, 0.26)";
    for (var sy = 0; sy < h; sy += compact ? 2 : 3) ctx.fillRect(0, sy, w, 1);

    var vig = ctx.createRadialGradient(w * 0.5, h * 0.5, Math.min(w, h) * 0.3, w * 0.5, h * 0.5, Math.max(w, h) * 0.66);
    vig.addColorStop(0, "rgba(0,0,0,0)");
    vig.addColorStop(1, "rgba(0,0,0,0.66)");
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);

    drawWord(
      ctx, w, L, p, "#d8ffe8", "#2fd16a",
      p > 0.5 ? "CRT KANGAROO · HOP WAVEFORM" : "VECTOR ROO · HOVER TO SCOPE",
      "rgba(110, 255, 165, " + (0.4 + 0.5 * p) + ")"
    );
  }

  function drawOrbitKoala(ctx, w, h, time, st, compact) {
    var p = easeInOutQuart(st.progress);
    var L = layoutOf(w, h, compact);
    var cx = L.cx + st.mouseX * (compact ? 4 : 10) * p;
    var cy = L.cy + st.mouseY * (compact ? 3 : 8) * p;
    var s = L.scale;
    var hug = 1 - p * 0.08;

    ctx.fillStyle = "#03050c";
    ctx.fillRect(0, 0, w, h);

    var halo = ctx.createRadialGradient(cx, cy, 8, cx, cy, s * 0.7);
    halo.addColorStop(0, "rgba(56, 189, 248, " + (0.16 + 0.2 * p) + ")");
    halo.addColorStop(1, "rgba(3, 5, 12, 0)");
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, w, h);

    drawAusGhost(ctx, cx, cy, s, "#38bdf8", 0.12);

    var ringR = s * (0.40 + 0.04 * Math.sin(time * 1.4));
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(time * (0.4 + p * 1.6));
    ctx.beginPath();
    ctx.ellipse(0, 0, ringR, ringR * 0.42, -0.4, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(56, 189, 248, " + (0.35 + 0.5 * p) + ")";
    ctx.lineWidth = compact ? 1.3 : 2;
    ctx.stroke();
    ctx.restore();

    var n = compact ? 10 : 22;
    var i;
    for (i = 0; i < n; i++) {
      var a = time * (0.7 + p * 1.8) + (i / n) * Math.PI * 2;
      var rx = ringR * 1.08;
      var ry = ringR * 0.46;
      var px = cx + Math.cos(a) * rx * Math.cos(-0.4) - Math.sin(a) * ry * Math.sin(-0.4);
      var py = cy + Math.cos(a) * rx * Math.sin(-0.4) + Math.sin(a) * ry * Math.cos(-0.4);
      ctx.beginPath();
      ctx.arc(px, py, compact ? 1.4 : 2.3, 0, Math.PI * 2);
      ctx.fillStyle = i % 3 === 0 ? "#e8f7ff" : "#38bdf8";
      ctx.globalAlpha = 0.45 + 0.5 * p;
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    var chip = s * 0.22 * hug;
    ctx.fillStyle = "#081428";
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = compact ? 1.2 : 1.8;
    ctx.fillRect(cx - chip * 0.5, cy + s * 0.02, chip, chip);
    ctx.strokeRect(cx - chip * 0.5, cy + s * 0.02, chip, chip);
    ctx.fillStyle = "#7dd3fc";
    ctx.font = "700 " + (compact ? 7 : 11) + "px 'IBM Plex Mono', ui-monospace, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("SI", cx, cy + s * 0.02 + chip * 0.5);

    koalaEar(ctx, cx - s * 0.26 * hug, cy - s * 0.20, s * 0.18, "#0b1730", "#7dd3fc");
    koalaEar(ctx, cx + s * 0.26 * hug, cy - s * 0.20, s * 0.18, "#0b1730", "#7dd3fc");
    koalaEar(ctx, cx - s * 0.26 * hug, cy - s * 0.20, s * 0.09, "#122044", "#38bdf8");
    koalaEar(ctx, cx + s * 0.26 * hug, cy - s * 0.20, s * 0.09, "#122044", "#38bdf8");

    ctx.beginPath();
    ctx.arc(cx, cy - s * 0.02, s * 0.28 * hug, 0, Math.PI * 2);
    ctx.fillStyle = "#0a162c";
    ctx.fill();
    ctx.strokeStyle = "#e8f7ff";
    ctx.lineWidth = compact ? 1.3 : 2;
    ctx.shadowColor = "#38bdf8";
    ctx.shadowBlur = 12 * p;
    ctx.stroke();
    ctx.shadowBlur = 0;

    ctx.beginPath();
    ctx.arc(cx - s * 0.09, cy - s * 0.06, compact ? 1.8 : 3.2, 0, Math.PI * 2);
    ctx.arc(cx + s * 0.09, cy - s * 0.06, compact ? 1.8 : 3.2, 0, Math.PI * 2);
    ctx.fillStyle = "#e8f7ff";
    ctx.fill();

    ctx.beginPath();
    ctx.ellipse(cx, cy + s * 0.06, compact ? 5 : 10, compact ? 4 : 7.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#1e3a5f";
    ctx.fill();
    ctx.strokeStyle = "#7dd3fc";
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx - s * 0.20, cy + s * 0.16, s * 0.08, 0.2, Math.PI * 1.1);
    ctx.arc(cx + s * 0.20, cy + s * 0.16, s * 0.08, -0.1, Math.PI * 0.9);
    ctx.strokeStyle = "rgba(186, 230, 253, " + (0.55 + 0.4 * p) + ")";
    ctx.lineWidth = compact ? 2 : 3.2;
    ctx.stroke();

    drawWord(
      ctx, w, L, p, "#f0f9ff", "#8b9bb4",
      p > 0.5 ? "ORBIT KOALA · AGENTS IN RING" : "EDGE KOALA · HOVER TO ORBIT",
      p > 0.5 ? "#7dd3fc" : "rgba(148, 163, 184, 0.55)"
    );
  }

  function kangarooMesh() {
    var faces = [];
    var n = ROO_OUTLINE.length;
    var i;
    for (i = 0; i < n; i++) {
      var a = ROO_OUTLINE[i];
      var b = ROO_OUTLINE[(i + 1) % n];
      var col = i % 8;
      var row = Math.floor(i / 8);
      var x0 = -0.46 + col * 0.12;
      var y0 = -0.36 + row * 0.12;
      faces.push({
        flat: [
          [x0, y0, 0],
          [x0 + 0.11, y0, 0],
          [x0 + 0.055, y0 + 0.10, 0]
        ],
        fold: [
          [-0.04, 0.00, 0.12],
          [a[0] - 0.5, a[1] - 0.5, Math.sin(i * 0.7) * 0.07],
          [b[0] - 0.5, b[1] - 0.5, Math.cos(i * 0.9) * 0.07]
        ],
        hue: 178 + (i / n) * 90,
        joey: false
      });
    }
    faces.push({
      flat: [[-0.10, 0.40, 0], [0.02, 0.40, 0], [-0.04, 0.50, 0]],
      fold: [[0.04, 0.04, 0.16], [0.10, 0.06, 0.18], [0.07, 0.12, 0.20]],
      hue: 168,
      joey: true
    });
    faces.push({
      flat: [[0.04, 0.40, 0], [0.16, 0.40, 0], [0.10, 0.50, 0]],
      fold: [[0.06, 0.05, 0.17], [0.12, 0.08, 0.19], [0.08, 0.14, 0.21]],
      hue: 172,
      joey: true
    });
    return faces;
  }

  var ROO_FACETS = kangarooMesh();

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

  function drawTensorfoldRoo(ctx, w, h, time, st, compact) {
    var p = easeInOutQuart(st.progress);
    var L = layoutOf(w, h, compact);
    var cx = L.cx, cy = L.cy;
    var scale = compact ? Math.min(w, h) * 0.82 : Math.min(w * 0.40, h * 0.82);

    ctx.fillStyle = "#06060d";
    ctx.fillRect(0, 0, w, h);

    var aura = ctx.createRadialGradient(cx, cy, 10, cx, cy, scale * 0.85);
    aura.addColorStop(0, "rgba(139, 92, 246, " + (0.12 + 0.16 * p) + ")");
    aura.addColorStop(0.55, "rgba(20, 184, 166, " + (0.08 + 0.12 * p) + ")");
    aura.addColorStop(1, "rgba(6, 6, 13, 0)");
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, w, h);

    drawAusGhost(ctx, cx, cy, scale, "#5eead4", 0.1);

    var sheetAlpha = clamp(1 - p * 1.15, 0, 1);
    if (sheetAlpha > 0.02) {
      ctx.save();
      ctx.globalAlpha = sheetAlpha;
      var idx;
      for (idx = 0; idx < ROO_FACETS.length; idx++) {
        var f = ROO_FACETS[idx];
        var lift = Math.sin(time * 1.4 + idx) * 0.01;
        ctx.beginPath();
        ctx.moveTo(cx + f.flat[0][0] * scale, cy + (f.flat[0][1] + lift) * scale);
        ctx.lineTo(cx + f.flat[1][0] * scale, cy + (f.flat[1][1] + lift) * scale);
        ctx.lineTo(cx + f.flat[2][0] * scale, cy + (f.flat[2][1] + lift) * scale);
        ctx.closePath();
        ctx.fillStyle = "hsla(" + f.hue + ", 74%, 32%, 0.72)";
        ctx.fill();
        ctx.strokeStyle = "hsla(" + (f.hue + 16) + ", 95%, 70%, 0.8)";
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      ctx.restore();
    }

    var rooAlpha = clamp((p - 0.18) / 0.55, 0, 1);
    if (rooAlpha > 0.02) {
      ctx.save();
      ctx.globalAlpha = rooAlpha;
      ctx.translate(cx, cy);
      ctx.rotate(st.mouseX * 0.18 * p + Math.sin(time * 0.6) * 0.04);
      ctx.transform(1, st.mouseY * 0.08 * p, st.mouseX * 0.12 * p, 1, 0, 0);
      ctx.translate(-cx, -cy);
      drawKangarooBody(ctx, cx, cy, scale, { x: 0, y: 0 }, "rgba(18, 28, 42, 0.92)", "#5eead4", compact ? 1.3 : 2);

      ctx.save();
      traceRooOutline(ctx, cx, cy, scale);
      ctx.clip();
      var step = compact ? 10 : 16;
      var gx, gy, n = 0;
      for (gy = cy - scale * 0.55; gy < cy + scale * 0.55; gy += step) {
        for (gx = cx - scale * 0.55; gx < cx + scale * 0.55; gx += step) {
          ctx.beginPath();
          if ((n + Math.floor(gy)) % 2 === 0) {
            ctx.moveTo(gx, gy);
            ctx.lineTo(gx + step, gy);
            ctx.lineTo(gx + step * 0.5, gy + step);
          } else {
            ctx.moveTo(gx + step * 0.5, gy);
            ctx.lineTo(gx + step, gy + step);
            ctx.lineTo(gx, gy + step);
          }
          ctx.closePath();
          ctx.fillStyle = "hsla(" + (185 + (n % 7) * 12) + ", 80%, " + (28 + (n % 5) * 6) + "%, 0.55)";
          ctx.fill();
          ctx.strokeStyle = "rgba(196, 181, 253, 0.55)";
          ctx.lineWidth = 0.8;
          ctx.stroke();
          n++;
        }
      }
      ctx.restore();

      var joeyP = clamp((p - 0.45) / 0.4, 0, 1);
      if (joeyP > 0.02) {
        ctx.save();
        ctx.globalAlpha = rooAlpha * joeyP;
        ctx.beginPath();
        ctx.moveTo(cx + scale * 0.04, cy + scale * 0.04);
        ctx.lineTo(cx + scale * 0.12, cy + scale * 0.06);
        ctx.lineTo(cx + scale * 0.08, cy + scale * 0.14);
        ctx.closePath();
        ctx.fillStyle = "#14b8a6";
        ctx.fill();
        ctx.strokeStyle = "#c4b5fd";
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx + scale * 0.09, cy + scale * 0.07, Math.max(1.2, scale * 0.012), 0, Math.PI * 2);
        ctx.fillStyle = "#f8fafc";
        ctx.fill();
        if (!compact) {
          ctx.fillStyle = "rgba(248, 250, 252, 0.9)";
          ctx.font = "600 10px 'IBM Plex Mono', ui-monospace, monospace";
          ctx.textAlign = "center";
          ctx.fillText("joey", cx + scale * 0.08, cy + scale * 0.20);
        }
        ctx.restore();
      }
      ctx.restore();
    }

    drawWord(
      ctx, w, L, p, "#f8fafc", "#94a3b8",
      p > 0.5 ? "ORIGAMI KANGAROO · JOEY IN POUCH" : "FLAT SHEET · HOVER TO FOLD",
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
      phosphor: 0.16,
      orbit: 0.12,
      copper: 0.14,
      obsidian: 0.22,
      tensorfold: 0.10
    }
  };
})(window);
