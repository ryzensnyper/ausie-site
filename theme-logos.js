/* Static favicon marks derived from each theme's animated logo. */
(function (global) {
  "use strict";

  function faviconSvg(theme) {
    if (theme === "phosphor") {
      return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#030805"/><path d="M38 10 L40 16 L44 20 L49 26 L52 32 L50 38 L47 43 L41 47 L36 46 L32 45 L28 44 L24 43 L18 41 L14 40 L12 36 L12 30 L14 24 L18 20 L24 16 L30 13 L34 14 L36 16 L37 13 Z" fill="none" stroke="#54ff8f" stroke-width="1.8" stroke-linejoin="round"/><path d="M41 48 L44 49 L47 48 L46 53 L43 55 L41 52 Z" fill="none" stroke="#2fd16a" stroke-width="1.4"/><path d="M16 28 H48 M16 34 H48 M16 40 H46" stroke="#54ff8f" stroke-opacity="0.35" stroke-width="0.8"/></svg>';
    }
    if (theme === "orbit") {
      return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#03050c"/><rect x="16" y="16" width="32" height="32" fill="#081428" stroke="#38bdf8" stroke-width="1.8"/><path d="M38 22 L40 26 L44 29 L48 33 L47 38 L43 42 L38 43 L34 42 L30 41 L26 40 L22 38 L21 34 L22 29 L26 26 L31 23 L35 24 Z" fill="#38bdf8" fill-opacity="0.28" stroke="#e8f7ff" stroke-width="1.2"/><path d="M42 50 L45 51 L47 50 L46 54 L43 56 L41 53 Z" fill="#38bdf8" fill-opacity="0.28" stroke="#e8f7ff" stroke-width="1"/><path d="M18 32 A16 16 0 0 1 46 20" fill="none" stroke="#38bdf8" stroke-width="1.4"/><circle cx="46" cy="20" r="2.2" fill="#e8f7ff"/></svg>';
    }
    if (theme === "copper") {
      return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#070c09"/><path d="M38 10 L40 16 L44 20 L49 26 L52 32 L50 38 L47 43 L41 47 L36 46 L32 45 L28 44 L24 43 L18 41 L14 40 L12 36 L12 30 L14 24 L18 20 L24 16 L30 13 L34 14 L36 16 L37 13 Z" fill="#18261e" stroke="#d9863e" stroke-width="1.7" stroke-linejoin="round"/><path d="M41 48 L44 49 L47 48 L46 53 L43 55 L41 52 Z" fill="#18261e" stroke="#d9863e" stroke-width="1.3"/><path d="M32 40 L26 34 L18 34 L14 36" fill="none" stroke="#f59e0b" stroke-width="1.3"/><path d="M32 40 L32 28 L26 20 L26 14" fill="none" stroke="#38bdf8" stroke-width="1.3"/><path d="M32 40 L40 34 L48 34 L50 30" fill="none" stroke="#fbbf24" stroke-width="1.3"/><path d="M32 40 L40 43 L42 48 L43 52" fill="none" stroke="#22d3ee" stroke-width="1.3"/><rect x="29.2" y="37.2" width="5.6" height="5.6" fill="#111b15" stroke="#fbbf24" stroke-width="1.1"/><circle cx="32" cy="40" r="1.3" fill="#34d399"/></svg>';
    }
    if (theme === "tensorfold") {
      return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#06060d"/><polygon points="32,10 46,18 50,32 42,46 32,50 22,46 14,32 18,18" fill="#1a1430" stroke="#5eead4" stroke-width="1.3"/><polygon points="32,18 42,24 44,32 38,40 32,42 26,40 20,32 22,24" fill="#12262a" stroke="#c4b5fd" stroke-width="1.1"/><path d="M26 40 L38 22" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round"/><polygon points="32,50 36,54 32,58 28,54" fill="#14b8a6" stroke="#5eead4" stroke-width="1"/></svg>';
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#05070a"/><path d="M38 10 L40 16 L44 20 L49 26 L52 32 L50 38 L47 43 L41 47 L36 46 L32 45 L28 44 L24 43 L18 41 L14 40 L12 36 L12 30 L14 24 L18 20 L24 16 L30 13 L34 14 L36 16 L37 13 Z" fill="none" stroke="#34ffc3" stroke-width="1.6" stroke-linejoin="round"/><path d="M41 48 L44 49 L47 48 L46 53 L43 55 L41 52 Z" fill="none" stroke="#38e8ff" stroke-width="1.3"/><text x="20" y="28" font-family="ui-monospace, monospace" font-size="7" fill="#16d29b">A</text><text x="30" y="34" font-family="ui-monospace, monospace" font-size="7" fill="#34ffc3">U</text><text x="24" y="42" font-family="ui-monospace, monospace" font-size="7" fill="#10eba8">/</text><circle cx="32" cy="40" r="1.6" fill="#ffffff"/></svg>';
  }

  global.AusieLogos = {
    faviconSvg: faviconSvg
  };
})(window);
