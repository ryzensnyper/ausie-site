/* AU/SIE — ASCII circuitry, old hardware becoming new again.
   Zero-dependency canvas. Fixed, pointer-events none, retina-scaled. */
(function () {
  "use strict";

  var COPPER = [138, 104, 72];
  var SLATE = [92, 102, 128];
  var GUNMETAL = [42, 46, 56];
  var CYAN = [0, 229, 255];
  var MAGENTA = [255, 43, 214];
  var VOID = [2, 3, 8];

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
  var reduced = reduceMq.matches;
  var resizeTimer = 0;
  var fontReady = false;

  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function rgba(rgb, a) {
    return "rgba(" + (rgb[0] | 0) + "," + (rgb[1] | 0) + "," + (rgb[2] | 0) + "," + a + ")";
  }

  function mix(a, b, t) {
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  }

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function neonOf(hue) {
    return hue === "magenta" ? MAGENTA : CYAN;
  }

  function mount() {
    if (!document.body) return;
    document.body.insertBefore(canvas, document.body.firstChild);
    ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;
    resize();
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibility);
    if (reduceMq.addEventListener) reduceMq.addEventListener("change", onReduceChange);
    else if (reduceMq.addListener) reduceMq.addListener(onReduceChange);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () {
        fontReady = true;
        drawFrame();
      });
    } else {
      fontReady = true;
    }
    if (!reduced) start();
    else drawFrame();
  }

  function onReduceChange() {
    reduced = reduceMq.matches;
    if (reduced) {
      stop();
      if (world) {
        applyStaticRevival();
        drawFrame();
      }
    } else start();
  }

  function onVisibility() {
    if (document.hidden) stop();
    else if (!reduced) start();
  }

  function onResize() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      resize();
      if (reduced) drawFrame();
    }, 120);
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
    var dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
    lastTs = ts;
    update(dt);
    drawFrame();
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
    if (reduced) applyStaticRevival();
  }

  function buildWorld(w, h) {
    var mobile = w < 720;
    var rand = mulberry32((Math.round(w) * 73856093) ^ (Math.round(h) * 19349663) ^ 0xa51e);
    var cw = mobile ? 8 : 9;
    var ch = mobile ? 12 : 14;
    var cols = Math.ceil(w / cw) + 1;
    var rows = Math.ceil(h / ch) + 1;
    var cells = new Array(cols * rows);
    var i;
    for (i = 0; i < cells.length; i++) {
      cells[i] = { ch: "", kind: "", revived: 0, heat: 0, hue: "cyan", mask: 0 };
    }

    function idx(c, r) {
      return r * cols + c;
    }
    function inb(c, r) {
      return c >= 0 && r >= 0 && c < cols && r < rows;
    }
    function cell(c, r) {
      return cells[idx(c, r)];
    }

    var chips = [];
    function overlaps(c, r, wc, hr) {
      for (var n = 0; n < chips.length; n++) {
        var k = chips[n];
        if (c < k.c + k.wc + 2 && c + wc + 2 > k.c && r < k.r + k.hr + 1 && r + hr + 1 > k.r) return true;
      }
      return false;
    }
    function place(kind, wc, hr, tries) {
      for (var t = 0; t < tries; t++) {
        var c = 2 + Math.floor(rand() * Math.max(1, cols - wc - 4));
        var r = 2 + Math.floor(rand() * Math.max(1, rows - hr - 4));
        if (!overlaps(c, r, wc, hr)) {
          var chip = {
            kind: kind,
            c: c,
            r: r,
            wc: wc,
            hr: hr,
            hue: rand() > 0.5 ? "magenta" : "cyan",
            revived: 0.08,
            heat: 0,
            id: chips.length + 1
          };
          chips.push(chip);
          return chip;
        }
      }
      return null;
    }

    var gpuN = mobile ? 1 : 2;
    var dipN = mobile ? 3 : 6;
    var icN = mobile ? 2 : 4;
    for (i = 0; i < gpuN; i++) place("gpu", mobile ? 14 : 16, 6, 30);
    for (i = 0; i < dipN; i++) place("dip", 10, 5, 28);
    for (i = 0; i < icN; i++) place("ic", 8, 4, 24);

    function occupied(c, r) {
      for (var n = 0; n < chips.length; n++) {
        var k = chips[n];
        if (c >= k.c && c < k.c + k.wc && r >= k.r && r < k.r + k.hr) return true;
      }
      return false;
    }

    function mark(c, r, bit, hue) {
      if (!inb(c, r) || occupied(c, r)) return;
      var cl = cell(c, r);
      cl.mask |= bit;
      cl.hue = hue;
      cl.kind = "trace";
    }

    var rowStep = mobile ? 5 : 6;
    var colStep = mobile ? 8 : 10;
    var r;
    var c;
    for (r = 3; r < rows - 2; r += rowStep) {
      var hue = (r / rowStep) % 2 < 1 ? "cyan" : "magenta";
      for (c = 1; c < cols - 1; c++) {
        if (occupied(c, r)) continue;
        if (rand() < 0.04) continue;
        mark(c, r, 2 | 8, hue);
      }
    }
    for (c = 4; c < cols - 2; c += colStep) {
      var vhue = (c / colStep) % 2 < 1 ? "magenta" : "cyan";
      for (r = 1; r < rows - 1; r++) {
        if (occupied(c, r)) continue;
        if (rand() < 0.05) continue;
        mark(c, r, 1 | 4, vhue);
      }
    }
    for (r = 3; r < rows - 4; r += rowStep) {
      for (c = 4; c < cols - 4; c += colStep) {
        if (rand() > 0.28) continue;
        var steps = Math.min(colStep, rowStep);
        var s;
        for (s = 0; s < steps; s++) {
          if (!inb(c + s, r + s) || occupied(c + s, r + s)) break;
          mark(c + s, r + s, 0, rand() > 0.5 ? "cyan" : "magenta");
          cell(c + s, r + s).kind = "diag";
          cell(c + s, r + s).diag = rand() > 0.5 ? "\\" : "/";
          cell(c + s, r + s).ch = cell(c + s, r + s).diag;
        }
      }
    }

    for (i = 0; i < chips.length; i++) {
      var chip = chips[i];
      var ports = [
        [chip.c + (chip.wc >> 1), chip.r - 1, 4],
        [chip.c + (chip.wc >> 1), chip.r + chip.hr, 1],
        [chip.c - 1, chip.r + (chip.hr >> 1), 2],
        [chip.c + chip.wc, chip.r + (chip.hr >> 1), 8]
      ];
      for (var p = 0; p < ports.length; p++) {
        var pc = ports[p][0];
        var pr = ports[p][1];
        if (!inb(pc, pr) || occupied(pc, pr)) continue;
        mark(pc, pr, ports[p][2], chip.hue);
        var guard = 0;
        while (guard++ < 8) {
          var best = null;
          var bestD = 1e9;
          var dirs = [[1, 0, 2, 8], [-1, 0, 8, 2], [0, 1, 4, 1], [0, -1, 1, 4]];
          for (var d = 0; d < dirs.length; d++) {
            var nc = pc + dirs[d][0];
            var nr = pr + dirs[d][1];
            if (!inb(nc, nr) || occupied(nc, nr)) continue;
            if (cell(nc, nr).mask) {
              best = [nc, nr, dirs[d][2], dirs[d][3]];
              bestD = 0;
              break;
            }
            var distBus = Math.min(Math.abs(nr % rowStep), Math.abs(nc % colStep));
            if (distBus < bestD) {
              bestD = distBus;
              best = [nc, nr, dirs[d][2], dirs[d][3]];
            }
          }
          if (!best) break;
          mark(pc, pr, best[2], chip.hue);
          pc = best[0];
          pr = best[1];
          mark(pc, pr, best[3], chip.hue);
          if (cell(pc, pr).mask && bestD === 0) break;
        }
      }
    }

    function glyphFor(mask, diag, revived, broken) {
      if (diag) return revived > 0.45 ? (diag === "\\" ? "\\" : "/") : ".";
      if (broken && revived < 0.5) return randGlyph(mask);
      var heavy = revived > 0.42;
      var n = mask & 1;
      var e = mask & 2;
      var s = mask & 4;
      var w = mask & 8;
      var bits = (n ? 1 : 0) + (e ? 1 : 0) + (s ? 1 : 0) + (w ? 1 : 0);
      if (bits === 0) return "·";
      if (e && w && !n && !s) return heavy ? "━" : "─";
      if (n && s && !e && !w) return heavy ? "┃" : "│";
      if (e && s && !n && !w) return heavy ? "┏" : "┌";
      if (w && s && !n && !e) return heavy ? "┓" : "┐";
      if (e && n && !s && !w) return heavy ? "┗" : "└";
      if (w && n && !s && !e) return heavy ? "┛" : "┘";
      if (n && s && e && !w) return heavy ? "┣" : "├";
      if (n && s && w && !e) return heavy ? "┫" : "┤";
      if (e && w && s && !n) return heavy ? "┳" : "┬";
      if (e && w && n && !s) return heavy ? "┻" : "┴";
      if (bits >= 4) return heavy ? "╋" : "┼";
      if (e || w) return heavy ? "━" : "─";
      return heavy ? "┃" : "│";
    }

    function randGlyph(mask) {
      if (mask & (2 | 8)) return rand() > 0.5 ? "·" : ".";
      return ":";
    }

    var occupiedCells = [];
    for (r = 0; r < rows; r++) {
      for (c = 0; c < cols; c++) {
        var cl = cell(c, r);
        if (cl.kind === "diag") {
          cl.broken = rand() < 0.18;
          if (cl.broken) cl.ch = ".";
          occupiedCells.push(cl);
          cl.c = c;
          cl.r = r;
          continue;
        }
        if (!cl.mask) continue;
        cl.broken = rand() < 0.12;
        cl.ch = glyphFor(cl.mask, "", 0, cl.broken);
        cl.c = c;
        cl.r = r;
        occupiedCells.push(cl);
      }
    }

    var cores = [];
    for (i = 0; i < chips.length; i++) {
      if (chips[i].kind === "gpu" || chips[i].kind === "ic") {
        cores.push({
          chip: chips[i],
          c: chips[i].c + (chips[i].wc >> 1),
          r: chips[i].r + (chips[i].hr >> 1),
          hue: chips[i].hue,
          cooldown: 0.2 + rand() * 0.8
        });
      }
    }
    if (!cores.length && chips.length) {
      cores.push({ chip: chips[0], c: chips[0].c, r: chips[0].r, hue: chips[0].hue, cooldown: 0.3 });
    }

    return {
      rand: rand,
      cols: cols,
      rows: rows,
      cw: cw,
      ch: ch,
      cells: cells,
      occupied: occupiedCells,
      chips: chips,
      cores: cores,
      pulses: [],
      packets: [],
      packetTimer: 0,
      glyphFor: glyphFor,
      w: w,
      h: h
    };
  }

  function applyStaticRevival() {
    if (!world) return;
    var i;
    for (i = 0; i < world.occupied.length; i++) {
      var cl = world.occupied[i];
      var t = clamp(cl.c / Math.max(1, world.cols), 0, 1);
      cl.revived = 0.12 + t * 0.82;
      cl.heat = 0.2 + t * 0.4;
          cl.ch = world.glyphFor(cl.mask, cl.kind === "diag" ? cl.diag : "", cl.revived, cl.broken);
    }
    for (i = 0; i < world.chips.length; i++) {
      var chip = world.chips[i];
      chip.revived = 0.2 + clamp((chip.c + chip.wc / 2) / world.cols, 0, 1) * 0.75;
      chip.heat = 0.25;
    }
  }

  function ignite(c, r, amount, hue) {
    if (c < 0 || r < 0 || c >= world.cols || r >= world.rows) return;
    var cl = world.cells[r * world.cols + c];
    if (!cl.kind && !cl.mask) return;
    cl.revived = clamp(cl.revived + amount, 0, 1);
    cl.heat = 1;
    if (hue) cl.hue = hue;
    cl.ch = world.glyphFor(cl.mask, cl.kind === "diag" ? cl.diag : "", cl.revived, cl.broken && cl.revived < 0.5);
  }

  function igniteChip(c, r) {
    var i;
    for (i = 0; i < world.chips.length; i++) {
      var chip = world.chips[i];
      if (c >= chip.c - 1 && c <= chip.c + chip.wc && r >= chip.r - 1 && r <= chip.r + chip.hr) {
        chip.revived = clamp(chip.revived + 0.16, 0, 1);
        chip.heat = 1;
      }
    }
  }

  function spawnPulse(core) {
    var dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    var dir = dirs[Math.floor(world.rand() * dirs.length)];
    world.pulses.push({
      c: core.c,
      r: core.r,
      dc: dir[0],
      dr: dir[1],
      hue: core.hue,
      life: 18 + Math.floor(world.rand() * 16),
      step: 0
    });
  }

  function update(dt) {
    if (!world) return;
    var i;
    for (i = 0; i < world.cores.length; i++) {
      var core = world.cores[i];
      core.cooldown -= dt;
      if (core.cooldown <= 0) {
        spawnPulse(core);
        core.cooldown = 0.65 + world.rand() * 1.05;
      }
      if (core.chip) {
        core.chip.revived = clamp(core.chip.revived + dt * 0.05, 0, 1);
        core.chip.heat = Math.max(core.chip.heat, 0.4);
      }
    }

    for (i = world.pulses.length - 1; i >= 0; i--) {
      var pulse = world.pulses[i];
      pulse.step += dt * 16;
      while (pulse.step >= 1 && pulse.life > 0) {
        pulse.step -= 1;
        pulse.life -= 1;
        pulse.c += pulse.dc;
        pulse.r += pulse.dr;
        ignite(pulse.c, pulse.r, 0.34, pulse.hue);
        ignite(pulse.c + pulse.dr, pulse.r + pulse.dc, 0.12, pulse.hue);
        igniteChip(pulse.c, pulse.r);
        var cl = pulse.c >= 0 && pulse.r >= 0 && pulse.c < world.cols && pulse.r < world.rows
          ? world.cells[pulse.r * world.cols + pulse.c]
          : null;
        if (!cl || (!cl.mask && cl.kind !== "diag")) {
          var turned = false;
          var opts = [[1, 0], [-1, 0], [0, 1], [0, -1]];
          for (var o = 0; o < opts.length; o++) {
            var nc = pulse.c + opts[o][0];
            var nr = pulse.r + opts[o][1];
            if (nc < 0 || nr < 0 || nc >= world.cols || nr >= world.rows) continue;
            var ncl = world.cells[nr * world.cols + nc];
            if (ncl.mask || ncl.kind === "diag") {
              pulse.dc = opts[o][0];
              pulse.dr = opts[o][1];
              turned = true;
              break;
            }
          }
          if (!turned) pulse.life = 0;
        } else if (world.rand() < 0.18) {
          var turn = world.rand() > 0.5 ? 1 : -1;
          var ndc = pulse.dr * turn;
          var ndr = -pulse.dc * turn;
          var tc = pulse.c + ndc;
          var tr = pulse.r + ndr;
          if (tc >= 0 && tr >= 0 && tc < world.cols && tr < world.rows) {
            var tcl = world.cells[tr * world.cols + tc];
            if (tcl.mask || tcl.kind === "diag") {
              pulse.dc = ndc;
              pulse.dr = ndr;
            }
          }
        }
      }
      if (pulse.life <= 0) world.pulses.splice(i, 1);
    }

    var decayHeat = Math.exp(-dt * 0.7);
    var decayRev = Math.exp(-dt * 0.02);
    for (i = 0; i < world.occupied.length; i++) {
      var cell = world.occupied[i];
      cell.heat *= decayHeat;
      if (cell.revived > 0.02) cell.revived *= decayRev;
      cell.ch = world.glyphFor(
        cell.mask,
        cell.kind === "diag" ? cell.diag : "",
        cell.revived,
        cell.broken && cell.revived < 0.5
      );
    }
    for (i = 0; i < world.chips.length; i++) {
      world.chips[i].heat *= decayHeat;
      if (world.chips[i].revived > 0.1) {
        world.chips[i].revived = Math.max(0.1, world.chips[i].revived * Math.exp(-dt * 0.012));
      }
    }

    world.packetTimer -= dt;
    if (world.packetTimer <= 0) {
      world.packetTimer = 0.16;
      spawnPacket();
    }
    for (i = world.packets.length - 1; i >= 0; i--) {
      var pk = world.packets[i];
      pk.t += dt * pk.speed;
      if (pk.t >= 1) {
        pk.t = 0;
        pk.c += pk.dc;
        pk.r += pk.dr;
        pk.life -= 1;
        var pcl = pk.c >= 0 && pk.r >= 0 && pk.c < world.cols && pk.r < world.rows
          ? world.cells[pk.r * world.cols + pk.c]
          : null;
        if (!pcl || pcl.revived < 0.28 || pk.life <= 0) world.packets.splice(i, 1);
      }
    }
  }

  function spawnPacket() {
    var live = [];
    var i;
    for (i = 0; i < world.occupied.length; i++) {
      if (world.occupied[i].revived > 0.5) live.push(world.occupied[i]);
    }
    if (!live.length || world.packets.length > 36) return;
    var cell = live[Math.floor(world.rand() * live.length)];
    var horiz = cell.mask & (2 | 8);
    world.packets.push({
      c: cell.c,
      r: cell.r,
      dc: horiz ? (world.rand() > 0.5 ? 1 : -1) : 0,
      dr: horiz ? 0 : (world.rand() > 0.5 ? 1 : -1),
      t: 0,
      speed: 7 + world.rand() * 5,
      hue: cell.hue,
      life: 10 + Math.floor(world.rand() * 10),
      glyph: ["▓", "▒", "░", "●", "◈", "0", "1"][Math.floor(world.rand() * 7)]
    });
  }

  function drawFrame() {
    if (!ctx || !world) return;
    ctx.clearRect(0, 0, cssW, cssH);
    ctx.font = (world.ch - 2) + "px 'DejaVu Sans Mono', 'Noto Sans Mono', 'IBM Plex Mono', ui-monospace, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    var i;
    for (i = 0; i < world.occupied.length; i++) drawCell(world.occupied[i]);
    for (i = 0; i < world.chips.length; i++) drawChip(world.chips[i]);
    if (!reduced) {
      for (i = 0; i < world.pulses.length; i++) drawPulse(world.pulses[i]);
      for (i = 0; i < world.packets.length; i++) drawPacket(world.packets[i]);
    }
  }

  function drawCell(cl) {
    var x = cl.c * world.cw + world.cw / 2;
    var y = cl.r * world.ch + world.ch / 2;
    var aged = cl.kind === "diag" ? SLATE : COPPER;
    var neon = neonOf(cl.hue);
    var col = mix(aged, neon, clamp(cl.revived, 0, 1));
    var alpha = 0.52 + cl.revived * 0.42 + cl.heat * 0.16;
    if (cl.revived > 0.2 || cl.heat > 0.15) {
      ctx.strokeStyle = rgba(neon, 0.05 + cl.heat * 0.18 + cl.revived * 0.08);
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      if (cl.mask & (2 | 8) || cl.kind === "diag") {
        ctx.moveTo(x - world.cw * 0.55, y);
        ctx.lineTo(x + world.cw * 0.55, y);
      }
      if (cl.mask & (1 | 4)) {
        ctx.moveTo(x, y - world.ch * 0.55);
        ctx.lineTo(x, y + world.ch * 0.55);
      }
      ctx.stroke();
    }
    ctx.fillStyle = rgba(col, clamp(alpha, 0.18, 0.95));
    ctx.fillText(cl.ch || "·", x, y);
    if (cl.heat > 0.55) {
      ctx.fillStyle = rgba([244, 247, 251], cl.heat * 0.55);
      ctx.fillText(cl.ch || "·", x, y);
    }
  }

  function chipLines(chip) {
    var live = chip.revived > 0.45;
    var id = (chip.id < 10 ? "0" : "") + chip.id;
    if (chip.kind === "gpu") {
      if (!live) {
        return ["+------------+", "|GPU" + id + "  0x00  |", "|............|", "|IDLE        |", "+------------+"];
      }
      return ["┏━━━━━━━━━━━━┓", "┃GPU" + id + "  [SI]  ┃", "┃◈ ◈ ● ◈ ● ◈ ┃", "┃LOCAL CORE  ┃", "┗━━━━━━━━━━━━┛"];
    }
    if (chip.kind === "ic") {
      if (!live) return ["+------+", "|IC" + id + "  |", "|IDLE  |", "+------+"];
      return ["┏━━━━━━┓", "┃[SI]" + id + "┃", "┃CORE  ┃", "┗━━━━━━┛"];
    }
    if (!live) return ["+--------+", "|IC" + id + "    |", "|0x00    |", "|IDLE    |", "+--------+"];
    return ["┏━━━━━━━━┓", "┃[SI]" + id + "  ┃", "┃CORE    ┃", "┃LOCAL   ┃", "┗━━━━━━━━┛"];
  }

  function drawChip(chip) {
    var lines = chipLines(chip);
    var neon = neonOf(chip.hue);
    var aged = chip.kind === "gpu" ? COPPER : GUNMETAL;
    var col = mix(aged, neon, clamp(chip.revived, 0, 1));
    var x0 = chip.c * world.cw;
    var y0 = chip.r * world.ch;
    ctx.fillStyle = rgba(VOID, 0.72);
    ctx.fillRect(x0 - 1, y0 - 1, chip.wc * world.cw + 2, lines.length * world.ch + 2);
    if (chip.revived > 0.25 || chip.heat > 0.2) {
      ctx.strokeStyle = rgba(neon, 0.12 + chip.heat * 0.28);
      ctx.lineWidth = 1;
      ctx.strokeRect(x0 - 1, y0 - 1, chip.wc * world.cw + 2, lines.length * world.ch + 2);
    }
    ctx.fillStyle = rgba(col, 0.62 + chip.revived * 0.34);
    var li;
    for (li = 0; li < lines.length; li++) {
      var text = lines[li];
      var ci;
      for (ci = 0; ci < text.length; ci++) {
        ctx.fillText(text.charAt(ci), x0 + ci * world.cw + world.cw / 2, y0 + li * world.ch + world.ch / 2);
      }
    }
  }

  function drawPulse(pulse) {
    var x = pulse.c * world.cw + world.cw / 2;
    var y = pulse.r * world.ch + world.ch / 2;
    var neon = neonOf(pulse.hue);
    ctx.fillStyle = rgba(neon, 0.95);
    ctx.fillText("◈", x, y);
    ctx.fillStyle = "rgba(244,247,251,0.9)";
    ctx.fillText("·", x, y);
  }

  function drawPacket(pk) {
    var x = (pk.c + pk.dc * pk.t) * world.cw + world.cw / 2;
    var y = (pk.r + pk.dr * pk.t) * world.ch + world.ch / 2;
    ctx.fillStyle = rgba(neonOf(pk.hue), 0.95);
    ctx.fillText(pk.glyph, x, y);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount);
  else mount();
})();
