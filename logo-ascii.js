/* AU/SIE — ascii.rest/tux-style Australia + Tasmania mark with scan scramble. */
(function () {
  "use strict";

  var NOISE = "#$%&*+<=>?@[]{}";
  var START = 0.4;
  var PASS = 2;
  var HEAD = 2;
  var TRAIL = 5;
  var SCAN = 5;

  var MAIN = [
    [142.53, -10.68], [143.6, -12.4], [145.3, -14.9], [145.9, -16.9], [146.8, -19.2],
    [148.2, -20.4], [149.2, -21.2], [150.8, -23.4], [152.4, -25.3], [153.2, -27.4],
    [153.6, -28.7], [153.1, -30.3], [152.5, -32.1], [151.3, -33.9], [150.2, -35.8],
    [150.0, -37.5], [148.3, -37.8], [146.4, -39.05], [145.0, -38.6], [143.6, -38.85],
    [141.6, -38.4], [140.0, -38.05], [139.7, -36.6], [138.5, -35.6], [138.1, -34.7],
    [137.6, -35.3], [136.9, -34.9], [136.0, -34.8], [135.2, -34.6], [134.0, -33.2],
    [131.5, -31.7], [128.0, -31.9], [125.0, -32.4], [122.2, -33.9], [119.0, -34.4],
    [117.9, -35.1], [115.7, -34.4], [115.0, -33.6], [115.7, -31.9], [114.6, -28.8],
    [113.4, -26.1], [113.2, -24.5], [114.0, -22.0], [114.2, -21.8], [116.7, -20.7],
    [118.6, -20.3], [121.5, -19.0], [122.2, -18.0], [122.9, -16.4], [124.5, -16.3],
    [126.5, -14.2], [128.8, -14.8], [129.5, -13.6], [130.8, -12.4], [132.5, -12.0],
    [134.5, -12.1], [136.4, -12.2], [136.9, -13.6], [137.2, -15.6], [138.5, -16.8],
    [139.8, -17.4], [141.0, -16.6], [141.6, -14.8], [141.9, -12.6], [142.2, -11.2]
  ];
  var TAS = [
    [143.35, -40.28], [146.15, -40.12], [149.55, -40.48], [149.95, -42.15],
    [148.95, -44.22], [146.35, -44.55], [143.55, -43.95], [143.15, -42.05]
  ];

  var COPPER = "#6b4f35";
  var AMBER = "#c4a574";
  var CYAN = "#00e5ff";
  var COBALT = "#38bdf8";
  var TEAL = "#10b981";
  var ICE = "#e0faff";

  function hash(x, y, k) {
    var h = Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(k, 83492791);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  }

  function inside(lon, lat, poly) {
    var hit = false;
    var i;
    var j = poly.length - 1;
    for (i = 0; i < poly.length; i++) {
      var yi = poly[i][1];
      var yj = poly[j][1];
      var xi = poly[i][0];
      var xj = poly[j][0];
      if ((yi > lat) !== (yj > lat) && lon < ((xj - xi) * (lat - yi)) / (yj - yi + 1e-9) + xi) hit = !hit;
      j = i;
    }
    return hit;
  }

  function buildArt(cols, rows) {
    var art = [];
    var ink = [];
    var y;
    var x;
    for (y = 0; y < rows; y++) {
      art[y] = [];
      ink[y] = [];
      for (x = 0; x < cols; x++) {
        var lon = 112.6 + ((x + 0.5) / cols) * 42.2;
        var lat = -9.6 - ((y + 0.5) / rows) * 35.6;
        var land = inside(lon, lat, MAIN) || inside(lon, lat, TAS);
        art[y][x] = land ? "8" : " ";
        var west = x / Math.max(1, cols - 1);
        var diag = (x / cols) * 0.62 + (1 - y / rows) * 0.38;
        if (!land) ink[y][x] = "";
        else if (diag < 0.42) ink[y][x] = west < 0.28 ? COPPER : AMBER;
        else if (diag < 0.62) ink[y][x] = COBALT;
        else ink[y][x] = lat < -40 ? TEAL : CYAN;
      }
    }
    for (y = 0; y < rows; y++) {
      for (x = 0; x < cols; x++) {
        if (art[y][x] === " ") continue;
        var n = y > 0 && art[y - 1][x] !== " ";
        var s = y < rows - 1 && art[y + 1][x] !== " ";
        var e = x < cols - 1 && art[y][x + 1] !== " ";
        var w = x > 0 && art[y][x - 1] !== " ";
        if (n && s && e && w) art[y][x] = "8";
        else if (!n && s) art[y][x] = e || w ? "_" : '"';
        else if (n && !s) art[y][x] = ",";
        else if (!w && e) art[y][x] = "d";
        else if (w && !e) art[y][x] = "b";
        else if (!n && !w) art[y][x] = "p";
        else if (!n && !e) art[y][x] = "q";
        else if (!s && !w) art[y][x] = "P";
        else if (!s && !e) art[y][x] = "Y";
        else art[y][x] = "|";
      }
    }
    var nodes = [
      [0.22, 0.62, TEAL],
      [0.48, 0.58, ICE],
      [0.72, 0.42, CYAN],
      [0.78, 0.68, COBALT],
      [0.70, 0.90, TEAL]
    ];
    nodes.forEach(function (node) {
      var nx = Math.round(node[0] * (cols - 1));
      var ny = Math.round(node[1] * (rows - 1));
      if (art[ny] && art[ny][nx] && art[ny][nx] !== " ") {
        art[ny][nx] = "●";
        ink[ny][nx] = node[2];
      }
    });
    return { art: art, ink: ink, cols: cols, rows: rows };
  }

  function mountLogo(canvas) {
    var compact = canvas.getAttribute("data-logo") === "header";
    var cols = compact ? 28 : 44;
    var rows = compact ? 20 : 32;
    var piece = buildArt(cols, rows);
    var ctx = canvas.getContext("2d");
    if (!ctx) return;
    var cell = compact ? 5 : 7;
    var fps = 30;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(cols * cell * dpr);
    canvas.height = Math.round(rows * cell * dpr);
    canvas.style.width = cols * cell + "px";
    canvas.style.height = rows * cell + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    var reduceMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    var hoverScanAt = -1;
    var t0 = performance.now();
    var raf = 0;
    var running = false;
    var lastDraw = 0;

    function trigger() {
      if (reduceMq.matches) return;
      hoverScanAt = (performance.now() - t0) / 1000;
      start();
    }

    var host = canvas.closest(".brand, .hero-logo") || canvas;
    host.addEventListener("mouseenter", trigger);
    host.addEventListener("focusin", trigger);

    function draw(now) {
      var t = (now - t0) / 1000;
      var reduced = reduceMq.matches;
      ctx.clearRect(0, 0, cols * cell, rows * cell);
      ctx.font = Math.max(8, cell - 1) + "px 'IBM Plex Mono', 'DejaVu Sans Mono', ui-monospace, monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      var first = rows;
      var last = -1;
      var yy;
      for (yy = 0; yy < rows; yy++) {
        var xx;
        for (xx = 0; xx < cols; xx++) {
          if (piece.art[yy][xx] !== " ") {
            if (yy < first) first = yy;
            if (yy > last) last = yy;
            break;
          }
        }
      }
      var span = last - first + 1 + HEAD + TRAIL;
      var scanAt = -Infinity;
      if (!reduced) {
        var auto = t - START;
        if (auto >= 0) scanAt = first + (span * (auto % SCAN)) / PASS;
        if (hoverScanAt >= 0) {
          var ht = t - hoverScanAt;
          if (ht >= 0 && ht <= PASS + 0.35) scanAt = first + (span * ht) / PASS;
        }
      }

      var tick = Math.floor((t * fps) / 2);
      var y;
      var x;
      for (y = 0; y < rows; y++) {
        var d = scanAt - y;
        var level = d >= 0 && d < HEAD ? 2 : d >= HEAD && d < HEAD + TRAIL ? 1 : 0;
        for (x = 0; x < cols; x++) {
          var ch = piece.art[y][x];
          if (ch === " ") continue;
          var color = piece.ink[y][x] || CYAN;
          if (level === 2) {
            var h = hash(x, y, tick);
            if (h % 4) ch = NOISE[(h >>> 2) % NOISE.length];
            color = ICE;
          } else if (level === 1) {
            color = color === COPPER || color === AMBER ? CYAN : ICE;
          }
          ctx.fillStyle = color;
          ctx.fillText(ch, x * cell + cell / 2, y * cell + cell / 2);
        }
      }
    }

    function frame(now) {
      if (!running) return;
      if (now - lastDraw >= 1000 / fps) {
        lastDraw = now;
        draw(now);
      }
      if (reduceMq.matches) {
        running = false;
        return;
      }
      raf = requestAnimationFrame(frame);
    }

    function start() {
      if (running) return;
      running = true;
      raf = requestAnimationFrame(frame);
    }

    draw(performance.now());
    if (!reduceMq.matches) start();
    if (reduceMq.addEventListener) {
      reduceMq.addEventListener("change", function () {
        if (reduceMq.matches) {
          running = false;
          if (raf) cancelAnimationFrame(raf);
          draw(performance.now());
        } else start();
      });
    }
  }

  function boot() {
    function mountAll() {
      var nodes = document.querySelectorAll("canvas.ascii-logo");
      for (var i = 0; i < nodes.length; i++) mountLogo(nodes[i]);
    }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(mountAll);
    else mountAll();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
