/* Live AU/SIE theme selector: phosphor, orbit, copper, obsidian, tensorfold. */
(function () {
  "use strict";

  var THEMES = ["phosphor", "orbit", "copper", "obsidian", "tensorfold"];
  var COLORS = {
    phosphor: "#040706",
    orbit: "#03050C",
    copper: "#09090B",
    obsidian: "#020308",
    tensorfold: "#06060d"
  };

  function allowed(name) {
    return THEMES.indexOf(name) !== -1;
  }

  function readTheme() {
    var htmlTheme = document.documentElement.getAttribute("data-theme");
    if (allowed(htmlTheme)) return htmlTheme;
    return "phosphor";
  }

  function persist(theme) {
    try { localStorage.setItem("ausie_theme", theme); } catch (e) {}
    try {
      var url = new URL(window.location.href);
      url.searchParams.set("theme", theme);
      history.replaceState(null, "", url.pathname + url.search + url.hash);
    } catch (e2) {}
  }

  function setFavicon(theme) {
    var link = document.getElementById("favicon");
    if (!link) return;
    var variant = window.AusieLogoPick ? AusieLogoPick.variant() : "classic";
    var svg = window.AusieLogos && AusieLogos.faviconSvg(theme, variant);
    if (!svg) return;
    link.href = "data:image/svg+xml," + encodeURIComponent(svg);
  }

  function setMeta(theme) {
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", COLORS[theme] || COLORS.phosphor);
  }

  function syncButtons(theme) {
    var buttons = document.querySelectorAll("[data-theme-set]");
    for (var i = 0; i < buttons.length; i++) {
      var on = buttons[i].getAttribute("data-theme-set") === theme;
      buttons[i].setAttribute("aria-pressed", on ? "true" : "false");
      buttons[i].classList.toggle("is-active", on);
    }
  }

  function apply(theme, save) {
    if (!allowed(theme)) theme = "phosphor";
    var prev = document.documentElement.getAttribute("data-theme");
    document.documentElement.setAttribute("data-theme", theme);
    if (window.AusieLogoPick) {
      if (save && prev && prev !== theme) AusieLogoPick.chooseFresh(theme);
      else AusieLogoPick.choose(theme);
    }
    setFavicon(theme);
    setMeta(theme);
    syncButtons(theme);
    if (save) persist(theme);
    window.dispatchEvent(new CustomEvent("ausie-theme", { detail: { theme: theme } }));
  }

  function bind() {
    var group = document.querySelector(".theme-switch");
    if (group) {
      group.addEventListener("click", function (ev) {
        var btn = ev.target.closest("[data-theme-set]");
        if (!btn) return;
        apply(btn.getAttribute("data-theme-set"), true);
      });
    }
    apply(readTheme(), true);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bind);
  else bind();
})();
