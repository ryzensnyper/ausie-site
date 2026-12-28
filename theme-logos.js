/* AU/SIE theme logos — phosphor neural core, orbital slash, copper revival. */
(function (global) {
  "use strict";

  function polyPath(pts) {
    var d = "";
    for (var i = 0; i < pts.length; i++) d += (i ? "L" : "M") + pts[i][0] + "," + pts[i][1];
    return d + "Z";
  }

  function pointInPoly(x, y, poly) {
    var hit = false;
    for (var i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      var yi = poly[i][1];
      var yj = poly[j][1];
      var xi = poly[i][0];
      var xj = poly[j][0];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi + 1e-9) + xi) hit = !hit;
    }
    return hit;
  }

  function mulberry32(a) {
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function hash2(x, y) {
    var h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return h - Math.floor(h);
  }

  function logoPhosphor(opts) {
    opts = opts || {};
    var cap = opts.caption !== false;
    var uid = opts.uid || "ph";
    var markOnly = !!opts.markOnly;
    var w = opts.w || (markOnly ? 220 : 560);
    var h = opts.h || 220;
    var view = markOnly ? "0 0 220 220" : "0 0 560 220";
    var pins = [];
    var x0 = 46, y0 = 34, s = 148, ch = 16;
    var body = "M" + (x0 + ch) + "," + y0 + " H" + (x0 + s - ch) + " L" + (x0 + s) + "," + (y0 + ch) + " V" + (y0 + s - ch) + " L" + (x0 + s - ch) + "," + (y0 + s) + " H" + (x0 + ch) + " L" + x0 + "," + (y0 + s - ch) + " V" + (y0 + ch) + " Z";

    function pinRow(side) {
      var n = 9;
      for (var i = 0; i < n; i++) {
        var t = (i + 0.5) / n;
        var px, py, px2, py2;
        if (side === "top") { px = x0 + 18 + t * (s - 36); py = y0 - 14; px2 = px; py2 = y0 - 26; }
        if (side === "bottom") { px = x0 + 18 + t * (s - 36); py = y0 + s + 14; px2 = px; py2 = y0 + s + 26; }
        if (side === "left") { py = y0 + 18 + t * (s - 36); px = x0 - 14; py2 = py; px2 = x0 - 26; }
        if (side === "right") { py = y0 + 18 + t * (s - 36); px = x0 + s + 14; py2 = py; px2 = x0 + s + 26; }
        var energy = 0.15;
        if (side === "left") energy = 0.12 + t * 0.15;
        if (side === "top") energy = 0.18 + t * 0.45;
        if (side === "bottom") energy = 0.22 + t * 0.55;
        if (side === "right") energy = 0.62 + t * 0.38;
        var col = energy > 0.7 ? "#00FF88" : energy > 0.4 ? "#19C978" : "#3E8F6C";
        var op = 0.55 + energy * 0.45;
        var r = energy > 0.65 ? 2.5 : 2.05;
        pins.push('<circle cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" r="' + r + '" fill="' + col + '" opacity="' + op.toFixed(2) + '"/>');
        pins.push('<circle cx="' + px2.toFixed(1) + '" cy="' + py2.toFixed(1) + '" r="' + (r * 0.72).toFixed(2) + '" fill="' + col + '" opacity="' + (op * 0.55).toFixed(2) + '"/>');
        if (energy > 0.55) {
          var ex, ey;
          if (side === "top") { ex = px; ey = y0; }
          if (side === "bottom") { ex = px; ey = y0 + s; }
          if (side === "left") { ex = x0; ey = py; }
          if (side === "right") { ex = x0 + s; ey = py; }
          pins.push('<line x1="' + px.toFixed(1) + '" y1="' + py.toFixed(1) + '" x2="' + ex.toFixed(1) + '" y2="' + ey.toFixed(1) + '" stroke="#00FF88" stroke-width="1.1" opacity="' + (0.35 + energy * 0.4).toFixed(2) + '"/>');
        }
      }
    }
    ["top", "bottom", "left", "right"].forEach(pinRow);

    var nodes = [
      [78, 78], [104, 70], [132, 80], [150, 104],
      [86, 108], [116, 100], [140, 122],
      [74, 136], [102, 132], [124, 146], [148, 140],
      [112, 118]
    ];
    var edges = [
      [0, 1], [1, 2], [2, 3], [0, 4], [1, 5], [2, 5], [3, 6], [4, 5], [5, 6],
      [4, 7], [5, 8], [5, 11], [6, 10], [7, 8], [8, 9], [9, 10], [8, 11], [11, 6], [11, 9], [2, 6], [0, 5]
    ];
    var lattice = "";
    edges.forEach(function (pair, i) {
      var a = nodes[pair[0]], b = nodes[pair[1]];
      var mx = (i % 2 === 0) ? b[0] : a[0];
      var my = (i % 2 === 0) ? a[1] : b[1];
      lattice += '<path d="M' + a[0] + "," + a[1] + " L" + mx + "," + my + " L" + b[0] + "," + b[1] + '" fill="none" stroke="#00FF88" stroke-width="1.35" stroke-linejoin="round" opacity="0.9"/>';
    });
    nodes.forEach(function (pt, i) {
      var core = i === 11 || i === 5;
      lattice += '<circle class="logo-node' + (core ? " logo-node-core" : "") + '" cx="' + pt[0] + '" cy="' + pt[1] + '" r="' + (core ? 4.2 : 2.6) + '" fill="' + (core ? "#E9FFF5" : "#00FF88") + '"/>';
      if (core) lattice += '<circle class="logo-node-ring" cx="' + pt[0] + '" cy="' + pt[1] + '" r="8" fill="none" stroke="#00FF88" stroke-width="1" opacity="0.55"/>';
    });

    var word = markOnly ? "" : '<g font-family="Space Grotesk, Geist, sans-serif" font-weight="600"><text x="236" y="128" font-size="78" letter-spacing="-2.5" fill="#F3FAF7">AU</text><text x="338" y="128" font-size="78" letter-spacing="-1" fill="#00FF88">/</text><text x="372" y="128" font-size="78" letter-spacing="-2.5" fill="#F3FAF7">SIE</text></g>' +
      (cap ? '<text x="238" y="162" font-family="Geist Mono, IBM Plex Mono, monospace" font-size="13" letter-spacing="3.2" fill="#7DDBB0">SILICON  ·  NEURAL CORE</text>' : "");

    return '<svg class="theme-svg logo-phosphor" xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" viewBox="' + view + '" fill="none" aria-hidden="true">' +
      "<defs>" +
      '<filter id="g1-' + uid + '" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="3.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
      '<radialGradient id="coreGlow-' + uid + '" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#00FF88" stop-opacity="0.38"/><stop offset="70%" stop-color="#00FF88" stop-opacity="0.06"/><stop offset="100%" stop-color="#00FF88" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="dieFill-' + uid + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#07140F"/><stop offset="100%" stop-color="#04110C"/></linearGradient>' +
      "</defs>" +
      '<circle class="logo-glow" cx="120" cy="108" r="78" fill="url(#coreGlow-' + uid + ')"/>' +
      pins.join("") +
      '<path d="' + body + '" fill="url(#dieFill-' + uid + ')" stroke="#0E6B48" stroke-width="1.6"/>' +
      '<path d="M' + (x0 + ch + 6) + "," + (y0 + 7) + " H" + (x0 + s - ch - 6) + '" stroke="#00FF88" stroke-width="1" opacity="0.25"/>' +
      '<rect x="66" y="54" width="108" height="108" rx="3" fill="#03100B" stroke="#00FF88" stroke-opacity="0.55" stroke-width="1.2"/>' +
      '<g class="logo-lattice" filter="url(#g1-' + uid + ')">' + lattice + "</g>" +
      word +
      "</svg>";
  }

  function logoOrbit(opts) {
    opts = opts || {};
    var cap = opts.caption !== false;
    var uid = opts.uid || "or";
    var markOnly = !!opts.markOnly;
    var w = opts.w || (markOnly ? 230 : 560);
    var h = opts.h || 220;
    var view = markOnly ? "0 0 230 220" : "0 0 560 220";
    var cx = 118, cy = 110;
    var dots = [];
    var N = 78;
    var rx = 86, ry = 40;
    var rot = -28 * Math.PI / 180;
    var cos = Math.cos(rot), sin = Math.sin(rot);
    var i;
    for (i = 0; i < N; i++) {
      var a = (i / N) * Math.PI * 2;
      var deg = (a * 180 / Math.PI + 360) % 360;
      if (deg > 18 && deg < 62) continue;
      if (deg > 205 && deg < 228) continue;
      var ex = Math.cos(a) * rx;
      var ey = Math.sin(a) * ry;
      var x = cx + ex * cos - ey * sin;
      var y = cy + ex * sin + ey * cos;
      var bright = (deg > 250 || deg < 16) ? 1 : 0.55;
      var r = (1.35 + bright * 1.15) * (markOnly ? 1.85 : 1);
      var col = bright > 0.8 ? "#E8F7FF" : (i % 3 === 0 ? "#38BDF8" : "#2563EB");
      dots.push('<circle cx="' + x.toFixed(2) + '" cy="' + y.toFixed(2) + '" r="' + r.toFixed(2) + '" fill="' + col + '" opacity="' + (0.45 + bright * 0.5).toFixed(2) + '"/>');
    }
    for (i = 0; i < 46; i++) {
      a = (i / 46) * Math.PI * 2 + 0.08;
      deg = (a * 180 / Math.PI + 360) % 360;
      if (deg > 10 && deg < 70) continue;
      ex = Math.cos(a) * 102;
      ey = Math.sin(a) * 50;
      x = cx + ex * cos - ey * sin;
      y = cy + ex * sin + ey * cos;
      dots.push('<circle cx="' + x.toFixed(2) + '" cy="' + y.toFixed(2) + '" r="' + (markOnly ? 2.1 : 1.15) + '" fill="#38BDF8" opacity="0.38"/>');
    }
    var slash = "M132,42 L150,42 L104,178 L86,178 Z";
    var word = markOnly ? "" : '<g font-family="Space Grotesk, Geist, sans-serif" font-weight="600"><text x="236" y="128" font-size="78" letter-spacing="-2.5" fill="#F8FAFC">AU</text><text x="338" y="128" font-size="78" fill="#38BDF8">/</text><text x="372" y="128" font-size="78" letter-spacing="-2.5" fill="#F8FAFC">SIE</text></g>' +
      (cap ? '<text x="238" y="162" font-family="Geist Mono, IBM Plex Mono, monospace" font-size="13" letter-spacing="3.2" fill="#7DD3FC">EDGE  ·  ORBITAL SLASH</text>' : "");

    return '<svg class="theme-svg logo-orbit" xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" viewBox="' + view + '" fill="none" aria-hidden="true">' +
      "<defs>" +
      '<filter id="g2-' + uid + '" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
      '<linearGradient id="slashGrad-' + uid + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#F8FAFC"/><stop offset="45%" stop-color="#7DD3FC"/><stop offset="100%" stop-color="#2563EB"/></linearGradient>' +
      '<radialGradient id="orbGlow-' + uid + '" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#2563EB" stop-opacity="0.42"/><stop offset="60%" stop-color="#38BDF8" stop-opacity="0.08"/><stop offset="100%" stop-color="#03050C" stop-opacity="0"/></radialGradient>' +
      "</defs>" +
      '<circle class="logo-glow" cx="' + cx + '" cy="' + cy + '" r="92" fill="url(#orbGlow-' + uid + ')"/>' +
      '<g class="logo-orbit-dots" style="transform-origin:' + cx + "px " + cy + 'px">' + dots.join("") + "</g>" +
      '<g class="logo-slash" filter="url(#g2-' + uid + ')"><path d="' + slash + '" fill="url(#slashGrad-' + uid + ')"/></g>' +
      '<path d="M136,50 L146,50 L104,170 L94,170 Z" fill="#F8FAFC" opacity="0.55"/>' +
      word +
      "</svg>";
  }

  function logoCopper(opts) {
    opts = opts || {};
    var cap = opts.caption !== false;
    var uid = opts.uid || "cu";
    var markOnly = !!opts.markOnly;
    var data = global.OUTLINE;
    if (!data) return "";
    var main = data.main, tas = data.tas;
    var dMain = polyPath(main);
    var dTas = polyPath(tas);
    var scanX = 545;
    var traces = "";
    var rnd = mulberry32(7);
    var i;
    for (i = 0; i < 46; i++) {
      var x = 40 + rnd() * 500;
      var y = 40 + rnd() * 820;
      if (!pointInPoly(x, y, main)) continue;
      var len = 40 + rnd() * 150;
      var horiz = rnd() > 0.45;
      var x2 = horiz ? Math.min(scanX - 8, x + len) : x;
      var y2 = horiz ? y : y + (rnd() > 0.5 ? len : -len);
      if (x > scanX - 10) continue;
      traces += '<path d="M' + x.toFixed(1) + "," + y.toFixed(1) + " L" + x2.toFixed(1) + "," + y2.toFixed(1) + '" stroke="#D97706" stroke-width="2.2" fill="none" opacity="0.85"/>';
      if (rnd() > 0.4) {
        var y3 = y2 + (rnd() > 0.5 ? 28 + rnd() * 50 : -(28 + rnd() * 50));
        traces += '<path d="M' + x2.toFixed(1) + "," + y2.toFixed(1) + " L" + x2.toFixed(1) + "," + y3.toFixed(1) + '" stroke="#F59E0B" stroke-width="2" fill="none" opacity="0.8"/>';
        traces += '<circle cx="' + x2.toFixed(1) + '" cy="' + y3.toFixed(1) + '" r="3.4" fill="#F59E0B"/>';
      }
      traces += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="3.1" fill="#FBBF24" opacity="0.9"/>';
    }

    var glyphs = ["·", ":", "+", "*", "/", "#", "0", "1"];
    var gtxt = "";
    var step = 22;
    for (y = 18; y < 900; y += step) {
      for (x = scanX + 8; x < 990; x += step) {
        var inMain = pointInPoly(x, y, main);
        var inTas = pointInPoly(x, y, tas);
        if (!inMain && !inTas) continue;
        var gi = Math.floor(hash2(x * 0.1, y * 0.1) * glyphs.length);
        var ch = glyphs[gi];
        var op = 0.55 + hash2(y, x) * 0.45;
        gtxt += '<text x="' + x + '" y="' + y + '" font-family="Geist Mono, IBM Plex Mono, monospace" font-size="15" fill="#2DD4BF" opacity="' + op.toFixed(2) + '" text-anchor="middle">' + ch + "</text>";
      }
    }
    var nodes = "";
    var rnd2 = mulberry32(21);
    var placed = [];
    for (var k = 0; k < 28; k++) {
      x = scanX + 20 + rnd2() * 400;
      y = 50 + rnd2() * 700;
      if (!pointInPoly(x, y, main) && !pointInPoly(x, y, tas)) continue;
      placed.push([x, y]);
    }
    for (i = 0; i < placed.length; i++) {
      var best = -1, bd = 1e9;
      for (var j = 0; j < placed.length; j++) if (j !== i) {
        var d = Math.hypot(placed[i][0] - placed[j][0], placed[i][1] - placed[j][1]);
        if (d < bd) { bd = d; best = j; }
      }
      if (best >= 0 && bd < 160) {
        nodes += '<line x1="' + placed[i][0].toFixed(1) + '" y1="' + placed[i][1].toFixed(1) + '" x2="' + placed[best][0].toFixed(1) + '" y2="' + placed[best][1].toFixed(1) + '" stroke="#5EEAD4" stroke-width="1.4" opacity="0.7"/>';
      }
      nodes += '<circle cx="' + placed[i][0].toFixed(1) + '" cy="' + placed[i][1].toFixed(1) + '" r="4" fill="#99F6E4"/>';
    }

    var w = opts.w || (markOnly ? 260 : 620);
    var h = opts.h || (markOnly ? 240 : 240);
    var view = markOnly ? "0 0 260 250" : "0 0 680 250";
    var word = markOnly ? "" : '<g font-family="Space Grotesk, Geist, sans-serif" font-weight="600"><text x="286" y="142" font-size="74" letter-spacing="-2.4" fill="#FAFAFA">AU</text><text x="384" y="142" font-size="74" fill="#14B8A6">/</text><text x="416" y="142" font-size="74" letter-spacing="-2.4" fill="#FAFAFA">SIE</text></g>' +
      (cap ? '<text x="288" y="176" font-family="Geist Mono, IBM Plex Mono, monospace" font-size="13" letter-spacing="2.6" fill="#F59E0B">COPPER</text><text x="372" y="176" font-family="Geist Mono, IBM Plex Mono, monospace" font-size="13" letter-spacing="2.6" fill="#5EEAD4">→  SILICON</text>' : "");

    return '<svg class="theme-svg logo-copper" xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" viewBox="' + view + '" fill="none" aria-hidden="true">' +
      "<defs>" +
      '<clipPath id="ausAll-' + uid + '"><path d="' + dMain + '"/><path d="' + dTas + '"/></clipPath>' +
      '<clipPath id="leftHalf-' + uid + '"><rect x="0" y="0" width="' + scanX + '" height="920"/></clipPath>' +
      '<clipPath id="rightHalf-' + uid + '"><rect x="' + scanX + '" y="0" width="500" height="920"/></clipPath>' +
      '<linearGradient id="beam-' + uid + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#F59E0B" stop-opacity="0"/><stop offset="18%" stop-color="#FDE68A"/><stop offset="55%" stop-color="#5EEAD4"/><stop offset="100%" stop-color="#14B8A6" stop-opacity="0"/></linearGradient>' +
      '<filter id="beamGlow-' + uid + '" x="-80%" y="-10%" width="260%" height="120%"><feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
      '<linearGradient id="leftFill-' + uid + '" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#3A2508"/><stop offset="100%" stop-color="#1A1408"/></linearGradient>' +
      '<linearGradient id="rightFill-' + uid + '" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#062E2A"/><stop offset="100%" stop-color="#04221F"/></linearGradient>' +
      "</defs>" +
      '<g transform="translate(6,8) scale(0.248)">' +
      '<g clip-path="url(#leftHalf-' + uid + ')">' +
      '<path d="' + dMain + '" fill="url(#leftFill-' + uid + ')" stroke="#D97706" stroke-width="5"/>' +
      '<g clip-path="url(#ausAll-' + uid + ')">' + traces + "</g></g>" +
      '<g clip-path="url(#rightHalf-' + uid + ')">' +
      '<path d="' + dMain + '" fill="url(#rightFill-' + uid + ')" stroke="#14B8A6" stroke-width="5"/>' +
      '<path d="' + dTas + '" fill="#042824" stroke="#5EEAD4" stroke-width="8"/>' +
      '<g clip-path="url(#ausAll-' + uid + ')">' + gtxt + nodes + "</g></g>" +
      '<g class="logo-scan" filter="url(#beamGlow-' + uid + ')">' +
      '<rect x="' + (scanX - 3) + '" y="20" width="6" height="880" fill="url(#beam-' + uid + ')"/>' +
      "</g>" +
      '<rect class="logo-scan-core" x="' + (scanX - 1.2) + '" y="40" width="2.4" height="840" fill="#F8FFFC" opacity="0.9"/>' +
      "</g>" +
      word +
      "</svg>";
  }

  function faviconSvg(theme) {
    if (theme === "phosphor") {
      return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#040706"/><rect x="16" y="16" width="32" height="32" rx="4" fill="#07140F" stroke="#00FF88" stroke-width="2"/><circle cx="32" cy="32" r="5" fill="#00FF88"/><circle cx="22" cy="24" r="2" fill="#19C978"/><circle cx="42" cy="24" r="2" fill="#00FF88"/><circle cx="22" cy="40" r="2" fill="#3E8F6C"/><circle cx="42" cy="40" r="2" fill="#00FF88"/></svg>';
    }
    if (theme === "orbit") {
      return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#03050C"/><ellipse cx="32" cy="32" rx="22" ry="10" fill="none" stroke="#38BDF8" stroke-width="1.6" transform="rotate(-28 32 32)"/><path d="M36 14 L42 14 L28 50 L22 50 Z" fill="#7DD3FC"/></svg>';
    }
    if (theme === "copper") {
      return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#09090B"/><path d="M18 22 L28 16 L40 18 L48 28 L46 40 L34 48 L22 44 L16 34 Z" fill="#1A1408" stroke="#D97706" stroke-width="1.6"/><path d="M34 18 L46 28 L44 40 L34 46 Z" fill="#042824" stroke="#14B8A6" stroke-width="1.4"/><rect x="32.4" y="16" width="1.6" height="32" fill="#FDE68A"/></svg>';
    }
    return "";
  }

  global.AusieLogos = {
    phosphor: logoPhosphor,
    orbit: logoOrbit,
    copper: logoCopper,
    faviconSvg: faviconSvg
  };
})(window);
