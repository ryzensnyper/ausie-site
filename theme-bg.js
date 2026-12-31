/* Animated backgrounds for phosphor, orbit, copper, and tensorfold themes. */
(function () {
  "use strict";

  var canvas = document.createElement("canvas");
  canvas.id = "theme-bg";
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText =
    "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:0;display:none;";

  var reduceMq = window.matchMedia("(prefers-reduced-motion: reduce)");
  var ctx = null;
  var dpr = 1;
  var cssW = 0;
  var cssH = 0;
  var running = false;
  var raf = 0;
  var lastTs = 0;
  var simT = 0;
  var reduced = reduceMq.matches;
  var resizeTimer = 0;
  var theme = "phosphor";
  var FPS = 15;

  function currentTheme() {
    return document.documentElement.getAttribute("data-theme") || "phosphor";
  }

  function hash(x, y) {
    var h = Math.imul(x | 0, 73856093) ^ Math.imul(y | 0, 19349663);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  function fade(t) {
    return t * t * (3 - 2 * t);
  }

  function noise(x, y) {
    var x0 = Math.floor(x);
    var y0 = Math.floor(y);
    var fx = fade(x - x0);
    var fy = fade(y - y0);
    var a = hash(x0, y0);
    var b = hash(x0 + 1, y0);
    var c = hash(x0, y0 + 1);
    var d = hash(x0 + 1, y0 + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }

  function fbm(x, y) {
    return noise(x, y) * 0.55 + noise(x * 2.1, y * 2.1) * 0.3 + noise(x * 4.3, y * 4.3) * 0.15;
  }

  function bayer(x, y) {
    var m = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    return m[(y & 3) * 4 + (x & 3)] / 16;
  }

  function paintPhosphor(t) {
    var W = cssW, H = cssH;
    ctx.fillStyle = "#040706";
    ctx.fillRect(0, 0, W, H);
    var glyphs = ["·", "∙", ":", "+", "·", "0", "1"];
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    var step = W < 720 ? 10 : 11;
    var y, x;
    for (y = 0; y < H; y += step) {
      for (x = 0; x < W; x += step) {
        var nx = x / W, ny = y / H;
        var flow = fbm(nx * 3.2 + ny * 0.6 + t * 0.08, ny * 2.4 - nx * 0.8 - t * 0.05);
        var current = 0.5 + 0.5 * Math.sin((nx * 7.5 + ny * 3.2) + flow * 6.0 + t * 0.7);
        var current2 = 0.5 + 0.5 * Math.sin((nx * 3.0 - ny * 8.0) + flow * 4.0 - t * 0.45);
        var v = flow * 0.55 + current * 0.28 + current2 * 0.18;
        var calm = Math.min(1, Math.max(0, (x - W * 0.36) / (W * 0.36)));
        v = v * (0.42 + 0.58 * calm) + (1 - calm) * 0.16;
        var dx = nx - 0.72, dy = ny - 0.42;
        var vig = Math.max(0, 1 - Math.hypot(dx * 1.1, dy * 1.3));
        v *= 0.55 + 0.7 * vig;
        var gx = Math.floor(x / step), gy = Math.floor(y / step);
        if (v < bayer(gx, gy) * 0.72) continue;
        var bright = Math.min(1, (v - 0.25) / 0.7);
        var alpha = 0.16 + bright * 0.84;
        if (bright > 0.72) ctx.fillStyle = "rgba(0,255,136," + alpha.toFixed(3) + ")";
        else if (bright > 0.4) ctx.fillStyle = "rgba(16,185,129," + (alpha * 0.85).toFixed(3) + ")";
        else ctx.fillStyle = "rgba(6,78,59," + (0.35 + alpha * 0.5).toFixed(3) + ")";
        var g = glyphs[(gx * 3 + gy * 5) % glyphs.length];
        if (bright > 0.55 && ((gx + gy) % 4 === 0)) {
          ctx.font = "9px 'IBM Plex Mono', ui-monospace, monospace";
          ctx.fillText(g, x, y);
        } else {
          var r = bright > 0.65 ? 1.35 : 0.85;
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    ctx.lineWidth = 1.1;
    for (var k = 0; k < 7; k++) {
      ctx.beginPath();
      var yBase = H * 0.13 + k * (H * 0.12);
      for (x = W * 0.42; x < W + 20; x += 8) {
        var yy = yBase + Math.sin(x * 0.008 + k + t * 0.6) * 28 + Math.sin(x * 0.017 + k * 1.7 - t * 0.4) * 14 + fbm(x * 0.003, k + t * 0.1) * 30;
        if (x === W * 0.42) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
      }
      ctx.strokeStyle = "rgba(0,255,136," + (0.10 + (k % 3) * 0.04).toFixed(3) + ")";
      ctx.stroke();
    }
    var grd = ctx.createRadialGradient(W * 0.78, H * 0.42, 40, W * 0.78, H * 0.42, Math.max(W, H) * 0.42);
    grd.addColorStop(0, "rgba(0,255,136,0.10)");
    grd.addColorStop(1, "rgba(0,255,136,0)");
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, W, H);
  }

  function paintOrbit(t) {
    var W = cssW, H = cssH;
    ctx.fillStyle = "#03050C";
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "rgba(148,180,220,0.055)";
    ctx.lineWidth = 1;
    var x, y, i;
    for (x = 0; x <= W; x += 48) { ctx.beginPath(); ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, H); ctx.stroke(); }
    for (y = 0; y <= H; y += 48) { ctx.beginPath(); ctx.moveTo(0, y + 0.5); ctx.lineTo(W, y + 0.5); ctx.stroke(); }
    var g1 = ctx.createRadialGradient(W * 0.75, H * 0.48, 20, W * 0.75, H * 0.48, Math.max(W, H) * 0.42);
    g1.addColorStop(0, "rgba(37,99,235,0.28)");
    g1.addColorStop(0.45, "rgba(14,40,110,0.12)");
    g1.addColorStop(1, "rgba(3,5,12,0)");
    ctx.fillStyle = g1; ctx.fillRect(0, 0, W, H);
    var g2 = ctx.createRadialGradient(W * 0.86, H * 0.29, 10, W * 0.86, H * 0.29, Math.max(W, H) * 0.28);
    g2.addColorStop(0, "rgba(56,189,248,0.16)");
    g2.addColorStop(1, "rgba(56,189,248,0)");
    ctx.fillStyle = g2; ctx.fillRect(0, 0, W, H);

    var cx = W * 0.72, cy = H * 0.52;
    var scale = Math.min(W / 1440, H / 900);
    var rings = [
      { rx: 430 * scale, ry: 168 * scale, rot: -24, n: 150, size: 1.5 },
      { rx: 500 * scale, ry: 205 * scale, rot: -24, n: 170, size: 1.25 },
      { rx: 350 * scale, ry: 132 * scale, rot: -24, n: 120, size: 1.7 },
      { rx: 575 * scale, ry: 240 * scale, rot: -24, n: 190, size: 1.05 }
    ];
    rings.forEach(function (ring, ri) {
      var rot = ring.rot * Math.PI / 180;
      var cos = Math.cos(rot), sin = Math.sin(rot);
      for (i = 0; i < ring.n; i++) {
        var a = (i / ring.n) * Math.PI * 2 + ri * 0.04 + t * (0.12 + ri * 0.03);
        var deg = ((a * 180 / Math.PI) % 360 + 360) % 360;
        if (ri === 1 && deg > 30 && deg < 78) continue;
        var ex = Math.cos(a) * ring.rx, ey = Math.sin(a) * ring.ry;
        var px = cx + ex * cos - ey * sin;
        var py = cy + ex * sin + ey * cos;
        if (px < W * 0.42 && py < H * 0.7) continue;
        var front = Math.sin(a) > 0;
        var alpha = front ? 0.85 : 0.38;
        ctx.fillStyle = (i % 5 === 0) ? "rgba(232,247,255," + alpha + ")" : (i % 2 === 0 ? "rgba(56,189,248," + alpha + ")" : "rgba(37,99,235," + alpha + ")");
        ctx.beginPath();
        ctx.arc(px, py, ring.size * (front ? 1.15 : 0.85), 0, Math.PI * 2);
        ctx.fill();
      }
    });
    ctx.font = "10px 'IBM Plex Mono', ui-monospace, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    var chars = [".", ":", "+", "·"];
    var rot = -24 * Math.PI / 180, cos = Math.cos(rot), sin = Math.sin(rot);
    for (i = 0; i < 80; i++) {
      var aa = (i / 80) * Math.PI * 2 + t * 0.08;
      var ex2 = Math.cos(aa) * 620 * scale, ey2 = Math.sin(aa) * 268 * scale;
      var gx = cx + ex2 * cos - ey2 * sin;
      var gy = cy + ex2 * sin + ey2 * cos;
      if (gx < 40 || gy < 90 || gx > W - 20 || gy > H - 20) continue;
      if (gx < W * 0.48) continue;
      ctx.fillStyle = "rgba(56,189,248,0.28)";
      ctx.fillText(chars[i % chars.length], gx, gy);
    }
  }

  function paintCopper(t) {
    var W = cssW, H = cssH;
    ctx.fillStyle = "#09090B";
    ctx.fillRect(0, 0, W, H);
    var step = W < 720 ? 9 : 10;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    var glyphs = ["·", ":", "+", "/", "0", "1"];
    var y, x;
    for (y = 0; y < H; y += step) {
      for (x = 0; x < W; x += step) {
        var tn = x / Math.max(1, W - 1);
        var n = fbm(x * 0.006 + t * 0.04, y * 0.006 - t * 0.03);
        var band = 0.35 + 0.4 * n + 0.15 * Math.sin(y * 0.01 + x * 0.004 + t * 0.5);
        var edge = Math.min(1, Math.abs(y - H * 0.5) / (H * 0.5));
        var v = band * (0.25 + 0.75 * Math.max(edge, tn * 0.8));
        if (x < W * 0.52 && y > H * 0.18 && y < H * 0.82) v *= 0.55;
        var gx = Math.floor(x / step), gy = Math.floor(y / step);
        if (v < bayer(gx, gy) * 0.95) continue;
        var bright = Math.min(1, v);
        var r = Math.round(217 + (20 - 217) * tn);
        var g = Math.round(119 + (184 - 119) * tn);
        var b = Math.round(6 + (166 - 6) * tn);
        var a = 0.18 + bright * 0.55;
        ctx.fillStyle = "rgba(" + r + "," + g + "," + b + "," + a.toFixed(3) + ")";
        if ((gx + gy) % 5 === 0 && bright > 0.45) {
          ctx.font = "8px 'IBM Plex Mono', ui-monospace, monospace";
          ctx.fillText(glyphs[(gx + gy) % glyphs.length], x, y);
        } else {
          ctx.fillRect(x - 0.7, y - 0.7, 1.5, 1.5);
        }
      }
    }
    ctx.strokeStyle = "rgba(250,250,250,0.06)";
    ctx.beginPath(); ctx.moveTo(W * 0.04, 84); ctx.lineTo(W * 0.96, 84); ctx.stroke();
    ctx.strokeStyle = "rgba(245,158,11,0.55)";
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(W * 0.04, H - 40); ctx.lineTo(W * 0.1, H - 40); ctx.stroke();
    ctx.strokeStyle = "rgba(20,184,166,0.6)";
    ctx.beginPath(); ctx.moveTo(W * 0.9, H - 40); ctx.lineTo(W * 0.96, H - 40); ctx.stroke();
  }

  function paintTensorfold(t) {
    var W = cssW, H = cssH;
    ctx.fillStyle = "#06060d";
    ctx.fillRect(0, 0, W, H);
    var g1 = ctx.createRadialGradient(W * 0.78, H * 0.38, 20, W * 0.78, H * 0.38, Math.max(W, H) * 0.46);
    g1.addColorStop(0, "rgba(139,92,246,0.22)");
    g1.addColorStop(0.5, "rgba(20,184,166,0.08)");
    g1.addColorStop(1, "rgba(6,6,13,0)");
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, W, H);
    var g2 = ctx.createRadialGradient(W * 0.18, H * 0.72, 10, W * 0.18, H * 0.72, Math.max(W, H) * 0.32);
    g2.addColorStop(0, "rgba(45,212,191,0.12)");
    g2.addColorStop(1, "rgba(45,212,191,0)");
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, W, H);

    var i, x, y;
    for (i = 0; i < (W < 720 ? 48 : 90); i++) {
      x = hash(i, 11) * W;
      y = hash(i, 29) * H;
      var tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 1.4 + i));
      ctx.fillStyle = i % 3 === 0 ? "rgba(196,181,253," + (0.18 + tw * 0.45).toFixed(3) + ")" : "rgba(94,234,212," + (0.12 + tw * 0.38).toFixed(3) + ")";
      ctx.beginPath();
      ctx.arc(x, y, i % 5 === 0 ? 1.4 : 0.8, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.save();
    ctx.translate(W * 0.74, H * 0.5);
    ctx.rotate(-0.18 + Math.sin(t * 0.2) * 0.04);
    ctx.strokeStyle = "rgba(167,139,250,0.16)";
    ctx.lineWidth = 1;
    for (i = 0; i < 7; i++) {
      var a0 = (i / 7) * Math.PI * 2 + t * 0.08;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a0) * 70, Math.sin(a0) * 42);
      ctx.lineTo(Math.cos(a0 + 0.7) * 210, Math.sin(a0 + 0.7) * 118);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawFrame(t) {
    if (!ctx) return;
    if (theme === "phosphor") paintPhosphor(t);
    else if (theme === "orbit") paintOrbit(t);
    else if (theme === "copper") paintCopper(t);
    else if (theme === "tensorfold") paintTensorfold(t);
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    cssW = window.innerWidth;
    cssH = window.innerHeight;
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function start() {
    if (running || reduced || !ctx) return;
    running = true;
    lastTs = 0;
    raf = requestAnimationFrame(tick);
  }

  function stop() {
    running = false;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  }

  function tick(ts) {
    if (!running) return;
    if (!lastTs) lastTs = ts;
    if (ts - lastTs >= 1000 / FPS) {
      simT += (ts - lastTs) / 1000;
      lastTs = ts;
      drawFrame(simT);
    }
    raf = requestAnimationFrame(tick);
  }

  function sync() {
    theme = currentTheme();
    var active = theme === "phosphor" || theme === "orbit" || theme === "copper" || theme === "tensorfold";
    canvas.style.display = active ? "block" : "none";
    if (!active) {
      stop();
      return;
    }
    if (!ctx) return;
    resize();
    drawFrame(reduced ? 1.6 : simT);
    if (reduced) stop();
    else start();
  }

  function mount() {
    if (!document.body) return;
    document.body.insertBefore(canvas, document.body.firstChild);
    ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;
    window.addEventListener("resize", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        if (canvas.style.display === "none") return;
        resize();
        drawFrame(reduced ? 1.6 : simT);
      }, 120);
    });
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stop();
      else if (!reduced && canvas.style.display !== "none") start();
    });
    if (reduceMq.addEventListener) {
      reduceMq.addEventListener("change", function () {
        reduced = reduceMq.matches;
        sync();
      });
    }
    window.addEventListener("ausie-theme", sync);
    sync();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount);
  else mount();
})();
