/* AU/SIE — old circuits becoming new again.
   Zero-dependency canvas background. Fixed, pointer-events none, retina-scaled. */
(function () {
  "use strict";

  var COPPER = [92, 70, 50];
  var SLATE = [38, 43, 64];
  var CYAN = [0, 229, 255];
  var MAGENTA = [255, 43, 214];
  var MIDNIGHT = [4, 7, 18];

  var canvas = document.createElement("canvas");
  canvas.id = "circuit-bg";
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText =
    "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:0;display:block;";

  var reduceMq = window.matchMedia("(prefers-reduced-motion: reduce)");
  var ctx = null;
  var staticLayer = null;
  var staticCtx = null;
  var dpr = 1;
  var cssW = 0;
  var cssH = 0;
  var world = null;
  var running = false;
  var raf = 0;
  var lastTs = 0;
  var reduced = reduceMq.matches;
  var resizeTimer = 0;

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
    return "rgba(" + rgb[0] + "," + rgb[1] + "," + rgb[2] + "," + a + ")";
  }

  function mix(a, b, t) {
    return [
      a[0] + (b[0] - a[0]) * t,
      a[1] + (b[1] - a[1]) * t,
      a[2] + (b[2] - a[2]) * t
    ];
  }

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function keyOf(x, y) {
    return Math.round(x) + "," + Math.round(y);
  }

  function dist(x1, y1, x2, y2) {
    var dx = x2 - x1;
    var dy = y2 - y1;
    return Math.sqrt(dx * dx + dy * dy);
  }

  function neonOf(hue) {
    return hue === "magenta" ? MAGENTA : CYAN;
  }

  function agedOf(layer) {
    return layer === 1 ? SLATE : COPPER;
  }

  function mount() {
    if (!document.body) return;
    document.body.insertBefore(canvas, document.body.firstChild);
    ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;
    staticLayer = document.createElement("canvas");
    staticCtx = staticLayer.getContext("2d", { alpha: true });
    resize();
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibility);
    if (reduceMq.addEventListener) {
      reduceMq.addEventListener("change", onReduceChange);
    } else if (reduceMq.addListener) {
      reduceMq.addListener(onReduceChange);
    }
    if (!reduced) start();
    else drawFrame(0);
  }

  function onReduceChange() {
    reduced = reduceMq.matches;
    if (reduced) {
      stop();
      if (world) {
        applyStaticRevival();
        drawFrame(0);
      }
    } else {
      start();
    }
  }

  function onVisibility() {
    if (document.hidden) stop();
    else if (!reduced) start();
  }

  function onResize() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      resize();
      if (reduced) drawFrame(0);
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
    drawFrame(dt);
    raf = requestAnimationFrame(tick);
  }

  function resize() {
    cssW = Math.max(1, window.innerWidth);
    cssH = Math.max(1, window.innerHeight);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    var bw = Math.round(cssW * dpr);
    var bh = Math.round(cssH * dpr);
    canvas.width = bw;
    canvas.height = bh;
    staticLayer.width = bw;
    staticLayer.height = bh;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    staticCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    world = buildWorld(cssW, cssH);
    paintStatic();
    if (reduced) applyStaticRevival();
  }

  function buildWorld(w, h) {
    var area = w * h;
    var mobile = w < 720;
    var seed = (Math.round(w) * 73856093) ^ (Math.round(h) * 19349663) ^ 0x51e;
    var rand = mulberry32(seed);
    var grid = mobile ? 26 : 32;
    var margin = mobile ? 18 : 28;

    var chips = [];
    var segments = [];
    var vias = [];
    var cores = [];

    function overlaps(x, y, cw, ch, pad) {
      for (var i = 0; i < chips.length; i++) {
        var c = chips[i];
        if (
          x < c.x + c.w + pad &&
          x + cw + pad > c.x &&
          y < c.y + c.h + pad &&
          y + ch + pad > c.y
        ) {
          return true;
        }
      }
      return false;
    }

    function place(type, cw, ch, tries) {
      for (var t = 0; t < tries; t++) {
        var x = margin + rand() * Math.max(8, w - margin * 2 - cw);
        var y = margin + rand() * Math.max(8, h - margin * 2 - ch);
        x = Math.round(x / 4) * 4;
        y = Math.round(y / 4) * 4;
        if (!overlaps(x, y, cw, ch, mobile ? 16 : 22)) {
          var chip = {
            type: type,
            x: x,
            y: y,
            w: cw,
            h: ch,
            hue: rand() > 0.48 ? "magenta" : "cyan",
            revived: 0,
            heat: 0,
            pins: type === "dip" ? 8 : type === "gpu" ? 6 : 5
          };
          chips.push(chip);
          return chip;
        }
      }
      return null;
    }

    var gpuCount = mobile ? 1 : area > 900000 ? 2 : 1;
    var dipCount = mobile ? 4 : 7;
    var qfpCount = mobile ? 3 : 5;
    var i;

    for (i = 0; i < gpuCount; i++) {
      place("gpu", mobile ? 108 : 148, mobile ? 108 : 148, 40);
    }
    for (i = 0; i < dipCount; i++) {
      place("dip", mobile ? 54 : 68, mobile ? 86 : 108, 36);
    }
    for (i = 0; i < qfpCount; i++) {
      var s = mobile ? 52 : 64;
      place("qfp", s, s, 36);
    }
    for (i = 0; i < (mobile ? 5 : 9); i++) {
      place("cap", 16, 16, 20);
    }

    function addSeg(x1, y1, x2, y2, layer, hue, broken) {
      var len = dist(x1, y1, x2, y2);
      if (len < 2) return -1;
      segments.push({
        x1: x1,
        y1: y1,
        x2: x2,
        y2: y2,
        layer: layer,
        hue: hue,
        broken: !!broken,
        revived: 0,
        heat: 0,
        len: len
      });
      return segments.length - 1;
    }

    function addPoly(points, layer, hue, brokenChance) {
      var ids = [];
      for (var p = 0; p < points.length - 1; p++) {
        var a = points[p];
        var b = points[p + 1];
        var broken = rand() < brokenChance && dist(a[0], a[1], b[0], b[1]) > 28;
        var id = addSeg(a[0], a[1], b[0], b[1], layer, hue, broken);
        if (id >= 0) ids.push(id);
      }
      return ids;
    }

    function chamferRoute(x1, y1, x2, y2, bend) {
      var pts = [[x1, y1]];
      var dx = x2 - x1;
      var dy = y2 - y1;
      var adx = Math.abs(dx);
      var ady = Math.abs(dy);
      var sx = dx === 0 ? 0 : dx > 0 ? 1 : -1;
      var sy = dy === 0 ? 0 : dy > 0 ? 1 : -1;
      var c = Math.min(bend, adx * 0.45, ady * 0.45, 18);

      if (adx < 1.5 || ady < 1.5 || c < 4) {
        if (adx >= ady) {
          pts.push([x2, y1]);
          pts.push([x2, y2]);
        } else {
          pts.push([x1, y2]);
          pts.push([x2, y2]);
        }
        return pts;
      }

      if (adx >= ady) {
        var midX = x1 + sx * (adx * 0.5);
        pts.push([midX - sx * c, y1]);
        pts.push([midX, y1 + sy * c]);
        pts.push([midX, y2 - sy * c]);
        pts.push([midX + sx * c, y2]);
        pts.push([x2, y2]);
      } else {
        var midY = y1 + sy * (ady * 0.5);
        pts.push([x1, midY - sy * c]);
        pts.push([x1 + sx * c, midY]);
        pts.push([x2 - sx * c, midY]);
        pts.push([x2, midY + sy * c]);
        pts.push([x2, y2]);
      }
      return pts;
    }

    var busYs = [];
    var busXs = [];
    var rowStep = mobile ? 74 : 92;
    var colStep = mobile ? 88 : 112;
    var y;
    var x;
    for (y = margin + 16; y < h - margin; y += rowStep) {
      busYs.push(Math.round(y));
    }
    for (x = margin + 16; x < w - margin; x += colStep) {
      busXs.push(Math.round(x));
    }
    if (busXs.length < 2) busXs.push(Math.round(w - margin));
    if (busYs.length < 2) busYs.push(Math.round(h - margin));

    function runsThroughChip(x1, y1, x2, y2) {
      var mx = (x1 + x2) * 0.5;
      var my = (y1 + y2) * 0.5;
      for (var c = 0; c < chips.length; c++) {
        var chip = chips[c];
        if (chip.type === "cap") continue;
        if (
          mx > chip.x + 6 &&
          mx < chip.x + chip.w - 6 &&
          my > chip.y + 6 &&
          my < chip.y + chip.h - 6
        ) {
          return chip;
        }
      }
      return null;
    }

    var ri;
    var ci;
    for (ri = 0; ri < busYs.length; ri++) {
      var hue = ri % 2 === 0 ? "cyan" : "magenta";
      var layer = ri % 3 === 0 ? 1 : 0;
      var yy = busYs[ri];
      addSeg(margin * 0.35, yy, busXs[0], yy, layer, hue, rand() < 0.12);
      addSeg(busXs[busXs.length - 1], yy, w - margin * 0.35, yy, layer, hue, rand() < 0.12);
      for (ci = 0; ci < busXs.length - 1; ci++) {
        if (rand() < 0.1) continue;
        var x1 = busXs[ci];
        var x2 = busXs[ci + 1];
        var hitH = runsThroughChip(x1, yy, x2, yy);
        if (hitH) {
          var dirH = yy < hitH.y + hitH.h / 2 ? -1 : 1;
          var detY = yy + dirH * 18;
          addPoly(
            [
              [x1, yy],
              [x1 + 12, detY],
              [x2 - 12, detY],
              [x2, yy]
            ],
            layer,
            hue,
            0.1
          );
        } else {
          addSeg(x1, yy, x2, yy, layer, hue, rand() < 0.15);
        }
      }
    }
    for (ci = 0; ci < busXs.length; ci++) {
      var vhue = ci % 2 === 0 ? "magenta" : "cyan";
      var vlayer = ci % 2 === 0 ? 1 : 0;
      var xx = busXs[ci];
      addSeg(xx, margin * 0.35, xx, busYs[0], vlayer, vhue, rand() < 0.1);
      addSeg(xx, busYs[busYs.length - 1], xx, h - margin * 0.35, vlayer, vhue, rand() < 0.1);
      for (ri = 0; ri < busYs.length - 1; ri++) {
        if (rand() < 0.12) continue;
        var y1 = busYs[ri];
        var y2 = busYs[ri + 1];
        var hitV = runsThroughChip(xx, y1, xx, y2);
        if (hitV) {
          var dirV = xx < hitV.x + hitV.w / 2 ? -1 : 1;
          var detX = xx + dirV * 18;
          addPoly(
            [
              [xx, y1],
              [detX, y1 + 12],
              [detX, y2 - 12],
              [xx, y2]
            ],
            vlayer,
            vhue,
            0.1
          );
        } else {
          addSeg(xx, y1, xx, y2, vlayer, vhue, rand() < 0.12);
        }
      }
    }
    for (ri = 0; ri < busYs.length - 1; ri++) {
      for (ci = 0; ci < busXs.length - 1; ci++) {
        if (rand() > 0.2) continue;
        var dx1 = busXs[ci];
        var dy1 = busYs[ri];
        var dx2 = busXs[ci + 1];
        var dy2 = busYs[ri + 1];
        if (runsThroughChip(dx1, dy1, dx2, dy2)) continue;
        addSeg(dx1, dy1, dx2, dy2, 0, rand() > 0.5 ? "cyan" : "magenta", rand() < 0.08);
      }
    }

    function nearestLattice(px, py) {
      var best = [busXs[0] || px, busYs[0] || py];
      var bestD = 1e9;
      var a;
      var b;
      for (a = 0; a < busXs.length; a++) {
        for (b = 0; b < busYs.length; b++) {
          var d = dist(px, py, busXs[a], busYs[b]);
          if (d < bestD) {
            bestD = d;
            best = [busXs[a], busYs[b]];
          }
        }
      }
      return best;
    }

    for (i = 0; i < chips.length; i++) {
      var chip = chips[i];
      if (chip.type === "cap") {
        var capBus = nearestLattice(chip.x + 8, chip.y + 8);
        addPoly(
          chamferRoute(chip.x + 8, chip.y + 8, capBus[0], capBus[1], 8),
          0,
          chip.hue,
          0.18
        );
        continue;
      }
      var anchors = [
        [chip.x + chip.w / 2, chip.y],
        [chip.x + chip.w / 2, chip.y + chip.h],
        [chip.x, chip.y + chip.h / 2],
        [chip.x + chip.w, chip.y + chip.h / 2]
      ];
      var stubs = chip.type === "gpu" ? 4 : 3;
      for (var s = 0; s < stubs; s++) {
        var a = anchors[s];
        var target = nearestLattice(a[0], a[1]);
        addPoly(chamferRoute(a[0], a[1], target[0], target[1], 10), 0, chip.hue, 0.1);
      }
    }

    var nodeMap = {};
    function addNode(x0, y0, segIndex, end) {
      var k = keyOf(x0, y0);
      if (!nodeMap[k]) nodeMap[k] = [];
      nodeMap[k].push({ seg: segIndex, end: end, x: x0, y: y0 });
    }
    for (i = 0; i < segments.length; i++) {
      addNode(segments[i].x1, segments[i].y1, i, 0);
      addNode(segments[i].x2, segments[i].y2, i, 1);
    }

    var viaSeen = {};
    Object.keys(nodeMap).forEach(function (k) {
      var list = nodeMap[k];
      if (list.length < 2) return;
      if (viaSeen[k]) return;
      viaSeen[k] = true;
      var sample = list[0];
      var hue = segments[sample.seg].hue;
      vias.push({
        x: sample.x,
        y: sample.y,
        r: list.length > 3 ? 3.4 : 2.6,
        hue: hue,
        revived: 0,
        heat: 0
      });
    });

    function chipCenter(chip) {
      return [chip.x + chip.w / 2, chip.y + chip.h / 2];
    }

    var coreChips = chips.filter(function (c) {
      return c.type === "gpu" || c.type === "qfp";
    });
    if (!coreChips.length) coreChips = chips.slice(0, 1);
    for (i = 0; i < coreChips.length; i++) {
      var cc = chipCenter(coreChips[i]);
      cores.push({
        x: cc[0],
        y: cc[1],
        hue: coreChips[i].hue,
        chip: coreChips[i],
        cooldown: 0.15 + rand() * 0.5,
        ring: 0
      });
      coreChips[i].revived = 0.35;
    }

    function neighbors(segIndex, fromEnd) {
      var seg = segments[segIndex];
      var x0 = fromEnd === 0 ? seg.x1 : seg.x2;
      var y0 = fromEnd === 0 ? seg.y1 : seg.y2;
      var list = nodeMap[keyOf(x0, y0)] || [];
      var out = [];
      for (var n = 0; n < list.length; n++) {
        if (list[n].seg === segIndex) continue;
        out.push(list[n]);
      }
      return out;
    }

    function nearestSeg(px, py) {
      var best = -1;
      var bestD = 1e9;
      var bestEnd = 0;
      for (var s = 0; s < segments.length; s++) {
        var sg = segments[s];
        var d1 = dist(px, py, sg.x1, sg.y1);
        var d2 = dist(px, py, sg.x2, sg.y2);
        if (d1 < bestD) {
          bestD = d1;
          best = s;
          bestEnd = 0;
        }
        if (d2 < bestD) {
          bestD = d2;
          best = s;
          bestEnd = 1;
        }
      }
      return { seg: best, end: bestEnd, d: bestD };
    }

    var routes = [];
    for (i = 0; i < cores.length; i++) {
      var core = cores[i];
      var near = nearestSeg(core.x, core.y);
      if (near.seg < 0) continue;
      var branches = mobile ? 5 : 8;
      for (var b = 0; b < branches; b++) {
        var path = [];
        var used = {};
        var curSeg = near.seg;
        var curEnd = near.end;
          var guard = 0;
        while (curSeg >= 0 && guard < 28) {
          guard++;
          if (used[curSeg]) break;
          used[curSeg] = true;
          path.push({ seg: curSeg, fromEnd: curEnd });
          var opts = neighbors(curSeg, curEnd === 0 ? 1 : 0);
          if (!opts.length) break;
          var pick = opts[Math.floor(rand() * opts.length)];
          curSeg = pick.seg;
          curEnd = pick.end;
        }
        if (path.length >= 2) {
          routes.push({ steps: path, hue: core.hue, core: i });
        }
      }
    }

    for (i = 0; i < segments.length; i++) {
      var sg0 = segments[i];
      for (var cix = 0; cix < cores.length; cix++) {
        var dCore = Math.min(
          dist(sg0.x1, sg0.y1, cores[cix].x, cores[cix].y),
          dist(sg0.x2, sg0.y2, cores[cix].x, cores[cix].y)
        );
        if (dCore < 140) {
          sg0.revived = Math.max(sg0.revived, 0.42 * (1 - dCore / 140));
        }
      }
    }

    return {
      rand: rand,
      chips: chips,
      segments: segments,
      vias: vias,
      cores: cores,
      routes: routes,
      pulses: [],
      packets: [],
      packetTimer: 0,
      w: w,
      h: h
    };
  }

  function applyStaticRevival() {
    if (!world) return;
    var i;
    for (i = 0; i < world.segments.length; i++) {
      var seg = world.segments[i];
      var midX = (seg.x1 + seg.x2) * 0.5;
      var t = clamp(midX / Math.max(1, world.w), 0, 1);
      seg.revived = 0.15 + t * 0.8;
      seg.heat = 0.25 + t * 0.45;
    }
    for (i = 0; i < world.vias.length; i++) {
      var via = world.vias[i];
      var vt = clamp(via.x / Math.max(1, world.w), 0, 1);
      via.revived = 0.2 + vt * 0.75;
      via.heat = 0.3;
    }
    for (i = 0; i < world.chips.length; i++) {
      var chip = world.chips[i];
      var ct = clamp((chip.x + chip.w / 2) / Math.max(1, world.w), 0, 1);
      chip.revived = 0.2 + ct * 0.75;
      chip.heat = 0.28;
    }
  }

  function paintStatic() {
    if (!staticCtx || !world) return;
    var g = staticCtx;
    g.clearRect(0, 0, cssW, cssH);

    g.strokeStyle = "rgba(38, 43, 64, 0.16)";
    g.lineWidth = 1;
    var step = 48;
    var x;
    var y;
    g.beginPath();
    for (x = 0; x <= cssW; x += step) {
      g.moveTo(x + 0.5, 0);
      g.lineTo(x + 0.5, cssH);
    }
    for (y = 0; y <= cssH; y += step) {
      g.moveTo(0, y + 0.5);
      g.lineTo(cssW, y + 0.5);
    }
    g.stroke();

    var i;
    for (i = 0; i < world.segments.length; i++) {
      drawAgedSegment(g, world.segments[i]);
    }
    for (i = 0; i < world.chips.length; i++) {
      drawChipBody(g, world.chips[i], true);
    }
    for (i = 0; i < world.vias.length; i++) {
      drawVia(g, world.vias[i], true);
    }
  }

  function drawAgedSegment(g, seg) {
    var aged = agedOf(seg.layer);
    var alpha = seg.layer === 1 ? 0.92 : 0.78;
    g.lineCap = "round";
    g.lineJoin = "round";
    g.strokeStyle = rgba(aged, alpha);
    g.lineWidth = seg.layer === 1 ? 1.35 : 1.7;
    g.beginPath();
    if (seg.broken) {
      var mx = (seg.x1 + seg.x2) * 0.5;
      var my = (seg.y1 + seg.y2) * 0.5;
      var dx = seg.x2 - seg.x1;
      var dy = seg.y2 - seg.y1;
      var gap = 0.16;
      g.moveTo(seg.x1, seg.y1);
      g.lineTo(mx - dx * gap, my - dy * gap);
      g.moveTo(mx + dx * gap, my + dy * gap);
      g.lineTo(seg.x2, seg.y2);
    } else {
      g.moveTo(seg.x1, seg.y1);
      g.lineTo(seg.x2, seg.y2);
    }
    g.stroke();

    if (seg.layer === 0) {
      g.strokeStyle = "rgba(92, 70, 50, 0.28)";
      g.lineWidth = 3.2;
      g.beginPath();
      if (seg.broken) {
        var hx = (seg.x1 + seg.x2) * 0.5;
        var hy = (seg.y1 + seg.y2) * 0.5;
        var hdx = seg.x2 - seg.x1;
        var hdy = seg.y2 - seg.y1;
        g.moveTo(seg.x1, seg.y1);
        g.lineTo(hx - hdx * 0.16, hy - hdy * 0.16);
        g.moveTo(hx + hdx * 0.16, hy + hdy * 0.16);
        g.lineTo(seg.x2, seg.y2);
      } else {
        g.moveTo(seg.x1, seg.y1);
        g.lineTo(seg.x2, seg.y2);
      }
      g.stroke();
    }
  }

  function drawChipBody(g, chip, agedPass) {
    var revived = agedPass ? 0 : chip.revived;
    var heat = agedPass ? 0 : chip.heat;
    var neon = neonOf(chip.hue);
    var border = mix(chip.type === "gpu" ? COPPER : SLATE, neon, revived);
    var fill = agedPass ? [8, 12, 28] : mix([8, 12, 28], [10, 18, 40], revived * 0.4);

    g.fillStyle = rgba(fill, agedPass ? 0.92 : 0.55 + revived * 0.2);
    g.strokeStyle = rgba(border, agedPass ? 0.85 : 0.35 + revived * 0.6);
    g.lineWidth = 1.2 + revived * 0.6;

    if (chip.type === "cap") {
      g.beginPath();
      g.arc(chip.x + 8, chip.y + 8, 6.5, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      g.beginPath();
      g.strokeStyle = rgba(mix(COPPER, neon, revived), 0.7);
      g.moveTo(chip.x + 8, chip.y + 2);
      g.lineTo(chip.x + 8, chip.y + 14);
      g.stroke();
      return;
    }

    roundRect(g, chip.x, chip.y, chip.w, chip.h, chip.type === "dip" ? 2 : 4);
    g.fill();
    g.stroke();

    if (chip.type === "dip") {
      g.fillStyle = rgba(MIDNIGHT, 0.9);
      g.beginPath();
      g.arc(chip.x + chip.w / 2, chip.y, 5, 0, Math.PI);
      g.fill();
      var pinN = chip.pins;
      var gap = chip.h / (pinN + 1);
      var p;
      for (p = 1; p <= pinN; p++) {
        var py = chip.y + gap * p;
        var pinCol = mix(COPPER, neon, revived);
        g.fillStyle = rgba(pinCol, 0.55 + revived * 0.4);
        g.fillRect(chip.x - 7, py - 1.6, 7, 3.2);
        g.fillRect(chip.x + chip.w, py - 1.6, 7, 3.2);
      }
      g.fillStyle = rgba(mix(SLATE, neon, revived), 0.8);
      g.beginPath();
      g.arc(chip.x + 8, chip.y + 10, 1.7, 0, Math.PI * 2);
      g.fill();
    } else if (chip.type === "qfp") {
      var qn = chip.pins;
      var q;
      for (q = 0; q < qn; q++) {
        var t = (q + 1) / (qn + 1);
        var pc = rgba(mix(COPPER, neon, revived), 0.6 + revived * 0.35);
        g.fillStyle = pc;
        g.fillRect(chip.x + chip.w * t - 1.3, chip.y - 6, 2.6, 6);
        g.fillRect(chip.x + chip.w * t - 1.3, chip.y + chip.h, 2.6, 6);
        g.fillRect(chip.x - 6, chip.y + chip.h * t - 1.3, 6, 2.6);
        g.fillRect(chip.x + chip.w, chip.y + chip.h * t - 1.3, 6, 2.6);
      }
      g.strokeStyle = rgba(mix(SLATE, neon, revived), 0.55 + revived * 0.4);
      g.strokeRect(chip.x + 10, chip.y + 10, chip.w - 20, chip.h - 20);
    } else if (chip.type === "gpu") {
      g.strokeStyle = rgba(mix(COPPER, neon, revived), 0.5 + revived * 0.45);
      g.strokeRect(chip.x + 12, chip.y + 12, chip.w - 24, chip.h - 24);
      var cols = 6;
      var rows = 6;
      var ix;
      var iy;
      var inner = 22;
      var spanX = chip.w - inner * 2;
      var spanY = chip.h - inner * 2;
      for (iy = 0; iy < rows; iy++) {
        for (ix = 0; ix < cols; ix++) {
          var px = chip.x + inner + (spanX * ix) / (cols - 1);
          var py = chip.y + inner + (spanY * iy) / (rows - 1);
          var local = revived * (0.35 + 0.65 * ((ix + iy) / (cols + rows)));
          var pad = mix(SLATE, ix > 2 ? neon : mix(COPPER, neon, 0.35), local);
          g.fillStyle = rgba(pad, 0.45 + local * 0.5);
          g.fillRect(px - 2.1, py - 2.1, 4.2, 4.2);
        }
      }
      var gp;
      for (gp = 0; gp < 8; gp++) {
        var gt = (gp + 1) / 9;
        g.fillStyle = rgba(mix(COPPER, neon, revived), 0.55 + revived * 0.4);
        g.fillRect(chip.x + chip.w * gt - 1.5, chip.y - 7, 3, 7);
        g.fillRect(chip.x + chip.w * gt - 1.5, chip.y + chip.h, 3, 7);
        g.fillRect(chip.x - 7, chip.y + chip.h * gt - 1.5, 7, 3);
        g.fillRect(chip.x + chip.w, chip.y + chip.h * gt - 1.5, 7, 3);
      }
    }

    if (!agedPass && heat > 0.05) {
      g.strokeStyle = rgba(neon, heat * 0.35);
      g.lineWidth = 4;
      roundRect(g, chip.x - 1, chip.y - 1, chip.w + 2, chip.h + 2, 5);
      g.stroke();
    }
  }

  function drawVia(g, via, agedPass) {
    var revived = agedPass ? 0 : via.revived;
    var heat = agedPass ? 0 : via.heat;
    var neon = neonOf(via.hue);
    var ring = mix(COPPER, neon, revived);
    g.beginPath();
    g.arc(via.x, via.y, via.r + (agedPass ? 0 : heat * 1.4), 0, Math.PI * 2);
    g.fillStyle = rgba(ring, agedPass ? 0.8 : 0.45 + revived * 0.5);
    g.fill();
    g.beginPath();
    g.arc(via.x, via.y, Math.max(1.1, via.r - 1.3), 0, Math.PI * 2);
    g.fillStyle = rgba(MIDNIGHT, 0.95);
    g.fill();
    if (!agedPass && revived > 0.2) {
      g.beginPath();
      g.arc(via.x, via.y, via.r + 3 + heat * 3, 0, Math.PI * 2);
      g.strokeStyle = rgba(neon, 0.12 + heat * 0.35);
      g.lineWidth = 1.2;
      g.stroke();
    }
  }

  function roundRect(g, x, y, w, h, r) {
    var rr = Math.min(r, w / 2, h / 2);
    g.beginPath();
    g.moveTo(x + rr, y);
    g.arcTo(x + w, y, x + w, y + h, rr);
    g.arcTo(x + w, y + h, x, y + h, rr);
    g.arcTo(x, y + h, x, y, rr);
    g.arcTo(x, y, x + w, y, rr);
    g.closePath();
  }

  function reviveAlong(seg, amount) {
    seg.revived = clamp(seg.revived + amount, 0, 1);
    seg.heat = 1;
    seg.broken = seg.revived > 0.55 ? false : seg.broken;
  }

  function heatViaNear(x, y, hue) {
    var i;
    for (i = 0; i < world.vias.length; i++) {
      var v = world.vias[i];
      if (dist(v.x, v.y, x, y) < 8) {
        v.revived = clamp(v.revived + 0.34, 0, 1);
        v.heat = 1;
        v.hue = hue;
      }
    }
  }

  function heatChipNear(x, y) {
    var i;
    for (i = 0; i < world.chips.length; i++) {
      var c = world.chips[i];
      var cx = c.x + c.w / 2;
      var cy = c.y + c.h / 2;
      if (dist(cx, cy, x, y) < Math.max(c.w, c.h) * 0.85) {
        c.revived = clamp(c.revived + 0.18, 0, 1);
        c.heat = Math.max(c.heat, 0.85);
      }
    }
  }

  function spawnPulse(coreIndex) {
    var options = [];
    var i;
    for (i = 0; i < world.routes.length; i++) {
      if (world.routes[i].core === coreIndex) options.push(world.routes[i]);
    }
    if (!options.length) return;
    var route = options[Math.floor(world.rand() * options.length)];
    world.pulses.push({
      steps: route.steps,
      hue: route.hue,
      index: 0,
      u: 0,
      speed: 140 + world.rand() * 90
    });
    world.cores[coreIndex].ring = 1;
  }

  function update(dt) {
    if (!world) return;
    var i;
    for (i = 0; i < world.cores.length; i++) {
      var core = world.cores[i];
      core.cooldown -= dt;
      core.ring = Math.max(0, core.ring - dt * 1.4);
      if (core.cooldown <= 0) {
        spawnPulse(i);
        core.cooldown = 0.7 + world.rand() * 1.1;
      }
      if (core.chip) {
        core.chip.revived = clamp(core.chip.revived + dt * 0.04, 0, 1);
        core.chip.heat = Math.max(core.chip.heat, 0.35 + Math.sin(performance.now() / 400 + i) * 0.15);
      }
    }

    for (i = world.pulses.length - 1; i >= 0; i--) {
      var pulse = world.pulses[i];
      var travel = pulse.speed * dt;
      while (travel > 0 && pulse.index < pulse.steps.length) {
        var step = pulse.steps[pulse.index];
        var seg = world.segments[step.seg];
        var remain = (1 - pulse.u) * seg.len;
        reviveAlong(seg, 0.16);
        var hx = step.fromEnd === 0 ? seg.x1 + (seg.x2 - seg.x1) * pulse.u : seg.x2 + (seg.x1 - seg.x2) * pulse.u;
        var hy = step.fromEnd === 0 ? seg.y1 + (seg.y2 - seg.y1) * pulse.u : seg.y2 + (seg.y1 - seg.y2) * pulse.u;
        heatViaNear(hx, hy, pulse.hue);
        heatChipNear(hx, hy);
        if (travel < remain) {
          pulse.u += travel / seg.len;
          travel = 0;
        } else {
          travel -= remain;
          reviveAlong(seg, 0.4);
          pulse.index++;
          pulse.u = 0;
        }
      }
      if (pulse.index >= pulse.steps.length) world.pulses.splice(i, 1);
    }

    var decayHeat = Math.exp(-dt * 0.55);
    var decayRevive = Math.exp(-dt * 0.018);
    for (i = 0; i < world.segments.length; i++) {
      var s = world.segments[i];
      s.heat *= decayHeat;
      if (s.revived > 0.02) s.revived *= decayRevive;
    }
    for (i = 0; i < world.vias.length; i++) {
      world.vias[i].heat *= decayHeat;
      if (world.vias[i].revived > 0.02) world.vias[i].revived *= decayRevive;
    }
    for (i = 0; i < world.chips.length; i++) {
      world.chips[i].heat *= decayHeat;
      if (world.chips[i].revived > 0.08) {
        world.chips[i].revived = Math.max(0.08, world.chips[i].revived * Math.exp(-dt * 0.01));
      }
    }

    world.packetTimer -= dt;
    if (world.packetTimer <= 0) {
      world.packetTimer = 0.18;
      spawnPacket();
    }
    for (i = world.packets.length - 1; i >= 0; i--) {
      var pk = world.packets[i];
      var pseg = world.segments[pk.seg];
      if (!pseg || pseg.revived < 0.25) {
        world.packets.splice(i, 1);
        continue;
      }
      pk.u += (pk.speed * dt) / pseg.len;
      if (pk.u >= 1) world.packets.splice(i, 1);
    }
    if (world.packets.length > 42) world.packets.splice(0, world.packets.length - 42);
  }

  function spawnPacket() {
    var candidates = [];
    var i;
    for (i = 0; i < world.segments.length; i++) {
      if (world.segments[i].revived > 0.55 && world.segments[i].len > 18) candidates.push(i);
    }
    if (!candidates.length) return;
    var segIndex = candidates[Math.floor(world.rand() * candidates.length)];
    var seg = world.segments[segIndex];
    world.packets.push({
      seg: segIndex,
      u: 0,
      dir: world.rand() > 0.5 ? 1 : -1,
      speed: 46 + world.rand() * 38,
      hue: seg.hue
    });
  }

  function drawFrame() {
    if (!ctx || !world) return;
    ctx.clearRect(0, 0, cssW, cssH);
    ctx.drawImage(staticLayer, 0, 0, cssW, cssH);

    var i;
    for (i = 0; i < world.segments.length; i++) {
      var seg = world.segments[i];
      if (seg.revived < 0.04 && seg.heat < 0.04) continue;
      drawRevivedSegment(seg);
    }
    for (i = 0; i < world.chips.length; i++) {
      if (world.chips[i].revived > 0.05 || world.chips[i].heat > 0.05) {
        drawChipBody(ctx, world.chips[i], false);
      }
    }
    for (i = 0; i < world.vias.length; i++) {
      if (world.vias[i].revived > 0.05 || world.vias[i].heat > 0.05) {
        drawVia(ctx, world.vias[i], false);
      }
    }
    for (i = 0; i < world.cores.length; i++) {
      drawCore(world.cores[i]);
    }
    if (!reduced) {
      for (i = 0; i < world.pulses.length; i++) drawPulse(world.pulses[i]);
      for (i = 0; i < world.packets.length; i++) drawPacket(world.packets[i]);
    }
  }

  function drawRevivedSegment(seg) {
    var neon = neonOf(seg.hue);
    var aged = agedOf(seg.layer);
    var col = mix(aged, neon, clamp(seg.revived, 0, 1));
    var glow = seg.heat * 0.85 + seg.revived * 0.35;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(seg.x1, seg.y1);
    ctx.lineTo(seg.x2, seg.y2);

    if (glow > 0.08) {
      ctx.strokeStyle = rgba(neon, 0.08 + glow * 0.16);
      ctx.lineWidth = 9 + seg.heat * 5;
      ctx.stroke();
      ctx.strokeStyle = rgba(neon, 0.16 + glow * 0.22);
      ctx.lineWidth = 3.4 + seg.heat * 1.6;
      ctx.stroke();
    }
    ctx.strokeStyle = rgba(col, 0.35 + seg.revived * 0.6);
    ctx.lineWidth = 1.5 + seg.revived * 0.7;
    ctx.stroke();

    if (seg.heat > 0.45) {
      ctx.strokeStyle = rgba([241, 245, 249], seg.heat * 0.35);
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  function drawCore(core) {
    var neon = neonOf(core.hue);
    var pulse = reduced ? 0.7 : 0.55 + Math.sin(performance.now() / 320) * 0.25;
    ctx.beginPath();
    ctx.arc(core.x, core.y, 7, 0, Math.PI * 2);
    ctx.fillStyle = rgba(neon, 0.18 + pulse * 0.2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(core.x, core.y, 3.2, 0, Math.PI * 2);
    ctx.fillStyle = rgba(neon, 0.95);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(core.x, core.y, 11 + core.ring * 16, 0, Math.PI * 2);
    ctx.strokeStyle = rgba(neon, 0.25 + core.ring * 0.45);
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }

  function pulsePoint(pulse) {
    if (pulse.index >= pulse.steps.length) return null;
    var step = pulse.steps[pulse.index];
    var seg = world.segments[step.seg];
    var u = pulse.u;
    var x = step.fromEnd === 0 ? seg.x1 + (seg.x2 - seg.x1) * u : seg.x2 + (seg.x1 - seg.x2) * u;
    var y = step.fromEnd === 0 ? seg.y1 + (seg.y2 - seg.y1) * u : seg.y2 + (seg.y1 - seg.y2) * u;
    return { x: x, y: y, seg: seg, step: step };
  }

  function drawPulse(pulse) {
    var pt = pulsePoint(pulse);
    if (!pt) return;
    var neon = neonOf(pulse.hue);
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 7.5, 0, Math.PI * 2);
    ctx.fillStyle = rgba(neon, 0.22);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 3.1, 0, Math.PI * 2);
    ctx.fillStyle = rgba([241, 245, 249], 0.95);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 2.1, 0, Math.PI * 2);
    ctx.fillStyle = rgba(neon, 1);
    ctx.fill();

    var trail = 0.18;
    var step = pt.step;
    var seg = pt.seg;
    var u0 = Math.max(0, pulse.u - trail);
    var x0 = step.fromEnd === 0 ? seg.x1 + (seg.x2 - seg.x1) * u0 : seg.x2 + (seg.x1 - seg.x2) * u0;
    var y0 = step.fromEnd === 0 ? seg.y1 + (seg.y2 - seg.y1) * u0 : seg.y2 + (seg.y1 - seg.y2) * u0;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(pt.x, pt.y);
    ctx.strokeStyle = rgba(neon, 0.85);
    ctx.lineWidth = 2.4;
    ctx.lineCap = "round";
    ctx.stroke();
  }

  function drawPacket(pk) {
    var seg = world.segments[pk.seg];
    var u = pk.dir === 1 ? pk.u : 1 - pk.u;
    var x = seg.x1 + (seg.x2 - seg.x1) * u;
    var y = seg.y1 + (seg.y2 - seg.y1) * u;
    var neon = neonOf(pk.hue);
    var tx = seg.x2 - seg.x1;
    var ty = seg.y2 - seg.y1;
    var len = seg.len || 1;
    var nx = (tx / len) * pk.dir;
    var ny = (ty / len) * pk.dir;
    ctx.beginPath();
    ctx.moveTo(x - nx * 8, y - ny * 8);
    ctx.lineTo(x, y);
    ctx.strokeStyle = rgba(neon, 0.55);
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = rgba(neon, 0.95);
    ctx.fillRect(x - 1.7, y - 1.7, 3.4, 3.4);
    ctx.fillStyle = "rgba(241,245,249,0.9)";
    ctx.fillRect(x - 0.7, y - 0.7, 1.4, 1.4);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mount);
  } else {
    mount();
  }
})();
