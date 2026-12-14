// ─── State ────────────────────────────────────────────────────────────────────

var currentFilter = "All";
var searchQuery = "";

var SESSION_KEY = "knee-builder-session";
var NEXT_ID_KEY = "knee-builder-next-id";

var session = [];
var nextId = parseInt(localStorage.getItem(NEXT_ID_KEY) || "1");

var TODAY = new Date().toISOString().slice(0, 10);
var BUILDER_DONE_KEY = "knee-builder-done-" + TODAY;
var doneState = JSON.parse(localStorage.getItem(BUILDER_DONE_KEY) || "{}");

// ─── Muscle pill → actual muscle group mapping ────────────────────────────────

var PILL_MAP = {
  All: null,
  Chest: ["Chest"],
  Back: ["Back"],
  Shoulders: ["Shoulders"],
  Arms: ["Biceps", "Triceps", "Forearms"],
  Legs: ["Quadriceps", "Hamstrings", "Glutes", "Calves"],
  Core: ["Core"],
  Full: ["Full Body"],
  Stability: ["Stability"],
  Mobility: ["Mobility"],
  Other: ["Full Body", "Cardio", "Rehab"],
};

// ─── Persistence ──────────────────────────────────────────────────────────────

function saveSession() {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  localStorage.setItem(NEXT_ID_KEY, String(nextId));
}

function loadSession() {
  var raw = localStorage.getItem(SESSION_KEY);
  session = raw ? JSON.parse(raw) : [];
  nextId = parseInt(localStorage.getItem(NEXT_ID_KEY) || "1");
}

function saveDoneState() {
  localStorage.setItem(BUILDER_DONE_KEY, JSON.stringify(doneState));
}

// ─── Filter + Search ──────────────────────────────────────────────────────────

function getFilteredExercises() {
  var muscles = PILL_MAP[currentFilter];
  var q = searchQuery.toLowerCase().trim();
  return window.EXERCISES.filter(function (ex) {
    var groups = [].concat(ex.muscle);
    var muscleMatch = !muscles || groups.some(function (g) { return muscles.indexOf(g) !== -1; });
    var nameMatch = !q || ex.name.toLowerCase().indexOf(q) !== -1;
    return muscleMatch && nameMatch;
  });
}

function badgeFor(groups, wanted) {
  groups = [].concat(groups);
  var hit = wanted && groups.find(function (g) { return wanted.indexOf(g) !== -1; });
  return hit || groups[0];
}

function renderResults() {
  var results = getFilteredExercises();
  var el = document.getElementById("search-results");

  if (results.length === 0) {
    el.innerHTML = '<div class="results-empty">no exercises found</div>';
    return;
  }

  var html =
    '<div class="results-count">' + results.length + " exercises</div>";
  results.forEach(function (ex) {
    html +=
      '<div class="result-item" onclick="addToSession(' +
      JSON.stringify(ex).replace(/"/g, "&quot;") +
      ')">' +
      '<span class="result-name">' +
      ex.name +
      videoLink(ex.name) +
      "</span>" +
      '<span class="result-muscle">' +
      badgeFor(ex.muscle, PILL_MAP[currentFilter]).toUpperCase() +
      "</span>" +
      '<button class="result-add" aria-label="add">+</button>' +
      "</div>";
  });
  el.innerHTML = html;
}

// ─── Session add ──────────────────────────────────────────────────────────────

function addToSession(ex) {
  var item = {
    id: nextId++,
    name: ex.name,
    muscle: ex.muscle,
    equipment: ex.equipment,
    spec: ex.spec,
  };
  session.push(item);
  saveSession();
  renderSession();
  updateBuilderProgress();
}

// ─── Spec editing ─────────────────────────────────────────────────────────────

function editSpec(id) {
  var item = session.find(function (s) {
    return s.id === id;
  });
  if (!item) return;

  var span = document.querySelector('.block[data-id="' + id + '"] .ex-spec');
  if (!span) return;

  var input = document.createElement("input");
  input.className = "spec-edit-input";
  input.value = item.spec;

  function commit() {
    var val = input.value.trim();
    if (val) item.spec = val;
    saveSession();
    renderSession();
    updateBuilderProgress();
  }

  input.addEventListener("blur", commit);
  input.addEventListener("keydown", function (e) {
    if (e.key === "Enter") {
      e.preventDefault();
      input.blur();
    }
    if (e.key === "Escape") {
      input.removeEventListener("blur", commit);
      renderSession();
    }
  });

  span.replaceWith(input);
  input.focus();
  input.select();
}

// ─── Done toggle ──────────────────────────────────────────────────────────────

function toggleDone(id) {
  var key = "builder-" + id;
  doneState[key] = !doneState[key];
  saveDoneState();
  var exEl = document.getElementById("ex-builder-" + id);
  if (exEl) exEl.classList.toggle("done", doneState[key]);
  updateBuilderProgress();
}

// ─── Delete from session ──────────────────────────────────────────────────────

function deleteSessionItem(id) {
  session = session.filter(function (s) {
    return s.id !== id;
  });
  delete doneState["builder-" + id];
  saveDoneState();
  saveSession();
  renderSession();
  updateBuilderProgress();
}

// ─── Progress ─────────────────────────────────────────────────────────────────

function updateBuilderProgress() {
  var total = session.length;
  var done = session.filter(function (s) {
    return doneState["builder-" + s.id];
  }).length;
  var pct = total ? (done / total) * 100 : 0;
  document.getElementById("builder-prog-fill").style.width = pct + "%";
  document.getElementById("builder-prog-text").textContent =
    done + " / " + total + " done";
}

// ─── Reset done ───────────────────────────────────────────────────────────────

function resetBuilderDone() {
  session.forEach(function (s) {
    delete doneState["builder-" + s.id];
  });
  saveDoneState();
  session = [];
  saveSession();
  renderSession();
  updateBuilderProgress();
}

// ─── Session render ───────────────────────────────────────────────────────────

function renderSession() {
  var el = document.getElementById("session-list");
  if (session.length === 0) {
    el.innerHTML =
      '<div class="empty-session">no exercises yet — search above to add</div>';
    return;
  }

  var html = "";
  session.forEach(function (item, idx) {
    var key = "builder-" + item.id;
    var isDone = !!doneState[key];
    var num = String(idx + 1).padStart(2, "0");
    var classes = ["ex", isDone ? "done" : ""].filter(Boolean).join(" ");

    html +=
      '<div class="block" data-id="' +
      item.id +
      '" draggable="true">' +
      '<div class="' +
      classes +
      '" id="ex-builder-' +
      item.id +
      '">' +
      '<div class="ex-head" onclick="toggleDone(' +
      item.id +
      ')">' +
      '<span class="drag-handle" aria-label="drag">⠿</span>' +
      '<span class="ex-num">' +
      num +
      "</span>" +
      '<span class="ex-name">' +
      item.name +
      videoLink(item.name) +
      "</span>" +
      '<span class="ex-spec" onclick="event.stopPropagation();editSpec(' +
      item.id +
      ')">' +
      item.spec +
      "</span>" +
      '<button class="ex-delete-btn" onclick="event.stopPropagation();deleteSessionItem(' +
      item.id +
      ')" aria-label="remove">×</button>' +
      '<button class="ex-done-btn" aria-label="mark done">✓</button>' +
      "</div>" +
      (cueFor(item.name) ? '<div class="ex-notes">' + cueFor(item.name) + "</div>" : "") +
      "</div>" +
      "</div>";
  });

  el.innerHTML = html;

  // Attach drag listeners
  document
    .querySelectorAll("#session-list .block[data-id]")
    .forEach(function (block) {
      block.addEventListener("dragstart", onDragStart);
      block.addEventListener("dragend", onDragEnd);
      block.addEventListener("dragover", onDragOver);
      block.addEventListener("dragleave", onDragLeave);
      block.addEventListener("drop", onDrop);
    });

  document
    .querySelectorAll("#session-list .drag-handle")
    .forEach(function (handle) {
      handle.addEventListener("touchstart", onHandleTouchStart, {
        passive: false,
      });
      handle.addEventListener("touchmove", onHandleTouchMove, {
        passive: false,
      });
      handle.addEventListener("touchend", onHandleTouchEnd);
    });
}

// ─── Desktop drag ─────────────────────────────────────────────────────────────

var dragId = null;

function onDragStart(e) {
  dragId = parseInt(e.currentTarget.dataset.id);
  e.dataTransfer.effectAllowed = "move";
  setTimeout(function () {
    e.currentTarget.classList.add("dragging");
  }, 0);
}

function onDragEnd(e) {
  e.currentTarget.classList.remove("dragging");
  document.querySelectorAll("#session-list .block").forEach(function (b) {
    b.classList.remove("drag-over");
  });
  dragId = null;
}

function onDragOver(e) {
  e.preventDefault();
  var targetId = parseInt(e.currentTarget.dataset.id);
  if (targetId === dragId) return;
  document.querySelectorAll("#session-list .block").forEach(function (b) {
    b.classList.remove("drag-over");
  });
  e.currentTarget.classList.add("drag-over");
}

function onDragLeave(e) {
  e.currentTarget.classList.remove("drag-over");
}

function onDrop(e) {
  e.preventDefault();
  var targetId = parseInt(e.currentTarget.dataset.id);
  if (!dragId || dragId === targetId) return;

  document.querySelectorAll("#session-list .block").forEach(function (b) {
    b.classList.remove("drag-over");
  });

  var fromIdx = session.findIndex(function (s) {
    return s.id === dragId;
  });
  var toIdx = session.findIndex(function (s) {
    return s.id === targetId;
  });
  if (fromIdx === -1 || toIdx === -1) return;

  session.splice(toIdx, 0, session.splice(fromIdx, 1)[0]);
  saveSession();
  renderSession();
  updateBuilderProgress();
}

// ─── Touch drag ───────────────────────────────────────────────────────────────

var touchDragEl = null;

function onHandleTouchStart(e) {
  e.preventDefault();
  touchDragEl = e.currentTarget.closest(".block[data-id]");
  touchDragEl.classList.add("dragging");
}

function onHandleTouchMove(e) {
  e.preventDefault();
  if (!touchDragEl) return;
  var touch = e.touches[0];

  touchDragEl.style.pointerEvents = "none";
  var elBelow = document.elementFromPoint(touch.clientX, touch.clientY);
  touchDragEl.style.pointerEvents = "";

  var target = elBelow && elBelow.closest("#session-list .block[data-id]");
  if (!target || target === touchDragEl) return;

  var parent = touchDragEl.parentNode;
  var blocks = Array.prototype.slice.call(
    parent.querySelectorAll(":scope > .block[data-id]"),
  );
  var from = blocks.indexOf(touchDragEl);
  var to = blocks.indexOf(target);
  if (from === -1 || to === -1) return;

  parent.insertBefore(touchDragEl, from < to ? target.nextSibling : target);
}

function onHandleTouchEnd() {
  if (!touchDragEl) return;
  touchDragEl.classList.remove("dragging");

  // Sync session array order to DOM order
  var ids = Array.prototype.slice
    .call(document.querySelectorAll("#session-list .block[data-id]"))
    .map(function (b) {
      return parseInt(b.dataset.id);
    });

  session.sort(function (a, b) {
    return ids.indexOf(a.id) - ids.indexOf(b.id);
  });

  touchDragEl = null;
  saveSession();
  renderSession();
  updateBuilderProgress();
}

// ─── Clock ────────────────────────────────────────────────────────────────────

function updateClock() {
  var now = new Date();
  document.getElementById("clock").textContent =
    String(now.getHours()).padStart(2, "0") +
    ":" +
    String(now.getMinutes()).padStart(2, "0");
}

// ─── Muscle map ───────────────────────────────────────────────────────────────

var mapMode = "strengthen";
var muscleMap = null;
var mapSelection = null;

function escapeHtml(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function muscleData(id) {
  var base = window.MuscleMap ? window.MuscleMap.info(id) : null;
  var extra = (window.MUSCLES && window.MUSCLES[id]) || {};
  if (!base) return null;
  return {
    id: id,
    name: base.name,
    region: base.region,
    layer: base.layer,
    aka: Array.isArray(extra.aka) ? extra.aka : [],
    does: extra.does || "",
    weakSigns: extra.weakSigns || "",
    takesOver: Array.isArray(extra.takesOver) ? extra.takesOver : [],
  };
}

function findMuscles(q) {
  q = q.toLowerCase().trim();
  if (!q || !window.MuscleMap) return [];
  var scored = [];
  window.MuscleMap.list().forEach(function (m) {
    var d = muscleData(m.id);
    var names = [d.name, m.id.replace(/-/g, " ")].concat(d.aka);
    var best = -1;
    names.forEach(function (n) {
      n = String(n).toLowerCase();
      var i = n.indexOf(q);
      if (i === -1) return;
      var score = n === q ? 3 : i === 0 ? 2 : 1;
      if (score > best) best = score;
    });
    if (best > -1) scored.push({ m: d, score: best });
  });
  scored.sort(function (a, b) {
    return b.score - a.score || a.m.name.localeCompare(b.m.name);
  });
  return scored.slice(0, 6).map(function (s) {
    return s.m;
  });
}

function exercisesFor(ids, field) {
  var seen = {};
  var out = [];
  ids.forEach(function (id) {
    (window.EXERCISES || []).forEach(function (ex) {
      var tags = Array.isArray(ex[field]) ? ex[field] : [];
      var at = tags.indexOf(id);
      if (at === -1 || seen[ex.name]) return;
      seen[ex.name] = true;
      out.push({ ex: ex, id: id, main: at === 0 });
    });
  });
  if (field === "works") {
    out.sort(function (a, b) {
      return (b.main ? 1 : 0) - (a.main ? 1 : 0);
    });
  }
  return out;
}

function shortName(id) {
  var d = muscleData(id);
  var short = d.aka.filter(function (a) {
    return a.length <= 12;
  })[0];
  return short || d.name.replace(/\s*\(.*\)$/, "");
}

function chipsHtml(ids, cls) {
  return ids
    .map(function (id) {
      var d = muscleData(id);
      if (!d) return "";
      return '<button type="button" class="map-chip ' + (cls || "") + '" data-muscle="' + id + '">' + escapeHtml(d.name) + "</button>";
    })
    .join("");
}

function renderMusclePanel() {
  var el = document.getElementById("muscle-panel");
  if (!el) return;
  if (!mapSelection) {
    el.innerHTML =
      '<div class="map-panel-empty">' +
      (mapMode === "stiff"
        ? "Turn the body to the stiff spot, tap the area, then tap the spot. You get the muscles under it, surface and deep, and moves that ease them."
        : "Tap an area of the body, then tap a muscle. Or type its name above. You get moves that make it stronger.") +
      "</div>";
    return;
  }

  var d = muscleData(mapSelection.id);
  var ids = mapSelection.ids;
  var html = '<div class="map-panel-eyebrow">' + escapeHtml(window.MuscleMap.regions[d.region] || d.region) + " · " + (d.layer === "deep" ? "deep" : "surface") + "</div>";
  html += '<div class="map-panel-name">' + escapeHtml(d.name) + "</div>";
  if (d.does) html += '<p class="map-panel-text"><b>What it does</b>' + escapeHtml(d.does) + "</p>";
  if (mapMode === "strengthen" && d.weakSigns) html += '<p class="map-panel-text"><b>Signs it is weak</b>' + escapeHtml(d.weakSigns) + "</p>";

  if (mapMode === "strengthen" && d.takesOver.length) {
    html += '<div class="map-panel-row"><div class="map-panel-text"><b>Often takes over</b>Keep these quiet while you train it.</div><div class="map-suggest">' + chipsHtml(d.takesOver, "is-over") + "</div></div>";
  }
  if (mapMode === "stiff" && ids.length > 1) {
    html += '<div class="map-panel-row"><div class="map-panel-text"><b>Also under this spot</b></div><div class="map-suggest">' + chipsHtml(ids.slice(1)) + "</div></div>";
  }

  var field = mapMode === "stiff" ? "eases" : "works";
  var list = exercisesFor(ids, field);
  html += '<div class="map-panel-list">';
  if (!list.length) {
    html += '<div class="results-empty">no ' + (mapMode === "stiff" ? "stretches or releases" : "strength moves") + " tagged for this muscle yet</div>";
  } else {
    html += '<div class="results-count">' + list.length + (mapMode === "stiff" ? " moves that ease it" : " moves that strengthen it") + " · tap to add</div>";
    list.forEach(function (row, i) {
      var badge = mapMode === "stiff" && ids.length > 1 ? shortName(row.id) : [].concat(row.ex.muscle)[0];
      html +=
        '<div class="result-item" data-map-ex="' + i + '">' +
        '<span class="result-name">' + escapeHtml(row.ex.name) + videoLink(row.ex.name) + "</span>" +
        '<span class="result-muscle">' + escapeHtml(String(badge || "").toUpperCase()) + "</span>" +
        '<button class="result-add" aria-label="add">+</button>' +
        "</div>";
    });
  }
  html += "</div>";
  el.innerHTML = html;

  el.querySelectorAll("[data-map-ex]").forEach(function (row) {
    row.addEventListener("click", function () {
      addToSession(list[+row.dataset.mapEx].ex);
      row.classList.add("is-added");
    });
  });
  el.querySelectorAll("[data-muscle]").forEach(function (chip) {
    chip.addEventListener("click", function () {
      muscleMap.show(chip.dataset.muscle);
    });
  });
}

function renderMuscleSuggest() {
  var input = document.getElementById("muscle-search");
  var box = document.getElementById("muscle-suggest");
  var hits = findMuscles(input.value);
  box.innerHTML = hits
    .map(function (m) {
      return (
        '<button type="button" class="map-chip" data-muscle="' + m.id + '">' + escapeHtml(m.name) +
        '<span class="map-chip-meta">' + escapeHtml(window.MuscleMap.regions[m.region] || "") + "</span></button>"
      );
    })
    .join("");
  box.querySelectorAll("[data-muscle]").forEach(function (chip) {
    chip.addEventListener("click", function () {
      pickMuscle(chip.dataset.muscle);
    });
  });
  return hits;
}

function pickMuscle(id) {
  var input = document.getElementById("muscle-search");
  input.value = "";
  renderMuscleSuggest();
  input.blur();
  muscleMap.show(id);
}

function setMapMode(mode) {
  mapMode = mode;
  document.querySelectorAll("[data-map-mode]").forEach(function (btn) {
    var on = btn.dataset.mapMode === mode;
    btn.classList.toggle("active", on);
    btn.setAttribute("aria-pressed", on ? "true" : "false");
  });
  if (muscleMap) muscleMap.setMode(mode);
  renderMusclePanel();
}

function initMuscleMap() {
  var host = document.getElementById("muscle-map");
  if (!host || !window.MuscleMap) return;
  muscleMap = window.MuscleMap.mount(host, {
    mode: mapMode,
    onSelect: function (sel) {
      mapSelection = sel;
      renderMusclePanel();
    },
  });

  document.querySelectorAll("[data-map-mode]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      setMapMode(btn.dataset.mapMode);
    });
  });

  var input = document.getElementById("muscle-search");
  input.addEventListener("input", renderMuscleSuggest);
  input.addEventListener("keydown", function (e) {
    if (e.key !== "Enter") return;
    e.preventDefault();
    var hits = findMuscles(input.value);
    if (hits.length) pickMuscle(hits[0].id);
  });

  renderMusclePanel();
}

// ─── Init ─────────────────────────────────────────────────────────────────────

loadSession();
renderResults();
renderSession();
updateBuilderProgress();
initMuscleMap();
updateClock();
setInterval(updateClock, 10000);

// Search input
document.getElementById("search-input").addEventListener("input", function (e) {
  searchQuery = e.target.value;
  renderResults();
});

// Filter pills
document
  .querySelectorAll("#filter-pills .filter-pill")
  .forEach(function (pill) {
    pill.addEventListener("click", function () {
      currentFilter = pill.dataset.filter;
      document
        .querySelectorAll("#filter-pills .filter-pill")
        .forEach(function (p) {
          p.classList.remove("active");
        });
      pill.classList.add("active");
      renderResults();
    });
  });
