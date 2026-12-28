/* Live AU/SIE theme selector: phosphor, orbit, copper, obsidian. */
(function () {
  "use strict";

  var THEMES = ["phosphor", "orbit", "copper", "obsidian"];
  var LABELS = {
    phosphor: "Phosphor Storm",
    orbit: "Edge Orbit",
    copper: "Copper Revival",
    obsidian: "Obsidian ASCII"
  };
  var COLORS = {
    phosphor: "#040706",
    orbit: "#03050C",
    copper: "#09090B",
    obsidian: "#020308"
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
    if (theme === "obsidian") {
      link.href = "favicon.svg";
      return;
    }
    var svg = window.AusieLogos && AusieLogos.faviconSvg(theme);
    if (!svg) return;
    link.href = "data:image/svg+xml," + encodeURIComponent(svg);
  }

  function setMeta(theme) {
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", COLORS[theme] || COLORS.phosphor);
  }

  function renderLogos(theme) {
    var headerSlot = document.getElementById("header-theme-logo");
    var heroSlot = document.getElementById("hero-theme-logo");
    var footerSlot = document.getElementById("footer-theme-logo");
    if (!window.AusieLogos) return;
    if (theme === "obsidian") {
      if (headerSlot) headerSlot.innerHTML = "";
      if (heroSlot) heroSlot.innerHTML = "";
      if (footerSlot) footerSlot.innerHTML = "";
      return;
    }
    var make = AusieLogos[theme];
    if (!make) return;
    if (headerSlot) headerSlot.innerHTML = make({ caption: false, markOnly: true, uid: "hdr" });
    if (heroSlot) heroSlot.innerHTML = make({ caption: false, markOnly: false, uid: "hero" });
    if (footerSlot) footerSlot.innerHTML = make({ caption: false, markOnly: true, uid: "ftr" });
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
    document.documentElement.setAttribute("data-theme", theme);
    renderLogos(theme);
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
