/* Pick classic vs animal logo per theme load, with ?logo= override. */
(function (global) {
  "use strict";

  var OVERRIDE_ANIMAL = {
    animal: 1,
    koala: 1,
    kangaroo: 1,
    "ascii-kangaroo": 1,
    "kangaroo-ascii": 1,
    "pcb-koala": 1,
    "koala-pcb": 1,
    "crt-kangaroo": 1,
    "kangaroo-crt": 1,
    "orbit-koala": 1,
    "koala-orbit": 1,
    "origami-kangaroo": 1,
    "kangaroo-origami": 1
  };
  var OVERRIDE_CLASSIC = {
    classic: 1,
    map: 1,
    continent: 1,
    original: 1,
    "glyph-matrix": 1,
    pcb: 1,
    crt: 1,
    phoenix: 1,
    origami: 1
  };

  var variant = "classic";
  var chosenTheme = null;

  function currentTheme() {
    return document.documentElement.getAttribute("data-theme") || "phosphor";
  }

  function readOverride() {
    try {
      var raw = new URLSearchParams(location.search).get("logo");
      if (!raw) return null;
      var key = String(raw).toLowerCase();
      if (OVERRIDE_ANIMAL[key]) return "animal";
      if (OVERRIDE_CLASSIC[key]) return "classic";
    } catch (e) {}
    return null;
  }

  function applyDom() {
    document.documentElement.setAttribute("data-logo-variant", variant);
  }

  function choose(theme, fresh) {
    theme = theme || currentTheme();
    var forced = readOverride();
    if (forced) {
      variant = forced;
      chosenTheme = theme;
      applyDom();
      return variant;
    }
    if (!fresh && chosenTheme === theme) {
      applyDom();
      return variant;
    }
    variant = Math.random() < 0.5 ? "classic" : "animal";
    chosenTheme = theme;
    applyDom();
    return variant;
  }

  function chooseFresh(theme) {
    return choose(theme, true);
  }

  choose(currentTheme(), true);

  global.AusieLogoPick = {
    variant: function () { return variant; },
    isAnimal: function () { return variant === "animal"; },
    override: readOverride,
    choose: choose,
    chooseFresh: chooseFresh
  };
})(window);
