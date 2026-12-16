(function () {
  var KEY = "kinetic-theme";
  var MODE_KEY = "kinetic-mode";
  var THEMES = ["gentler", "kinetic", "things"];
  var root = document.documentElement;
  var media = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;

  function read(key) {
    try {
      return localStorage.getItem(key);
    } catch (e) {
      return null;
    }
  }

  function write(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (e) {}
  }

  var saved = read(KEY);
  var current = THEMES.indexOf(saved) !== -1 ? saved : "gentler";
  var savedMode = read(MODE_KEY);
  var mode =
    savedMode === "dark" || savedMode === "light"
      ? savedMode
      : media && media.matches
        ? "dark"
        : "light";

  root.dataset.theme = current;
  root.dataset.mode = mode;

  if (media && media.addEventListener) {
    media.addEventListener("change", function (e) {
      if (read(MODE_KEY)) return;
      mode = e.matches ? "dark" : "light";
      root.dataset.mode = mode;
      markMode();
    });
  }

  function markActive() {
    document.querySelectorAll("[data-theme-option]").forEach(function (btn) {
      var on = btn.dataset.themeOption === current;
      btn.classList.toggle("active", on);
      btn.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }

  var ICONS =
    '<svg class="mode-icon mode-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>' +
    '<svg class="mode-icon mode-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></svg>';

  var PAGE_NAMES = {
    "index.html": "Home",
    "builder.html": "Library",
    "routines.html": "Routines",
    "premade.html": "Weekly program",
    "plans.html": "Archive",
  };

  function pageFile(path) {
    var file = path.split("/").pop();
    return file === "" ? "index.html" : file;
  }

  function markMode() {
    document.querySelectorAll("[data-mode-toggle]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", mode === "dark" ? "true" : "false");
      btn.title = mode === "dark" ? "Switch to light mode" : "Switch to dark mode";
    });
  }

  function wireBack() {
    var back = document.querySelector(".back-btn");
    if (!back || !document.referrer) return;
    var from;
    try {
      from = new URL(document.referrer);
    } catch (e) {
      return;
    }
    if (from.origin !== location.origin) return;
    var file = pageFile(from.pathname);
    var name = PAGE_NAMES[file];
    if (!name || file === pageFile(location.pathname)) return;
    back.href = file;
    back.setAttribute("aria-label", "Back to " + name);
    back.title = "Back to " + name;
    back.addEventListener("click", function (e) {
      if (history.length < 2) return;
      e.preventDefault();
      history.back();
    });
  }

  function setTheme(name) {
    current = name;
    root.dataset.theme = name;
    write(KEY, name);
    markActive();
  }

  function toggleMode() {
    mode = mode === "dark" ? "light" : "dark";
    root.dataset.mode = mode;
    write(MODE_KEY, mode);
    markMode();
  }

  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll("[data-theme-option]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        setTheme(btn.dataset.themeOption);
      });
    });
    document.querySelectorAll("[data-mode-toggle]").forEach(function (btn) {
      if (!btn.querySelector(".mode-icon")) btn.innerHTML = ICONS;
      btn.addEventListener("click", toggleMode);
    });
    wireBack();
    markActive();
    markMode();
  });
})();
