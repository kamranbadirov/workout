(function () {
  function escapeAttr(s) {
    return String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  }

  window.videoUrl = function (name) {
    var pinned = window.VIDEOS && window.VIDEOS[name];
    if (pinned) return pinned;
    return "https://www.youtube.com/results?search_query=" + encodeURIComponent(name + " exercise form");
  };

  var PEEK_ICON =
    '<svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true" fill="none" stroke="currentColor"' +
    ' stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' +
    '<circle cx="8" cy="3" r="1.7"/><path d="M8 5.2v5M3.5 7.2 8 6.4l4.5.8M8 10.2l-2.6 4.2M8 10.2l2.6 4.2"/></svg>';

  window.exercisePeek = function (name) {
    return (
      '<button type="button" class="ex-peek" data-name="' + escapeAttr(name) + '"' +
      ' onclick="event.stopPropagation();openExerciseCard(this)"' +
      ' aria-label="Show how to do ' + escapeAttr(name) + '" title="Show the start and end positions">' +
      PEEK_ICON + "</button>"
    );
  };

  window.videoLink = function (name) {
    return (
      '<span class="ex-links">' +
      window.exercisePeek(name) +
      '<a class="ex-video" href="' + escapeAttr(window.videoUrl(name)) + '" target="_blank" rel="noopener"' +
      ' onclick="event.stopPropagation()" aria-label="Watch ' + escapeAttr(name) + ' on YouTube" title="Watch on YouTube">▶</a></span>'
    );
  };

  window.cueFor = function (name, own) {
    if (own) return own;
    return (window.CUES && window.CUES[name]) || "";
  };

  var imageIndex = null;

  function imageEntry(name) {
    var map = window.EXERCISE_IMAGES || {};
    if (map[name]) return map[name];
    if (!imageIndex) {
      imageIndex = {};
      Object.keys(map).forEach(function (key) {
        imageIndex[key.toLowerCase()] = map[key];
      });
    }
    return imageIndex[String(name).toLowerCase()] || null;
  }

  window.exerciseVisual = function (name) {
    var entry = imageEntry(name);
    if (!entry) return null;
    if (typeof entry === "string") {
      var base = (window.EXERCISE_IMAGE_BASE || "") + entry + "/";
      return { kind: "photo", start: base + "0.jpg", end: base + "1.jpg" };
    }
    if (entry.photo) {
      return { kind: "photo", start: entry.photo, end: entry.end || null, credit: entry.credit || null };
    }
    if (entry.svg && entry.svg.start && entry.svg.end) {
      return { kind: "svg", viewBox: entry.svg.viewBox || "0 0 100 100", start: entry.svg.start, end: entry.svg.end };
    }
    return null;
  };

  var card = null;

  function frameHtml(visual, which, label) {
    var inner =
      visual.kind === "photo"
        ? '<img src="' + escapeAttr(visual[which]) + '" alt="' + label + ' position" loading="lazy" decoding="async" />'
        : '<svg class="ex-card-drawing" viewBox="' + escapeAttr(visual.viewBox) + '" role="img" aria-label="' + label +
          ' position">' + visual[which] + "</svg>";
    return '<figure class="ex-card-frame ex-card-' + visual.kind + '">' + inner + "<figcaption>" + label + "</figcaption></figure>";
  }

  function singleFrameHtml(visual) {
    return (
      '<figure class="ex-card-frame ex-card-photo ex-card-frame-wide"><img src="' + escapeAttr(visual.start) +
      '" alt="The exercise" loading="lazy" decoding="async" /></figure>'
    );
  }

  function framesHtml(visual) {
    if (!visual) return "";
    var frames = visual.kind === "photo" && !visual.end ? singleFrameHtml(visual) : frameHtml(visual, "start", "Start") + frameHtml(visual, "end", "End");
    return '<div class="ex-card-frames">' + frames + "</div>" + creditHtml(visual.credit);
  }

  function creditHtml(credit) {
    if (!credit) return "";
    var who = credit.link
      ? '<a href="' + escapeAttr(credit.link) + '" target="_blank" rel="noopener">' + escapeAttr(credit.by) + "</a>"
      : escapeAttr(credit.by);
    return '<p class="ex-card-credit">Image: ' + who + (credit.license ? ", " + escapeAttr(credit.license) : "") + "</p>";
  }

  function buildCard() {
    card = document.createElement("dialog");
    card.className = "ex-card";
    card.setAttribute("aria-labelledby", "ex-card-title");
    card.addEventListener("click", function (e) {
      if (e.target === card || e.target.closest(".ex-card-close")) card.close();
    });
    document.body.appendChild(card);
  }

  function cueNear(button, name) {
    var row = button.closest(".ex, .plan-row");
    var own = row && row.querySelector(".ex-notes, .plan-row-note");
    var text = own ? own.textContent.trim() : "";
    return text || window.cueFor(name);
  }

  window.openExerciseCard = function (button) {
    var name = button.getAttribute("data-name") || "";
    var visual = window.exerciseVisual(name);
    var cue = cueNear(button, name);
    if (!card) buildCard();
    card.innerHTML =
      '<div class="ex-card-body">' +
      '<div class="ex-card-head"><h2 class="ex-card-title" id="ex-card-title"></h2>' +
      '<button type="button" class="ex-card-close" aria-label="Close">×</button></div>' +
      framesHtml(visual) +
      '<p class="ex-card-cue"></p>' +
      '<a class="ex-card-video" href="' + escapeAttr(window.videoUrl(name)) + '" target="_blank" rel="noopener">▶ Watch on YouTube</a>' +
      "</div>";
    card.querySelector(".ex-card-title").textContent = name;
    var cueEl = card.querySelector(".ex-card-cue");
    if (cue) cueEl.textContent = cue;
    else cueEl.remove();
    card.querySelectorAll(".ex-card-frame img").forEach(function (img) {
      img.addEventListener("error", function () {
        var frames = card.querySelector(".ex-card-frames");
        var credit = card.querySelector(".ex-card-credit");
        if (frames) frames.remove();
        if (credit) credit.remove();
      });
    });
    card.showModal();
    card.querySelector(".ex-card-close").focus();
  };

  var TIMER_KEY = "kinetic-timer";
  var timer = { running: false, startedAt: 0, banked: 0 };
  var tickHandle = null;

  function loadTimer() {
    try {
      var t = JSON.parse(localStorage.getItem(TIMER_KEY) || "null");
      if (t && typeof t.banked === "number") timer = t;
    } catch (e) {}
  }

  function saveTimer() {
    try {
      localStorage.setItem(TIMER_KEY, JSON.stringify(timer));
    } catch (e) {}
  }

  function elapsed() {
    return timer.banked + (timer.running ? Date.now() - timer.startedAt : 0);
  }

  function format(ms) {
    var total = Math.floor(ms / 1000);
    var m = Math.floor(total / 60);
    var s = total % 60;
    return m + ":" + String(s).padStart(2, "0");
  }

  function paint() {
    var time = document.getElementById("timer-time");
    var toggle = document.getElementById("timer-toggle");
    if (!time || !toggle) return;
    time.textContent = format(elapsed());
    toggle.textContent = timer.running ? "Pause" : elapsed() > 0 ? "Resume" : "Start";
    toggle.setAttribute("aria-pressed", timer.running ? "true" : "false");
  }

  function run() {
    clearInterval(tickHandle);
    tickHandle = timer.running ? setInterval(paint, 250) : null;
    paint();
  }

  function toggleTimer() {
    if (timer.running) {
      timer.banked = elapsed();
      timer.running = false;
    } else {
      timer.startedAt = Date.now();
      timer.running = true;
    }
    saveTimer();
    run();
  }

  function resetTimer() {
    timer = { running: false, startedAt: 0, banked: 0 };
    saveTimer();
    run();
  }

  function mountTimer() {
    if (document.body.hasAttribute("data-no-timer")) return;
    var bar = document.createElement("div");
    bar.className = "timer-bar";
    bar.setAttribute("role", "timer");
    bar.innerHTML =
      '<span class="timer-time" id="timer-time">0:00</span>' +
      '<button type="button" class="timer-btn timer-main" id="timer-toggle">Start</button>' +
      '<button type="button" class="timer-btn" id="timer-reset">Reset</button>';
    document.body.appendChild(bar);
    document.body.classList.add("has-timer");
    document.getElementById("timer-toggle").addEventListener("click", toggleTimer);
    document.getElementById("timer-reset").addEventListener("click", resetTimer);
    loadTimer();
    run();
  }

  window.addEventListener("storage", function (e) {
    if (e.key !== TIMER_KEY) return;
    loadTimer();
    run();
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountTimer);
  } else {
    mountTimer();
  }
})();
