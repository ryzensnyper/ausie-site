/* AU/SIE — ascii.rest-style Bayer-dithered hardware field.
   Old copper buses, cyan/teal revival surges. 20 fps, retina, reduced-motion static. */
(function () {
  "use strict";

  var DOTS = [" ", "·", "•", "●"];
  var COVER = [0, 0.3, 0.6, 1];
  var BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(function (v) {
    return v / 16 - 0.47;
  });

  var VOID = [2, 3, 8];
  var COPPER = [107, 79, 53];
  var SLATE = [58, 68, 82];
  var CYAN = [0, 229, 255];
  var COBALT = [56, 189, 248];
  var TEAL = [16, 185, 129];
  var ICE = [224, 250, 255];

  var canvas = document.createElement("canvas");
  canvas.id = "circuit-bg";
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText =
    "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:0;display:block;";

  var reduceMq = window.matchMedia("(prefers-reduced-motion: reduce)");
  var ctx = null;
  var dpr = 1;
  var cssW = 0;
  var cssH = 0;
  var world = null;
  var running = false;
  var raf = 0;
  var lastTs = 0;
  var acc = 0;
  var simT = 0;
  var reduced = reduceMq.matches;
  var resizeTimer = 0;
  var FPS = 15;

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function mix(a, b, t) {
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  }

  function hash(x, y) {
    var h = Math.imul(x | 0, 73856093) ^ Math.imul(y | 0, 19349663);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  function isObsidian() {
    return (document.documentElement.getAttribute("data-theme") || "phosphor") === "obsidian";
  }

  function syncTheme() {
    var on = isObsidian();
    canvas.style.display = on ? "block" : "none";
    if (!on) {
      stop();
      return;
    }
    if (!ctx) return;
    resize();
    if (reduced) drawFrame(simT || 2.4);
    else start();
  }

  function mount() {
    if (!document.body) return;
    document.body.insertBefore(canvas, document.body.firstChild);
    ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;
    resize();
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("ausie-theme", syncTheme);
    if (reduceMq.addEventListener) reduceMq.addEventListener("change", onReduceChange);
    else if (reduceMq.addListener) reduceMq.addListener(onReduceChange);
    syncTheme();
  }

  function onReduceChange() {
    reduced = reduceMq.matches;
    if (reduced) {
      stop();
      simT = 2.4;
      drawFrame(simT);
    } else start();
  }

  function onVisibility() {
    if (document.hidden) stop();
    else if (!reduced && isObsidian()) start();
  }

  function onResize() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      if (!isObsidian()) return;
      resize();
      if (reduced) drawFrame(simT);
    }, 120);
  }

  function start() {
    if (running || reduced || !ctx || !isObsidian()) return;
    running = true;
    lastTs = 0;
    acc = 0;
    raf = requestAnimationFrame(tick);
  }

  function stop() {
    running = false;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  }

  function tick(ts) {
    if (!running) return;
    var dt = lastTs ? Math.min(0.08, (ts - lastTs) / 1000) : 1 / FPS;
    lastTs = ts;
    acc += dt;
    var step = 1 / FPS;
    while (acc >= step) {
      simT += step;
      acc -= step;
    }
    drawFrame(simT);
    raf = requestAnimationFrame(tick);
  }

  function resize() {
    cssW = Math.max(1, window.innerWidth);
    cssH = Math.max(1, window.innerHeight);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    world = buildWorld(cssW, cssH);
  }

  function buildWorld(w, h) {
    var mobile = w < 720;
    var cw = mobile ? 8 : 9;
    var ch = mobile ? 11 : 12;
    var cols = Math.ceil(w / cw);
    var rows = Math.ceil(h / ch);
    var nodes = [];
    var count = mobile ? 7 : 12;
    var i;
    for (i = 0; i < count; i++) {
      nodes.push({
        x: 4 + hash(i, 3) * (cols - 8),
        y: 3 + hash(i, 9) * (rows - 6),
        phase: hash(i, 21) * Math.PI * 2
      });
    }
    return { cols: cols, rows: rows, cw: cw, ch: ch, nodes: nodes, mobile: mobile };
  }

  function busField(x, y, cols, rows) {
    var v = 0;
    var rowGap = 7;
    var colGap = 11;
    var row = Math.round(y / rowGap) * rowGap;
    var col = Math.round(x / colGap) * colGap;
    var dy = Math.abs(y - row);
    var dx = Math.abs(x - col);
    if (dy < 0.7 && hash(Math.floor(x / 3), row) > 0.12) v = Math.max(v, 0.28 * (1 - dy / 0.7));
    if (dx < 0.7 && hash(col, Math.floor(y / 3)) > 0.22) v = Math.max(v, 0.22 * (1 - dx / 0.7));
    if (hash(x, y) > 0.94) v = Math.max(v, 0.16);
    var edge = Math.min(x, y, cols - 1 - x, rows - 1 - y);
    if (edge < 1.2) v *= 0.45;
    return v;
  }

  function surgeAt(x, y, t, nodes) {
    var light = 0;
    var hue = 0;
    var i;
    var cycle = 3.4;
    for (i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      var local = (t + n.phase) % cycle;
      if (local > 1.7) continue;
      var target = nodes[(i + 3) % nodes.length];
      var u = local / 1.7;
      var px = n.x + (target.x - n.x) * u;
      var py = n.y + (target.y - n.y) * u;
      var arc = Math.sin(u * Math.PI) * (6 + (i % 3) * 2);
      py -= arc;
      var dx = x - px;
      var dy = (y - py) * 1.15;
      var d = Math.sqrt(dx * dx + dy * dy);
      var head = Math.exp(-d / 2.4) * (1 - local / 1.7);
      if (head > light) {
        light = head;
        hue = i % 3;
      }
      var fork = Math.exp(-Math.abs(d - 1.2) / 1.6) * 0.35 * head;
      light = Math.max(light, fork);
      var j;
      for (j = 1; j <= 3; j++) {
        var fx = px + (hash(i, j) - 0.5) * j * 3.2;
        var fy = py + j * 1.4;
        var fd = Math.hypot(x - fx, (y - fy) * 1.2);
        light = Math.max(light, Math.exp(-fd / 1.5) * 0.45 * head);
      }
    }
    return { light: light, hue: hue };
  }

  function drawFrame(t) {
    if (!ctx || !world) return;
    var cols = world.cols;
    var rows = world.rows;
    var cw = world.cw;
    var ch = world.ch;
    ctx.clearRect(0, 0, cssW, cssH);
    ctx.font = Math.max(9, ch - 2) + "px 'DejaVu Sans Mono', 'Noto Sans Mono', ui-monospace, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    var y;
    var x;
    for (y = 0; y < rows; y++) {
      for (x = 0; x < cols; x++) {
        var base = busField(x, y, cols, rows);
        var surge = surgeAt(x, y, t, world.nodes);
        var nodeGlow = 0;
        var ni;
        for (ni = 0; ni < world.nodes.length; ni++) {
          var nd = world.nodes[ni];
          var dd = Math.hypot(x - nd.x, (y - nd.y) * 1.1);
          var pulse = 0.55 + 0.45 * Math.sin(t * 1.4 + nd.phase);
          nodeGlow = Math.max(nodeGlow, Math.exp(-dd / 1.8) * 0.55 * pulse);
        }

        var cr;
        var cg;
        var cb;
        var peak;
        if (surge.light > 0.04 || nodeGlow > 0.08) {
          var energy = Math.min(1, surge.light * 1.15 + nodeGlow);
          var tone = surge.hue === 2 ? TEAL : surge.hue === 1 ? COBALT : CYAN;
          if (nodeGlow > surge.light) tone = mix(CYAN, ICE, 0.45);
          cr = VOID[0] / 255 + energy * (tone[0] / 255);
          cg = VOID[1] / 255 + energy * (tone[1] / 255);
          cb = VOID[2] / 255 + energy * (tone[2] / 255);
        } else {
          var copperMix = base;
          cr = VOID[0] / 255 + copperMix * (COPPER[0] / 255) * 0.9;
          cg = VOID[1] / 255 + copperMix * (COPPER[1] / 255) * 0.85;
          cb = VOID[2] / 255 + copperMix * (SLATE[2] / 255) * 0.7;
        }

        peak = Math.max(cr, cg, cb, 1e-4);
        var floor = 0.02;
        var level = clamp(floor + (1 - floor) * Math.pow(peak, 0.85) * 0.98, 0, 1);
        if (base < 0.03 && surge.light < 0.03 && nodeGlow < 0.05) level = 0;
        var step = Math.max(0, Math.min(3, Math.round(level * 3 + BAYER[(y & 3) * 4 + (x & 3)])));
        if (!step) continue;

        var want = Math.min(1, (level + 0.06) / COVER[step]);
        var s = Math.min(0.3 + 0.7 * want, 0.22 + peak * 2.2) / peak;
        var rr = clamp(cr * s, 0, 1);
        var gg = clamp(cg * s, 0, 1);
        var bb = clamp(cb * s, 0, 1);
        ctx.fillStyle = "rgb(" + Math.round(rr * 255) + "," + Math.round(gg * 255) + "," + Math.round(bb * 255) + ")";
        ctx.fillText(DOTS[step], x * cw + cw / 2, y * ch + ch / 2);
      }
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount);
  else mount();
})();
