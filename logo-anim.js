/* AU/SIE animated theme logos — canvas 2D, hover/focus/tap, reduced-motion static. */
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
  var ADELAIDE = [0.63, 0.66];

  function pointInPoly(px, py, poly) {
    var inside = false;
    var i, j;
    for (i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      var xi = poly[i][0], yi = poly[i][1], xj = poly[j][0], yj = poly[j][1];
      if ((yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi + 1e-9) + xi) inside = !inside;
    }
    return inside;
  }

  function pointInAustralia(px, py) {
    return pointInPoly(px, py, AU_MAINLAND) || pointInPoly(px, py, AU_TASMANIA);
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
      return {
        compact: true,
        cx: w * 0.5,
        cy: h * 0.52,
        scale: Math.min(w, h) * 0.9,
        wx: 0,
        wy: 0,
        titleSize: 0
      };
    }
    return {
      compact: false,
      cx: w * 0.34,
      cy: h * 0.5,
      scale: Math.min(w * 0.44, h * 0.78),
      wx: w * 0.71,
      wy: h * 0.48,
      titleSize: Math.max(22, Math.min(48, w * 0.082))
    };
  }

  var OLD_GLYPHS = ["0", "1", "░", "▒", "×", "·", ":", "8", "F", "x", "-", "+"];
  var NEW_GLYPHS = ["█", "▓", "◈", "λ", "╬", "A", "U", "/", "S", "I", "E", "▲"];

  function buildAsciiParticles(step) {
    var rand = seededRand(4207);
    var list = [];
    var y, x;
    for (y = 0.06; y <= 0.92; y += step) {
      for (x = 0.06; x <= 0.95; x += step) {
        var inMain = pointInPoly(x, y, AU_MAINLAND);
        var inTas = pointInPoly(x, y, AU_TASMANIA);
        if (!inMain && !inTas) continue;
        var isEdge =
          !pointInAustralia(x + step, y) ||
          !pointInAustralia(x - step, y) ||
          !pointInAustralia(x, y + step) ||
          !pointInAustralia(x, y - step);
        var angle = rand() * Math.PI * 2;
        var radius = 0.45 + rand() * 0.85;
        list.push({
          sx: Math.cos(angle) * radius,
          sy: Math.sin(angle) * radius * 0.72,
          tx: x,
          ty: y,
          distFromAdl: Math.hypot(x - ADELAIDE[0], y - ADELAIDE[1]),
          oldGlyph: OLD_GLYPHS[Math.floor(rand() * OLD_GLYPHS.length)],
          newGlyph: NEW_GLYPHS[Math.floor(rand() * NEW_GLYPHS.length)],
          phase: rand() * Math.PI * 2,
          size: isEdge ? 12.5 : 10.5,
          isTas: inTas,
          isEdge: isEdge
        });
      }
    }
    return list;
  }

  var ASCII_HERO = buildAsciiParticles(0.034);
  var ASCII_COMPACT = buildAsciiParticles(0.055);

  function drawObsidian(ctx, w, h, time, st, compact) {
    var p = easeInOutQuart(st.progress);
    var L = layoutOf(w, h, compact);
    var cx = L.cx, cy = L.cy, scale = L.scale;
    var particles = compact ? ASCII_COMPACT : ASCII_HERO;
    var glyphScale = compact ? Math.max(0.42, scale / 150) : Math.max(0.72, scale / 210);

    ctx.fillStyle = "#05070a";
    ctx.fillRect(0, 0, w, h);

    if (p > 0.01) {
      var grad = ctx.createRadialGradient(
        cx + (ADELAIDE[0] - 0.5) * scale,
        cy + (ADELAIDE[1] - 0.5) * scale,
        4, cx, cy, scale * 0.9
      );
      grad.addColorStop(0, "rgba(16, 235, 168, " + (0.2 * p) + ")");
      grad.addColorStop(0.5, "rgba(14, 165, 233, " + (0.08 * p) + ")");
      grad.addColorStop(1, "rgba(5, 7, 10, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    }

    if (st.pulse > 0.01) {
      ctx.beginPath();
      ctx.arc(
        cx + (ADELAIDE[0] - 0.5) * scale,
        cy + (ADELAIDE[1] - 0.5) * scale,
        (1 - st.pulse) * scale * 1.15, 0, Math.PI * 2
      );
      ctx.strokeStyle = "rgba(52, 255, 195, " + (st.pulse * 0.55) + ")";
      ctx.lineWidth = compact ? 1.2 : 2;
      ctx.stroke();
    }

    if (!compact) {
      ctx.strokeStyle = "rgba(255,255,255,0.03)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      var gx, gy;
      for (gx = 0; gx < w; gx += 28) { ctx.moveTo(gx, 0); ctx.lineTo(gx, h); }
      for (gy = 0; gy < h; gy += 28) { ctx.moveTo(0, gy); ctx.lineTo(w, gy); }
      ctx.stroke();
    }

    if (p < 0.55) {
      ctx.globalAlpha = 0.18 + 0.22 * (1 - p);
      tracePoly(ctx, AU_MAINLAND, cx, cy, scale);
      ctx.strokeStyle = "#34ffc3";
      ctx.lineWidth = compact ? 1 : 1.4;
      ctx.stroke();
      tracePoly(ctx, AU_TASMANIA, cx, cy, scale);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    var mxPx = (st.mouseX * 0.5 + 0.5) * w;
    var myPx = (st.mouseY * 0.5 + 0.5) * h;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    for (var i = 0; i < particles.length; i++) {
      var pt = particles[i];
      var delay = clamp(pt.distFromAdl * 0.55, 0, 0.45);
      var localP = clamp((p - delay * 0.65) / (1 - delay * 0.65), 0, 1);
      var eased = easeOutCubic(localP);
      var driftX = Math.sin(time * 0.7 + pt.phase) * (compact ? 6 : 14) * (1 - eased);
      var driftY = Math.cos(time * 0.6 + pt.phase * 1.3) * (compact ? 4 : 10) * (1 - eased);
      var startX = cx + pt.sx * scale * 0.72 + driftX;
      var startY = cy + pt.sy * scale * 0.72 + driftY;
      var endX = cx + (pt.tx - 0.5) * scale;
      var endY = cy + (pt.ty - 0.5) * scale;
      var x = lerp(startX, endX, eased);
      var y = lerp(startY, endY, eased);

      if (eased > 0.3 && st.hovered) {
        var dx = x - mxPx, dy = y - myPx, d = Math.hypot(dx, dy);
        var reach = compact ? 36 : 76;
        if (d < reach && d > 0.1) {
          var force = (1 - d / reach) * (compact ? 7 : 14) * eased;
          x += (dx / d) * force;
          y += (dy / d) * force;
        }
      }

      var scanPhase = ((time * 1.4 - pt.tx * 2.2) % 3 + 3) % 3;
      var scanGlow = eased > 0.7 && scanPhase < 0.35 ? 1 - scanPhase / 0.35 : 0;
      var glyph = pt.oldGlyph;
      if (localP > 0.25 && localP < 0.75) glyph = NEW_GLYPHS[Math.floor(time * 18 + pt.phase * 5) % NEW_GLYPHS.length];
      else if (localP >= 0.75) glyph = pt.newGlyph;

      var alpha = lerp(0.28, pt.isEdge ? 0.98 : 0.78, eased) + scanGlow * 0.25;
      if (localP < 0.45) ctx.fillStyle = "rgba(128, 146, 168, " + alpha + ")";
      else if (pt.isTas) ctx.fillStyle = "rgba(56, 232, 255, " + Math.min(1, alpha + 0.1) + ")";
      else if (pt.isEdge || scanGlow > 0.2) ctx.fillStyle = "rgba(52, 255, 195, " + Math.min(1, alpha) + ")";
      else ctx.fillStyle = "rgba(22, 210, 155, " + (alpha * 0.88) + ")";

      ctx.font = (pt.isEdge ? 700 : 500) + " " + (pt.size * glyphScale).toFixed(1) + "px 'IBM Plex Mono', ui-monospace, monospace";
      ctx.fillText(glyph, x, y);
    }

    var adlX = cx + (ADELAIDE[0] - 0.5) * scale;
    var adlY = cy + (ADELAIDE[1] - 0.5) * scale;
    ctx.beginPath();
    ctx.arc(adlX, adlY, (compact ? 1.6 : 3) + Math.sin(time * 4) * (compact ? 0.5 : 1.2), 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255, 255, 255, " + (0.25 + 0.75 * p) + ")";
    ctx.fill();

    if (compact) return;

    var wx = L.wx, wy = L.wy, titleSize = L.titleSize;
    var targetWord = "AU/SIE";
    ctx.font = "700 " + titleSize + "px 'IBM Plex Mono', ui-monospace, monospace";
    var displayWord = "";
    for (i = 0; i < targetWord.length; i++) {
      var threshold = i / targetWord.length;
      if (!st.hovered || p >= 0.92 || p > threshold * 0.82 + 0.12) displayWord += targetWord[i];
      else displayWord += NEW_GLYPHS[Math.floor(time * 22 + i * 3) % NEW_GLYPHS.length];
    }
    if (p > 0.2) {
      ctx.shadowColor = "rgba(32, 255, 190, 0.55)";
      ctx.shadowBlur = 18 * p;
    }
    ctx.fillStyle = p > 0.5 ? "#e9fff8" : "rgba(210, 230, 236, 0.88)";
    ctx.fillText(displayWord, wx, wy);
    ctx.shadowBlur = 0;
    var barW = titleSize * 3.1 * (0.25 + 0.75 * p);
    ctx.fillStyle = "rgba(52, 255, 195, " + (0.25 + 0.75 * p) + ")";
    ctx.fillRect(wx - barW * 0.5, wy + titleSize * 0.52, barW, 2);
    if (w >= 500) {
      ctx.font = "500 11px 'IBM Plex Mono', ui-monospace, monospace";
      ctx.fillStyle = "rgba(130, 230, 200, " + (0.35 + 0.55 * p) + ")";
      ctx.fillText(p > 0.6 ? "LOCAL SI // FOSS REVIVAL" : "AUSTRALIA + TASMANIA", wx, wy + titleSize * 0.88);
    }
  }

  function buildTrace(pts, color, speed, offset) {
    var length = 0;
    for (var i = 1; i < pts.length; i++) length += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    return { points: pts, length: length, color: color, speed: speed, offset: offset };
  }

  var PCB_TRACES = [
    buildTrace([[0.63, 0.66], [0.52, 0.55], [0.22, 0.55], [0.14, 0.58]], "#f59e0b", 0.42, 0.0),
    buildTrace([[0.63, 0.66], [0.50, 0.53], [0.50, 0.36], [0.34, 0.24], [0.16, 0.31]], "#fb923c", 0.36, 0.25),
    buildTrace([[0.63, 0.66], [0.63, 0.46], [0.48, 0.31], [0.48, 0.14]], "#38bdf8", 0.48, 0.5),
    buildTrace([[0.63, 0.66], [0.68, 0.56], [0.68, 0.28], [0.70, 0.13]], "#34d399", 0.44, 0.15),
    buildTrace([[0.63, 0.66], [0.74, 0.55], [0.86, 0.55], [0.89, 0.47]], "#f59e0b", 0.52, 0.7),
    buildTrace([[0.63, 0.66], [0.76, 0.66], [0.84, 0.58]], "#fbbf24", 0.56, 0.4),
    buildTrace([[0.63, 0.66], [0.73, 0.69], [0.76, 0.73], [0.76, 0.81], [0.78, 0.85]], "#22d3ee", 0.5, 0.85),
    buildTrace([[0.22, 0.55], [0.35, 0.42], [0.68, 0.42], [0.81, 0.42]], "#34d399", 0.38, 0.6)
  ];

  function sampleTrace(trace, frac) {
    var target = clamp(frac, 0, 1) * trace.length;
    var acc = 0;
    for (var i = 1; i < trace.points.length; i++) {
      var p0 = trace.points[i - 1], p1 = trace.points[i];
      var seg = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
      if (acc + seg >= target || i === trace.points.length - 1) {
        var local = seg > 0 ? clamp((target - acc) / seg, 0, 1) : 0;
        return { x: lerp(p0[0], p1[0], local), y: lerp(p0[1], p1[1], local) };
      }
      acc += seg;
    }
    var last = trace.points[trace.points.length - 1];
    return { x: last[0], y: last[1] };
  }

  function drawCopper(ctx, w, h, time, st, compact) {
    var p = easeOutCubic(st.progress);
    var L = layoutOf(w, h, compact);
    var cx = L.cx, cy = L.cy, scale = L.scale;

    ctx.fillStyle = "#070c09";
    ctx.fillRect(0, 0, w, h);

    if (!compact) {
      ctx.strokeStyle = "rgba(180, 110, 50, 0.045)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (var hx = -h; hx < w + h; hx += 22) {
        ctx.moveTo(hx, 0);
        ctx.lineTo(hx + h, h);
      }
      ctx.stroke();
    }

    var polys = [AU_MAINLAND, AU_TASMANIA];
    for (var pi = 0; pi < polys.length; pi++) {
      tracePoly(ctx, polys[pi], cx, cy, scale);
      ctx.fillStyle = "rgba(24, 38, 30, " + (0.45 + 0.35 * p) + ")";
      ctx.fill();
      ctx.strokeStyle = "rgba(217, 134, 62, " + (0.28 + 0.68 * p) + ")";
      ctx.lineWidth = (compact ? 1.1 : 1.6) + p * 0.9;
      ctx.stroke();
    }

    for (var i = 0; i < PCB_TRACES.length; i++) {
      var tr = PCB_TRACES[i];
      var traceP = clamp((p - i * 0.04) / 0.68, 0, 1);
      ctx.beginPath();
      for (var k = 0; k < tr.points.length; k++) {
        var px = cx + (tr.points[k][0] - 0.5) * scale;
        var py = cy + (tr.points[k][1] - 0.5) * scale;
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = "rgba(180, 115, 62, 0.16)";
      ctx.lineWidth = compact ? 1.2 : 2;
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      ctx.stroke();

      if (traceP > 0.01) {
        var targetLen = tr.length * traceP;
        var acc = 0;
        ctx.beginPath();
        ctx.moveTo(cx + (tr.points[0][0] - 0.5) * scale, cy + (tr.points[0][1] - 0.5) * scale);
        for (k = 1; k < tr.points.length; k++) {
          var a = tr.points[k - 1], b = tr.points[k];
          var seg = Math.hypot(b[0] - a[0], b[1] - a[1]);
          if (acc + seg <= targetLen) {
            ctx.lineTo(cx + (b[0] - 0.5) * scale, cy + (b[1] - 0.5) * scale);
            acc += seg;
          } else {
            var f = seg > 0 ? clamp((targetLen - acc) / seg, 0, 1) : 0;
            ctx.lineTo(cx + (lerp(a[0], b[0], f) - 0.5) * scale, cy + (lerp(a[1], b[1], f) - 0.5) * scale);
            break;
          }
        }
        ctx.strokeStyle = "#d98236";
        ctx.lineWidth = compact ? 1.5 : 2.6;
        ctx.shadowColor = "rgba(245, 158, 11, 0.45)";
        ctx.shadowBlur = 8 * p;
        ctx.stroke();
        ctx.shadowBlur = 0;

        for (k = 1; k < tr.points.length; k++) {
          var vx = cx + (tr.points[k][0] - 0.5) * scale;
          var vy = cy + (tr.points[k][1] - 0.5) * scale;
          ctx.beginPath();
          ctx.arc(vx, vy, k === tr.points.length - 1 ? (compact ? 2.2 : 4.2) : (compact ? 1.5 : 2.6), 0, Math.PI * 2);
          ctx.fillStyle = "#070c09";
          ctx.fill();
          ctx.strokeStyle = traceP > 0.85 ? "#fbbf24" : "rgba(217, 130, 54, 0.5)";
          ctx.lineWidth = compact ? 1 : 1.6;
          ctx.stroke();
        }
      }

      if (traceP > 0.7) {
        var cycle = (time * tr.speed + tr.offset) % 1;
        var head = sampleTrace(tr, cycle);
        var tail = sampleTrace(tr, Math.max(0, cycle - 0.14));
        var hx2 = cx + (head.x - 0.5) * scale;
        var hy2 = cy + (head.y - 0.5) * scale;
        var tx2 = cx + (tail.x - 0.5) * scale;
        var ty2 = cy + (tail.y - 0.5) * scale;
        var g = ctx.createLinearGradient(tx2, ty2, hx2, hy2);
        g.addColorStop(0, "rgba(255,255,255,0)");
        g.addColorStop(1, tr.color);
        ctx.beginPath();
        ctx.moveTo(tx2, ty2);
        ctx.lineTo(hx2, hy2);
        ctx.strokeStyle = g;
        ctx.lineWidth = compact ? 2 : 3.5;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(hx2, hy2, compact ? 2 : 3.6, 0, Math.PI * 2);
        ctx.fillStyle = "#ffffff";
        ctx.shadowColor = tr.color;
        ctx.shadowBlur = compact ? 8 : 14;
        ctx.fill();
        ctx.shadowBlur = 0;
      }
    }

    var adlX = cx + (ADELAIDE[0] - 0.5) * scale;
    var adlY = cy + (ADELAIDE[1] - 0.5) * scale;
    var hubSize = (compact ? 6 : 10) + p * (compact ? 2 : 3);
    ctx.fillStyle = "#111b15";
    ctx.strokeStyle = p > 0.3 ? "#fbbf24" : "#9a5d29";
    ctx.lineWidth = 1.8;
    ctx.fillRect(adlX - hubSize * 0.5, adlY - hubSize * 0.5, hubSize, hubSize);
    ctx.strokeRect(adlX - hubSize * 0.5, adlY - hubSize * 0.5, hubSize, hubSize);
    ctx.beginPath();
    ctx.arc(adlX, adlY, compact ? 1.5 : 2.5, 0, Math.PI * 2);
    ctx.fillStyle = p > 0.2 ? "#34d399" : "#7a4c22";
    ctx.fill();

    if (compact) return;

    var wx = L.wx, wy = L.wy, titleSize = Math.max(22, Math.min(46, w * 0.08));
    var boxW = titleSize * 4.0, boxH = titleSize * 2.1;
    ctx.strokeStyle = "rgba(245, 178, 92, " + (0.22 + 0.55 * p) + ")";
    ctx.lineWidth = 1.2;
    ctx.strokeRect(wx - boxW * 0.5, wy - boxH * 0.46, boxW, boxH);
    var dx, dy;
    for (dx = -1; dx <= 1; dx += 2) {
      for (dy = -1; dy <= 1; dy += 2) {
        ctx.beginPath();
        ctx.arc(wx + dx * (boxW * 0.5 - 8), wy - boxH * 0.46 + (dy === -1 ? 8 : boxH - 8), 3, 0, Math.PI * 2);
        ctx.fillStyle = p > 0.4 ? "#fbbf24" : "#7c4a21";
        ctx.fill();
      }
    }
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "700 " + titleSize + "px 'IBM Plex Mono', ui-monospace, monospace";
    if (p > 0.25) {
      ctx.shadowColor = "rgba(245, 158, 11, 0.55)";
      ctx.shadowBlur = 16 * p;
    }
    ctx.fillStyle = p > 0.35 ? "#fde68a" : "#c48448";
    ctx.fillText("AU/SIE", wx, wy - 2);
    ctx.shadowBlur = 0;
    if (w >= 500) {
      ctx.font = "600 10.5px 'IBM Plex Mono', ui-monospace, monospace";
      ctx.fillStyle = "rgba(52, 211, 153, " + (0.32 + 0.65 * p) + ")";
      ctx.fillText(st.hovered || p > 0.82 ? "REV 2.6 · 8 AGENTS ONLINE" : "REV 2.6 · ADL-SA PCB", wx, wy + titleSize * 0.68);
    }
  }

  function drawPhosphor(ctx, w, h, time, st, compact) {
    var p = st.progress;
    var degauss = st.pulse;
    var wobbleX = degauss * Math.sin(time * 46) * (compact ? 8 : 24);
    var wobbleY = degauss * Math.cos(time * 39) * (compact ? 4 : 10);
    var chromaSplit = degauss * (compact ? 5 : 14) + (1 - p) * 1.4;
    var tiltX = st.mouseX * (compact ? 3 : 8) * p;
    var tiltY = st.mouseY * (compact ? 2 : 6) * p;
    var L = layoutOf(w, h, compact);

    ctx.fillStyle = "#030805";
    ctx.fillRect(0, 0, w, h);
    var glow = ctx.createRadialGradient(w * 0.5, h * 0.5, 20, w * 0.5, h * 0.5, w * 0.58);
    glow.addColorStop(0, "rgba(34, 255, 110, " + (0.09 + 0.14 * p + degauss * 0.16) + ")");
    glow.addColorStop(0.65, "rgba(10, 60, 28, " + (0.08 + 0.08 * p) + ")");
    glow.addColorStop(1, "rgba(0, 0, 0, 0.72)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    var cx = L.cx + tiltX;
    var cy = (compact ? L.cy : h * 0.49) + tiltY;
    var scale = compact ? L.scale : Math.min(w * 0.43, h * 0.76);
    var wx = L.wx + tiltX * 0.6;
    var wy = (compact ? 0 : h * 0.44) + tiltY * 0.6;
    var titleSize = L.titleSize;

    function drawChannel(color, ox, oy, alpha, blur) {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = blur;
      ctx.translate(cx + ox, cy + oy);
      ctx.transform(1, degauss * Math.sin(time * 32) * 0.12, degauss * Math.cos(time * 28) * 0.18, 1, 0, 0);
      var polys = [AU_MAINLAND, AU_TASMANIA];
      for (var i = 0; i < polys.length; i++) {
        tracePoly(ctx, polys[i], 0, 0, scale);
        ctx.lineWidth = compact ? 1.4 : 2.1;
        ctx.stroke();
      }
      ctx.save();
      tracePoly(ctx, AU_MAINLAND, 0, 0, scale);
      ctx.clip();
      ctx.lineWidth = 0.9;
      ctx.globalAlpha = alpha * (0.22 + 0.3 * p);
      var step = compact ? 7 : 12;
      for (var gy = -scale * 0.5; gy <= scale * 0.5; gy += step) {
        ctx.beginPath();
        ctx.moveTo(-scale * 0.5, gy);
        ctx.lineTo(scale * 0.5, gy);
        ctx.stroke();
      }
      ctx.restore();
      ctx.restore();

      if (compact) return;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = blur;
      ctx.font = "700 " + titleSize + "px 'IBM Plex Mono', ui-monospace, monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("AU/SIE", wx + ox, wy + oy);
      ctx.restore();
    }

    if (chromaSplit > 0.8) {
      drawChannel("#ff3355", wobbleX - chromaSplit, wobbleY - chromaSplit * 0.25, 0.55, 6);
      drawChannel("#33aaff", wobbleX + chromaSplit, wobbleY + chromaSplit * 0.25, 0.55, 6);
    }
    drawChannel(p > 0.5 ? "#54ff8f" : "#2fd16a", wobbleX * 0.35, wobbleY * 0.35, 0.95, 10 + p * 14);

    if (!compact) {
      var waveW = titleSize * 3.4;
      var waveY = wy + titleSize * 0.78;
      ctx.beginPath();
      for (var i = 0; i <= 48; i++) {
        var f = i / 48;
        var x = wx - waveW * 0.5 + f * waveW;
        var env = Math.sin(f * Math.PI);
        var amp = (3 + 12 * p + degauss * 16) * env;
        var y = waveY + Math.sin(f * 16 + time * (4 + p * 8)) * amp * 0.7 + Math.cos(f * 31 - time * 11) * amp * 0.3;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = "rgba(110, 255, 165, " + (0.45 + 0.55 * p) + ")";
      ctx.lineWidth = 1.8;
      ctx.shadowColor = "#34ff7a";
      ctx.shadowBlur = 10 * p;
      ctx.stroke();
      ctx.shadowBlur = 0;
    }

    if (p > 0.35) {
      var sweepAngle = time * 2.2;
      var adlX = cx + (ADELAIDE[0] - 0.5) * scale;
      var adlY = cy + (ADELAIDE[1] - 0.5) * scale;
      ctx.save();
      tracePoly(ctx, AU_MAINLAND, cx, cy, scale);
      ctx.clip();
      ctx.beginPath();
      ctx.moveTo(adlX, adlY);
      ctx.arc(adlX, adlY, scale * 0.95, sweepAngle - 0.45, sweepAngle);
      ctx.closePath();
      ctx.fillStyle = "rgba(84, 255, 143, " + (0.18 * p) + ")";
      ctx.fill();
      ctx.restore();
    }

    if (degauss > 0.15) {
      for (var g = 0; g < 4; g++) {
        var gy2 = ((Math.sin(time * 31 + g * 7.3) * 0.5 + 0.5) * h);
        ctx.fillStyle = "rgba(120, 255, 180, " + (degauss * 0.22) + ")";
        ctx.fillRect(0, gy2, w, 2 + g);
      }
    }

    ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
    for (var sy = 0; sy < h; sy += compact ? 2 : 3) ctx.fillRect(0, sy, w, 1);

    var vig = ctx.createRadialGradient(w * 0.5, h * 0.5, Math.min(w, h) * 0.32, w * 0.5, h * 0.5, Math.max(w, h) * 0.65);
    vig.addColorStop(0, "rgba(0,0,0,0)");
    vig.addColorStop(1, "rgba(0,0,0,0.68)");
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);
  }

  var DEVICE_SHARDS = [
    { ax: -34, ay: -58, vx: -95, vy: -70, w: 68, h: 12, rot: -0.45 },
    { ax: -34, ay: 46, vx: -85, vy: 72, w: 68, h: 16, rot: 0.38 },
    { ax: -38, ay: -46, vx: -115, vy: -8, w: 8, h: 92, rot: -0.6 },
    { ax: 30, ay: -46, vx: 112, vy: 12, w: 8, h: 92, rot: 0.55 },
    { ax: -26, ay: -38, vx: -58, vy: -84, w: 52, h: 34, rot: -0.3 },
    { ax: -26, ay: 2, vx: 66, vy: 78, w: 52, h: 38, rot: 0.42 }
  ];

  function drawOrbit(ctx, w, h, time, st, compact) {
    var p = easeInOutQuart(st.progress);
    var tiltX = st.mouseX * (compact ? 6 : 14) * p;
    var tiltY = st.mouseY * (compact ? 4 : 10) * p;
    var L = layoutOf(w, h, compact);
    var cx = compact ? L.cx : w * 0.36;
    var cy = L.cy;
    var shardScale = compact ? Math.min(w, h) / 150 : 1;

    ctx.fillStyle = "#03050c";
    ctx.fillRect(0, 0, w, h);

    if (p > 0.05) {
      var halo = ctx.createRadialGradient(cx + tiltX * 0.5, cy + tiltY * 0.5, 10, cx, cy, compact ? 48 : 145);
      halo.addColorStop(0, "rgba(56, 189, 248, " + (0.28 * p) + ")");
      halo.addColorStop(0.5, "rgba(37, 99, 235, " + (0.12 * p) + ")");
      halo.addColorStop(1, "rgba(3, 5, 12, 0)");
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, w, h);
    }

    var phoneAlpha = clamp(1 - p * 1.35, 0, 1);
    if (phoneAlpha > 0.01) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(shardScale, shardScale);
      for (var i = 0; i < DEVICE_SHARDS.length; i++) {
        var s = DEVICE_SHARDS[i];
        var fly = easeOutCubic(clamp(p * 1.4, 0, 1));
        ctx.save();
        ctx.translate(s.ax + s.w * 0.5 + s.vx * fly, s.ay + s.h * 0.5 + s.vy * fly);
        ctx.rotate(s.rot * fly);
        ctx.fillStyle = "rgba(18, 28, 52, " + (phoneAlpha * 0.9) + ")";
        ctx.strokeStyle = "rgba(125, 180, 220, " + (phoneAlpha * 0.85) + ")";
        ctx.lineWidth = 1.4;
        ctx.fillRect(-s.w * 0.5, -s.h * 0.5, s.w, s.h);
        ctx.strokeRect(-s.w * 0.5, -s.h * 0.5, s.w, s.h);
        ctx.restore();
      }
      ctx.beginPath();
      ctx.arc(0, 54 + 72 * easeOutCubic(clamp(p * 1.4, 0, 1)), 5, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(186, 214, 240, " + (phoneAlpha * 0.8) + ")";
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-22, -32);
      ctx.lineTo(4, -6);
      ctx.lineTo(18, 22);
      ctx.strokeStyle = "rgba(125, 211, 252, " + (phoneAlpha * 0.4) + ")";
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();
    }

    var chipP = easeOutCubic(clamp((p - 0.15) / 0.85, 0, 1));
    if (chipP > 0.01) {
      var chipSize = lerp(compact ? 22 : 52, compact ? Math.min(w, h) * 0.62 : Math.min(w * 0.34, h * 0.58), chipP);
      var half = chipSize * 0.5;
      var pinCount = compact ? 5 : 7;
      var pinLen = (compact ? 7 : 14) * chipP;
      ctx.lineWidth = compact ? 1.3 : 2;
      for (i = 0; i < pinCount; i++) {
        var offset = lerp(-half + (compact ? 8 : 16), half - (compact ? 8 : 16), i / (pinCount - 1));
        var pulse = 0.5 + 0.5 * Math.sin(time * 5 + i);
        ctx.strokeStyle = "rgba(125, 211, 252, " + ((0.45 + 0.5 * pulse) * chipP) + ")";
        ctx.beginPath();
        ctx.moveTo(cx + offset + tiltX * 0.3, cy - half + tiltY * 0.3);
        ctx.lineTo(cx + offset + tiltX * 0.3, cy - half - pinLen + tiltY * 0.3);
        ctx.moveTo(cx + offset + tiltX * 0.3, cy + half + tiltY * 0.3);
        ctx.lineTo(cx + offset + tiltX * 0.3, cy + half + pinLen + tiltY * 0.3);
        ctx.moveTo(cx - half + tiltX * 0.3, cy + offset + tiltY * 0.3);
        ctx.lineTo(cx - half - pinLen + tiltX * 0.3, cy + offset + tiltY * 0.3);
        ctx.moveTo(cx + half + tiltX * 0.3, cy + offset + tiltY * 0.3);
        ctx.lineTo(cx + half + pinLen + tiltX * 0.3, cy + offset + tiltY * 0.3);
        ctx.stroke();
      }

      ctx.fillStyle = "rgba(8, 16, 36, " + (0.95 * chipP) + ")";
      ctx.strokeStyle = "rgba(56, 189, 248, " + (0.85 * chipP) + ")";
      ctx.lineWidth = compact ? 1.3 : 2;
      ctx.fillRect(cx - half + tiltX * 0.35, cy - half + tiltY * 0.35, chipSize, chipSize);
      ctx.strokeRect(cx - half + tiltX * 0.35, cy - half + tiltY * 0.35, chipSize, chipSize);

      var inner = chipSize * 0.78;
      var iHalf = inner * 0.5;
      ctx.fillStyle = "rgba(10, 24, 48, " + (0.9 * chipP) + ")";
      ctx.strokeStyle = "rgba(186, 230, 253, " + (0.75 * chipP) + ")";
      ctx.lineWidth = 1.4;
      ctx.fillRect(cx - iHalf + tiltX * 0.75, cy - iHalf + tiltY * 0.75, inner, inner);
      ctx.strokeRect(cx - iHalf + tiltX * 0.75, cy - iHalf + tiltY * 0.75, inner, inner);

      var mapScale = inner * 0.82;
      var polys = [AU_MAINLAND, AU_TASMANIA];
      for (i = 0; i < polys.length; i++) {
        tracePoly(ctx, polys[i], cx + tiltX * 1.1, cy + tiltY * 1.1, mapScale);
        ctx.fillStyle = "rgba(56, 189, 248, " + (0.28 * chipP) + ")";
        ctx.fill();
        ctx.strokeStyle = "rgba(232, 247, 255, " + (0.95 * chipP) + ")";
        ctx.lineWidth = compact ? 1.2 : 1.8;
        ctx.shadowColor = "#38bdf8";
        ctx.shadowBlur = 12 * chipP;
        ctx.stroke();
        ctx.shadowBlur = 0;
      }

      ctx.save();
      ctx.translate(cx + tiltX * 0.5, cy + tiltY * 0.5);
      ctx.rotate(time * 0.9);
      ctx.beginPath();
      ctx.arc(0, 0, half * 1.24, 0, Math.PI * 1.45);
      ctx.strokeStyle = "rgba(56, 189, 248, " + (0.35 * chipP) + ")";
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(half * 1.24, 0, compact ? 2.2 : 3.8, 0, Math.PI * 2);
      ctx.fillStyle = "#e8f7ff";
      ctx.shadowColor = "#38bdf8";
      ctx.shadowBlur = 12;
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.restore();
    }

    if (compact) return;

    var wx = w * 0.73, wy = h * 0.47;
    var titleSize = Math.max(22, Math.min(46, w * 0.08));
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "700 " + titleSize + "px 'IBM Plex Mono', ui-monospace, monospace";
    if (p > 0.25) {
      ctx.shadowColor = "rgba(56, 189, 248, 0.55)";
      ctx.shadowBlur = 18 * p;
    }
    ctx.fillStyle = p > 0.4 ? "#f0f9ff" : "#8b9bb4";
    ctx.fillText("AU/SIE", wx, wy);
    ctx.shadowBlur = 0;
    if (w >= 500) {
      ctx.font = "500 11px 'IBM Plex Mono', ui-monospace, monospace";
      ctx.fillStyle = p > 0.5 ? "#7dd3fc" : "rgba(148, 163, 184, 0.55)";
      ctx.fillText(p > 0.5 ? "OLD HARDWARE -> NEW SI CORE" : "OBSOLETE DEVICE // STANDBY", wx, wy + titleSize * 0.78);
    }
  }

  var ORIGAMI_FACETS = (function () {
    var facets = [];
    var center = [0.50, 0.45, 0.14];
    var n = AU_MAINLAND.length;
    var i;
    for (i = 0; i < n; i++) {
      var p1 = AU_MAINLAND[i];
      var p2 = AU_MAINLAND[(i + 1) % n];
      var z1 = Math.sin(i * 1.1) * 0.06;
      var z2 = Math.cos(i * 1.3) * 0.06;
      var angle1 = (i / n) * Math.PI * 2 - Math.PI * 0.5;
      var angle2 = ((i + 1) / n) * Math.PI * 2 - Math.PI * 0.5;
      var twist = (i % 2 === 0 ? 1 : -1) * 0.11;
      facets.push({
        a: [center[0] - 0.5, center[1] - 0.5, center[2]],
        b: [p1[0] - 0.5, p1[1] - 0.5, z1],
        c: [p2[0] - 0.5, p2[1] - 0.5, z2],
        ta: [Math.cos((angle1 + angle2) * 0.5) * 0.27, Math.sin((angle1 + angle2) * 0.5) * 0.27 * 0.82, twist],
        tb: [Math.cos(angle1) * 0.44, Math.sin(angle1) * 0.44 * 0.82, -twist * 0.7],
        tc: [Math.cos(angle2) * 0.44, Math.sin(angle2) * 0.44 * 0.82, twist * 0.7],
        hue: 185 + (i / n) * 85,
        isTas: false
      });
    }
    var tasCenter = [0.77, 0.835, 0.09];
    var tn = AU_TASMANIA.length;
    for (i = 0; i < tn; i++) {
      p1 = AU_TASMANIA[i];
      p2 = AU_TASMANIA[(i + 1) % tn];
      var a1 = (i / tn) * Math.PI * 2;
      var a2 = ((i + 1) / tn) * Math.PI * 2;
      facets.push({
        a: [tasCenter[0] - 0.5, tasCenter[1] - 0.5, tasCenter[2]],
        b: [p1[0] - 0.5, p1[1] - 0.5, 0.0],
        c: [p2[0] - 0.5, p2[1] - 0.5, 0.0],
        ta: [0.0, 0.44, 0.12],
        tb: [Math.cos(a1) * 0.075, 0.44 + Math.sin(a1) * 0.065, 0.0],
        tc: [Math.cos(a2) * 0.075, 0.44 + Math.sin(a2) * 0.065, 0.0],
        hue: 175,
        isTas: true
      });
    }
    return facets;
  })();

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

  function drawTensorfold(ctx, w, h, time, st, compact) {
    var p = easeInOutQuart(st.progress);
    var L = layoutOf(w, h, compact);
    var cx = L.cx, cy = L.cy;
    var scale = compact ? Math.min(w, h) * 0.78 : Math.min(w * 0.38, h * 0.78);

    ctx.fillStyle = "#06060d";
    ctx.fillRect(0, 0, w, h);

    var aura = ctx.createRadialGradient(cx, cy, 12, cx, cy, scale * 0.85);
    aura.addColorStop(0, "rgba(139, 92, 246, " + (0.14 + 0.16 * p) + ")");
    aura.addColorStop(0.55, "rgba(20, 184, 166, " + (0.08 + 0.12 * p) + ")");
    aura.addColorStop(1, "rgba(6, 6, 13, 0)");
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, w, h);

    var rotY = Math.sin(time * 0.55) * 0.28 + st.mouseX * 0.55 * p + p * 0.25;
    var rotX = Math.cos(time * 0.45) * 0.12 - st.mouseY * 0.42 * p;
    var projected = [];
    var idx;
    for (idx = 0; idx < ORIGAMI_FACETS.length; idx++) {
      var f = ORIGAMI_FACETS[idx];
      var foldWave = clamp((p - (idx % 7) * 0.03) / 0.79, 0, 1);
      var e = easeInOutQuart(foldWave);
      var lift = Math.sin(e * Math.PI) * 0.18;
      var va = [lerp(f.a[0], f.ta[0], e), lerp(f.a[1], f.ta[1], e), lerp(f.a[2], f.ta[2], e) + lift];
      var vb = [lerp(f.b[0], f.tb[0], e), lerp(f.b[1], f.tb[1], e), lerp(f.b[2], f.tb[2], e)];
      var vc = [lerp(f.c[0], f.tc[0], e), lerp(f.c[1], f.tc[1], e), lerp(f.c[2], f.tc[2], e)];
      var pa = project3D(va, rotY, rotX, cx, cy, scale);
      var pb = project3D(vb, rotY, rotX, cx, cy, scale);
      var pc = project3D(vc, rotY, rotX, cx, cy, scale);
      var cross = (pb.x - pa.x) * (pc.y - pa.y) - (pb.y - pa.y) * (pc.x - pa.x);
      var shade = clamp(0.35 + Math.abs(cross) / (scale * scale * 0.06), 0.25, 1);
      projected.push({
        pa: pa, pb: pb, pc: pc,
        z: (pa.z + pb.z + pc.z) / 3,
        hue: f.hue, shade: shade, isTas: f.isTas,
        flipFlash: Math.sin(e * Math.PI)
      });
    }
    projected.sort(function (u, v) { return u.z - v.z; });

    for (idx = 0; idx < projected.length; idx++) {
      var t = projected[idx];
      ctx.beginPath();
      ctx.moveTo(t.pa.x, t.pa.y);
      ctx.lineTo(t.pb.x, t.pb.y);
      ctx.lineTo(t.pc.x, t.pc.y);
      ctx.closePath();
      var light = 22 + t.shade * 26 + t.flipFlash * 22;
      var sat = t.isTas ? 88 : 74;
      ctx.fillStyle = "hsla(" + t.hue + ", " + sat + "%, " + light + "%, " + (0.32 + 0.36 * p) + ")";
      ctx.fill();
      ctx.strokeStyle = "hsla(" + (t.hue + 18) + ", 95%, " + (68 + t.flipFlash * 20) + "%, " + (0.45 + 0.5 * p) + ")";
      ctx.lineWidth = t.isTas ? 1.5 : 1.1;
      ctx.stroke();
    }

    if (p > 0.25) {
      var slashP = easeOutCubic((p - 0.25) / 0.75);
      var r = scale * 0.22 * slashP;
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.55, cy + r * 0.85);
      ctx.lineTo(cx + r * 0.55, cy - r * 0.85);
      ctx.strokeStyle = "rgba(255, 255, 255, " + (0.92 * slashP) + ")";
      ctx.lineWidth = compact ? 1.8 : 3.2;
      ctx.shadowColor = "#2dd4bf";
      ctx.shadowBlur = compact ? 8 : 18;
      ctx.stroke();
      ctx.shadowBlur = 0;
    }

    if (compact) return;

    var wx = w * 0.70, wy = h * 0.48;
    var titleSize = Math.max(24, Math.min(54, w * 0.068));
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "700 " + titleSize + "px 'IBM Plex Mono', ui-monospace, monospace";
    var grad = ctx.createLinearGradient(wx - titleSize * 1.8, wy, wx + titleSize * 1.8, wy);
    grad.addColorStop(0, p > 0.3 ? "#5eead4" : "#94a3b8");
    grad.addColorStop(0.5, p > 0.3 ? "#f8fafc" : "#cbd5e1");
    grad.addColorStop(1, p > 0.3 ? "#c4b5fd" : "#94a3b8");
    if (p > 0.25) {
      ctx.shadowColor = "rgba(167, 139, 250, 0.5)";
      ctx.shadowBlur = 22 * p;
    }
    ctx.fillStyle = grad;
    ctx.fillText("AU/SIE", wx, wy);
    ctx.shadowBlur = 0;
    if (w >= 500) {
      ctx.font = "500 11.5px 'IBM Plex Mono', ui-monospace, monospace";
      ctx.fillStyle = "rgba(196, 181, 253, " + (0.38 + 0.58 * p) + ")";
      ctx.fillText(p > 0.5 ? "TENSORFOLD ORIGAMI · AUSTRALIA + TASMANIA" : "FACETED CONTINENT · HOVER TO FOLD", wx, wy + titleSize * 0.74);
    }
  }

  var DRAW = {
    phosphor: drawPhosphor,
    orbit: drawOrbit,
    copper: drawCopper,
    obsidian: drawObsidian,
    tensorfold: drawTensorfold
  };

  var IDLE = {
    phosphor: 0.18,
    orbit: 0.08,
    copper: 0.1,
    obsidian: 0.46,
    tensorfold: 0.12
  };

  var reduceMq = global.matchMedia("(prefers-reduced-motion: reduce)");
  var instances = [];

  function currentTheme() {
    return document.documentElement.getAttribute("data-theme") || "phosphor";
  }

  function animalOn() {
    return global.AusieLogoPick && AusieLogoPick.isAnimal() && global.AusieAnimalLogos;
  }

  function drawFor(theme) {
    if (animalOn() && AusieAnimalLogos.draw[theme]) return AusieAnimalLogos.draw[theme];
    return DRAW[theme] || DRAW.phosphor;
  }

  function idleFor(theme) {
    if (animalOn() && AusieAnimalLogos.idle[theme] != null) return AusieAnimalLogos.idle[theme];
    return IDLE[theme] || 0;
  }

  function mountCanvas(canvas) {
    var slot = canvas.getAttribute("data-logo") || "hero";
    var compact = slot !== "hero";
    var ctx = canvas.getContext("2d");
    if (!ctx) return;

    var wrap = canvas.parentElement || canvas;
    var state = { hovered: false, mouseX: 0, mouseY: 0, progress: idleFor(currentTheme()), pulse: 0 };
    var pinned = false;
    var pointerHover = false;
    var focused = false;
    var width = 0, height = 0, dpr = 1;
    var raf = 0, running = false, visible = true, last = 0;
    var reduced = reduceMq.matches;

    function active() {
      return pinned || pointerHover || focused;
    }

    function setHovered(on) {
      var prev = state.hovered;
      state.hovered = on;
      if (on && !prev) state.pulse = 1;
    }

    function resize() {
      var rect = canvas.getBoundingClientRect();
      width = Math.max(1, Math.round(rect.width || canvas.clientWidth || (compact ? 52 : 560)));
      height = Math.max(1, Math.round(rect.height || canvas.clientHeight || (compact ? 52 : 240)));
      dpr = Math.min(global.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
    }

    function paint(now) {
      var theme = currentTheme();
      var draw = drawFor(theme);
      var t = now / 1000;
      if (reduced) {
        state.progress = 1;
        state.pulse = 0;
        state.hovered = false;
      }
      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(ctx, width, height, reduced ? 1.2 : t, state, compact);
      ctx.restore();
    }

    function tick(now) {
      if (!running) return;
      if (document.hidden || !visible) {
        stop();
        return;
      }
      var dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      var idle = idleFor(currentTheme());
      var target = state.hovered ? 1 : idle;
      var speed = state.hovered ? 3.8 : 2.8;
      state.progress = clamp(state.progress + (target - state.progress) * Math.min(1, dt * speed), 0, 1);
      if (Math.abs(target - state.progress) < 0.001) state.progress = target;
      state.pulse = Math.max(0, state.pulse - dt * 1.15);
      paint(now);
      raf = requestAnimationFrame(tick);
    }

    function start() {
      if (running || reduced || !visible || document.hidden) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    }

    function stop() {
      running = false;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    }

    function syncRun() {
      reduced = reduceMq.matches;
      if (reduced) {
        stop();
        resize();
        paint(performance.now());
        return;
      }
      if (visible && !document.hidden) start();
      else stop();
    }

    var host = canvas.closest(".brand, .hero-logo") || wrap;

    host.addEventListener("pointerenter", function (e) {
      if (e.pointerType === "touch") return;
      pointerHover = true;
      setHovered(active());
      start();
    });
    host.addEventListener("pointerleave", function (e) {
      if (e.pointerType === "touch") return;
      pointerHover = false;
      state.mouseX = 0;
      state.mouseY = 0;
      setHovered(active());
    });
    host.addEventListener("pointermove", function (e) {
      var rect = canvas.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        state.mouseX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        state.mouseY = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      }
    });
    host.addEventListener("focusin", function () {
      focused = true;
      setHovered(active());
      start();
    });
    host.addEventListener("focusout", function () {
      focused = false;
      setHovered(active());
    });

    if (slot === "hero") {
      wrap.addEventListener("click", function () {
        pinned = !pinned;
        setHovered(active());
        wrap.classList.toggle("is-pinned", pinned);
        start();
      });
      wrap.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          pinned = !pinned;
          setHovered(active());
          wrap.classList.toggle("is-pinned", pinned);
          start();
        }
      });
    }

    if (global.ResizeObserver) {
      new ResizeObserver(function () {
        resize();
        if (!running) paint(performance.now());
      }).observe(canvas);
    } else {
      global.addEventListener("resize", function () {
        resize();
        if (!running) paint(performance.now());
      });
    }

    if (global.IntersectionObserver) {
      new IntersectionObserver(function (entries) {
        visible = !!(entries[0] && entries[0].isIntersecting);
        if (!visible) stop();
        else syncRun();
      }, { threshold: 0.05 }).observe(canvas);
    }

    instances.push({
      refresh: function () {
        state.progress = idleFor(currentTheme());
        state.pulse = 0;
        resize();
        syncRun();
        if (!running) paint(performance.now());
      }
    });

    resize();
    paint(performance.now());
    syncRun();
  }

  function boot() {
    var nodes = document.querySelectorAll("canvas.theme-logo");
    for (var i = 0; i < nodes.length; i++) mountCanvas(nodes[i]);
    document.addEventListener("visibilitychange", function () {
      for (var j = 0; j < instances.length; j++) instances[j].refresh();
    });
    if (reduceMq.addEventListener) {
      reduceMq.addEventListener("change", function () {
        global.dispatchEvent(new CustomEvent("ausie-theme", { detail: { theme: currentTheme() } }));
      });
    }
    global.addEventListener("ausie-theme", function () {
      for (var k = 0; k < instances.length; k++) instances[k].refresh();
    });
  }

  global.AusieLogoAnim = { boot: boot, DRAW: DRAW };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})(window);
