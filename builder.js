// ─── State ────────────────────────────────────────────────────────────────────

var SESSION_NAME = "Custom session";
var currentFilter = "All";
var searchQuery = "";

var SESSION_KEY = "knee-builder-session";
var NEXT_ID_KEY = "knee-builder-next-id";

var session = [];
var nextId = parseInt(localStorage.getItem(NEXT_ID_KEY) || "1");

var TODAY = new Date().toISOString().slice(0, 10);
var BUILDER_DONE_KEY = "knee-builder-done-" + TODAY;
var doneState = JSON.parse(localStorage.getItem(BUILDER_DONE_KEY) || "{}");

// ─── Tags ─────────────────────────────────────────────────────────────────────

var TAGS = ["All", "Chest", "Back", "Shoulders", "Arms", "Legs", "Core", "Full body", "Cardio", "Stability", "Mobility", "Rehab"];

var TAG_OF = {
  Chest: "Chest",
  Back: "Back",
  Shoulders: "Shoulders",
  Biceps: "Arms",
  Triceps: "Arms",
  Forearms: "Arms",
  Quadriceps: "Legs",
  Hamstrings: "Legs",
  Glutes: "Legs",
  Calves: "Legs",
  Core: "Core",
  "Full Body": "Full body",
  Cardio: "Cardio",
  Stability: "Stability",
  Mobility: "Mobility",
  Rehab: "Rehab",
};

function tagsFor(ex) {
  var out = [];
  [].concat(ex.muscle).forEach(function (m) {
    var tag = TAG_OF[m] || m;
    if (tag && out.indexOf(tag) === -1) out.push(tag);
  });
  return out;
}

function shownTag(ex) {
  var tags = tagsFor(ex);
  return tags.indexOf(currentFilter) !== -1 ? currentFilter : tags[0];
}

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

function doneKey(id) {
  return "builder-" + id;
}

function refreshAll(holdTools) {
  var anchor = document.getElementById("library-tabs");
  var before = anchor.getBoundingClientRect().top;
  saveSession();
  saveDoneState();
  renderSession();
  updateBuilderProgress();
  paintCounts();
  var shift = anchor.getBoundingClientRect().top - before;
  if (holdTools && shift) window.scrollBy(0, shift);
}

// ─── Filter + Search ──────────────────────────────────────────────────────────

var shownResults = [];
var LIST_PREVIEW = 20;
var resultsShowAll = false;

function getFilteredExercises() {
  var q = searchQuery.toLowerCase().trim();
  return window.EXERCISES.filter(function (ex) {
    var tagMatch = currentFilter === "All" || tagsFor(ex).indexOf(currentFilter) !== -1;
    var nameMatch = !q || ex.name.toLowerCase().indexOf(q) !== -1;
    return tagMatch && nameMatch;
  });
}

function countInSession(name) {
  return session.filter(function (s) {
    return s.name === name;
  }).length;
}

function addMarkHtml(name) {
  var n = countInSession(name);
  return n ? "✓ " + n : "+";
}

function resultRowHtml(ex, idx, extra) {
  var n = countInSession(ex.name);
  var tag = shownTag(ex);
  return (
    '<div class="result-item' + (n ? " is-in" : "") + '" data-idx="' + idx + '" data-name="' + escapeHtml(ex.name) + '">' +
    '<span class="result-main"><span class="result-name">' + escapeHtml(ex.name) + "</span>" +
    '<span class="result-meta">' +
    (tag ? '<button type="button" class="result-tag" data-tag="' + escapeHtml(tag) + '" aria-label="Show all ' + escapeHtml(tag) + ' exercises">' + escapeHtml(tag) + "</button>" : "") +
    (extra ? '<span class="result-for">' + escapeHtml(extra) + "</span>" : "") +
    "</span></span>" +
    videoLink(ex.name) +
    '<button type="button" class="result-add" aria-label="Add ' + escapeHtml(ex.name) + " to " + SESSION_NAME + '">' + addMarkHtml(ex.name) + "</button>" +
    "</div>"
  );
}

function paintCounts() {
  document.querySelectorAll(".library .result-item[data-name]").forEach(function (row) {
    var name = row.getAttribute("data-name");
    var n = countInSession(name);
    row.classList.toggle("is-in", n > 0);
    var mark = row.querySelector(".result-add");
    if (mark) mark.textContent = addMarkHtml(name);
  });
}

function bindResultRows(container, list) {
  container.onclick = function (e) {
    var tagBtn = e.target.closest(".result-tag");
    if (tagBtn) {
      e.stopPropagation();
      setFilter(tagBtn.dataset.tag, true);
      return;
    }
    if (e.target.closest(".ex-links")) return;
    var row = e.target.closest(".result-item[data-idx]");
    if (!row || !container.contains(row)) return;
    addToSession(list()[+row.dataset.idx]);
  };
}

function renderResults() {
  shownResults = getFilteredExercises();
  var el = document.getElementById("search-results");

  if (shownResults.length === 0) {
    el.innerHTML = '<div class="results-empty">No exercises found</div>';
    return;
  }

  var html = '<div class="results-count">' + shownResults.length + (shownResults.length === 1 ? " exercise" : " exercises") + "</div>";
  var shown = resultsShowAll ? shownResults : shownResults.slice(0, LIST_PREVIEW);
  shown.forEach(function (ex, i) {
    html += resultRowHtml(ex, i);
  });
  if (shown.length < shownResults.length) {
    html += '<button type="button" class="map-show-all" id="results-show-all">Show all ' + shownResults.length + "</button>";
  }
  el.innerHTML = html;

  var more = document.getElementById("results-show-all");
  if (!more) return;
  more.addEventListener("click", function (e) {
    e.stopPropagation();
    resultsShowAll = true;
    renderResults();
    var next = el.querySelectorAll(".result-item")[LIST_PREVIEW];
    if (next) next.querySelector(".result-add").focus({ preventScroll: true });
  });
}

function renderPills() {
  var box = document.getElementById("filter-pills");
  box.innerHTML = TAGS.map(function (tag) {
    var on = tag === currentFilter;
    return (
      '<button type="button" class="filter-pill' + (on ? " active" : "") + '" data-filter="' + escapeHtml(tag) +
      '" aria-pressed="' + (on ? "true" : "false") + '">' + escapeHtml(tag) + "</button>"
    );
  }).join("");
  paintPillFade();
}

function setFilter(tag, jump) {
  currentFilter = tag;
  resultsShowAll = false;
  renderPills();
  renderResults();
  var active = document.querySelector("#filter-pills .filter-pill.active");
  if (active) active.scrollIntoView({ block: "nearest", inline: "nearest" });
  if (!jump) return;
  showLibraryTab("browse-section");
  document.getElementById("library-tabs").scrollIntoView({ behavior: smoothScroll(), block: "start" });
}

function paintPillFade() {
  var box = document.getElementById("filter-pills");
  var wrap = document.getElementById("filter-pills-wrap");
  var max = box.scrollWidth - box.clientWidth;
  wrap.classList.toggle("can-left", box.scrollLeft > 2);
  wrap.classList.toggle("can-right", box.scrollLeft < max - 2);
}

function smoothScroll() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
}

// ─── Session add ──────────────────────────────────────────────────────────────

function addToSession(ex) {
  if (!ex) return;
  var item = {
    id: nextId++,
    name: ex.name,
    muscle: ex.muscle,
    equipment: ex.equipment,
    spec: ex.spec,
  };
  session.push(item);
  refreshAll(true);
  showToast("Added to " + SESSION_NAME, function () {
    session = session.filter(function (s) {
      return s.id !== item.id;
    });
    delete doneState[doneKey(item.id)];
    refreshAll(true);
  });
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
  input.setAttribute("aria-label", "Sets and reps for " + item.name);
  input.addEventListener("click", function (e) {
    e.stopPropagation();
  });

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
  var key = doneKey(id);
  doneState[key] = !doneState[key];
  saveDoneState();
  var exEl = document.getElementById("ex-builder-" + id);
  if (exEl) {
    exEl.classList.toggle("done", doneState[key]);
    var btn = exEl.querySelector(".ex-done-btn");
    if (btn) btn.setAttribute("aria-pressed", doneState[key] ? "true" : "false");
  }
  updateBuilderProgress();
}

// ─── Remove from session ──────────────────────────────────────────────────────

function deleteSessionItem(id) {
  var at = session.findIndex(function (s) {
    return s.id === id;
  });
  if (at === -1) return;
  var item = session[at];
  var wasDone = !!doneState[doneKey(id)];
  session.splice(at, 1);
  delete doneState[doneKey(id)];
  refreshAll();
  showToast("Removed " + item.name, function () {
    session.splice(Math.min(at, session.length), 0, item);
    if (wasDone) doneState[doneKey(id)] = true;
    refreshAll();
  });
}

// ─── Progress ─────────────────────────────────────────────────────────────────

function tickedIds() {
  return session
    .filter(function (s) {
      return doneState[doneKey(s.id)];
    })
    .map(function (s) {
      return s.id;
    });
}

function updateBuilderProgress() {
  var total = session.length;
  var done = tickedIds().length;
  var pct = total ? (done / total) * 100 : 0;
  document.getElementById("builder-prog-fill").style.width = pct + "%";
  document.getElementById("builder-prog-text").textContent = done + " / " + total + " done";
  document.getElementById("untick-all").disabled = done === 0;
}

// ─── Untick all and Clear ─────────────────────────────────────────────────────

function untickAll() {
  var ids = tickedIds();
  if (!ids.length) return;
  ids.forEach(function (id) {
    delete doneState[doneKey(id)];
  });
  refreshAll();
  showToast("Unticked " + ids.length + (ids.length === 1 ? " exercise" : " exercises"), function () {
    ids.forEach(function (id) {
      doneState[doneKey(id)] = true;
    });
    refreshAll();
  });
}

function clearSession() {
  if (!session.length) return;
  var n = session.length;
  var ticked = tickedIds().length;
  askConfirm({
    title: "Clear " + SESSION_NAME + "?",
    text:
      "This removes all " + n + (n === 1 ? " exercise" : " exercises") +
      (ticked ? ", and " + ticked + " of them are ticked." : "."),
    confirm: "Clear",
    cancel: "Keep",
  }).then(function (yes) {
    if (!yes) return;
    var oldSession = session.slice();
    var oldDone = {};
    oldSession.forEach(function (s) {
      if (doneState[doneKey(s.id)]) oldDone[doneKey(s.id)] = true;
      delete doneState[doneKey(s.id)];
    });
    session = [];
    refreshAll();
    showToast("Cleared " + SESSION_NAME, function () {
      session = oldSession;
      Object.keys(oldDone).forEach(function (k) {
        doneState[k] = true;
      });
      refreshAll();
    });
  });
}

// ─── Session render ───────────────────────────────────────────────────────────

function renderSession() {
  var el = document.getElementById("session-list");
  document.getElementById("session-block").classList.toggle("hidden", session.length === 0);
  if (session.length === 0) {
    el.innerHTML = "";
    return;
  }

  var html = "";
  session.forEach(function (item, idx) {
    var isDone = !!doneState[doneKey(item.id)];
    var num = String(idx + 1).padStart(2, "0");
    var classes = ["ex", isDone ? "done" : ""].filter(Boolean).join(" ");
    var name = escapeHtml(item.name);

    html +=
      '<div class="block" data-id="' + item.id + '" draggable="true">' +
      '<div class="' + classes + '" id="ex-builder-' + item.id + '">' +
      '<div class="ex-head" onclick="toggleDone(' + item.id + ')">' +
      '<span class="drag-handle" aria-label="Drag to reorder" title="Drag to reorder">⠿</span>' +
      '<span class="ex-num">' + num + "</span>" +
      '<span class="ex-name">' + name + videoLink(item.name) + "</span>" +
      '<button type="button" class="ex-spec ex-spec-edit" onclick="event.stopPropagation();editSpec(' + item.id + ')"' +
      ' aria-label="Edit sets and reps for ' + name + '" title="Tap to edit">' + escapeHtml(item.spec) + "</button>" +
      '<button type="button" class="ex-delete-btn" onclick="event.stopPropagation();deleteSessionItem(' + item.id + ')"' +
      ' aria-label="Remove ' + name + '">×</button>' +
      '<button type="button" class="ex-done-btn" aria-label="Mark ' + name + ' done" aria-pressed="' + (isDone ? "true" : "false") + '">✓</button>' +
      "</div>" +
      (cueFor(item.name) ? '<div class="ex-notes">' + escapeHtml(cueFor(item.name)) + "</div>" : "") +
      "</div>" +
      "</div>";
  });

  el.innerHTML = html;

  document.querySelectorAll("#session-list .block[data-id]").forEach(function (block) {
    block.addEventListener("dragstart", onDragStart);
    block.addEventListener("dragend", onDragEnd);
    block.addEventListener("dragover", onDragOver);
    block.addEventListener("dragleave", onDragLeave);
    block.addEventListener("drop", onDrop);
  });

  document.querySelectorAll("#session-list .drag-handle").forEach(function (handle) {
    handle.addEventListener("touchstart", onHandleTouchStart, { passive: false });
    handle.addEventListener("touchmove", onHandleTouchMove, { passive: false });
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

var MAP_PREVIEW = 5;
var mapShowAll = false;
var mapList = [];

var MAP_HINTS = {
  strengthen: "Tap an area of the body, then a muscle, or type its name. You get moves that make it stronger.",
  stiff: "Turn the body to the stiff spot, tap the area, then tap the spot. You get moves that ease the muscles under it.",
};

function renderMusclePanel() {
  var el = document.getElementById("muscle-panel");
  if (!el) return;
  document.getElementById("map-hint").textContent = MAP_HINTS[mapMode];
  el.classList.toggle("hidden", !mapSelection);
  if (!mapSelection) {
    el.innerHTML = "";
    mapList = [];
    return;
  }

  var d = muscleData(mapSelection.id);
  var ids = mapSelection.ids;
  var html = '<div class="map-panel-eyebrow">' + escapeHtml(window.MuscleMap.regions[d.region] || d.region) + " · " + (d.layer === "deep" ? "deep" : "surface") + "</div>";
  html += '<h3 class="map-panel-name">' + escapeHtml(d.name) + "</h3>";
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
  mapList = list.map(function (row) {
    return row.ex;
  });
  html += '<div class="map-panel-list">';
  if (!list.length) {
    html += '<div class="results-empty">No ' + (mapMode === "stiff" ? "stretches or releases" : "strength moves") + " tagged for this muscle yet</div>";
  } else {
    html += '<div class="results-count">' + list.length + (mapMode === "stiff" ? (list.length === 1 ? " move that eases it" : " moves that ease it") : (list.length === 1 ? " move that strengthens it" : " moves that strengthen it")) + " · tap to add</div>";
    var shown = mapShowAll ? list : list.slice(0, MAP_PREVIEW);
    shown.forEach(function (row, i) {
      var extra = mapMode === "stiff" && ids.length > 1 ? "for " + shortName(row.id).toLowerCase() : "";
      html += resultRowHtml(row.ex, i, extra);
    });
    if (shown.length < list.length) {
      html += '<button type="button" class="map-show-all" id="map-show-all">Show all ' + list.length + "</button>";
    }
  }
  html += "</div>";
  el.innerHTML = html;

  var more = document.getElementById("map-show-all");
  if (more) {
    more.addEventListener("click", function (e) {
      e.stopPropagation();
      mapShowAll = true;
      renderMusclePanel();
      var next = el.querySelectorAll(".result-item")[MAP_PREVIEW];
      if (next) next.querySelector(".result-add").focus({ preventScroll: true });
    });
  }
  el.querySelectorAll("[data-muscle]").forEach(function (chip) {
    chip.addEventListener("click", function () {
      muscleMap.show(chip.dataset.muscle);
    });
  });
}

function revealPanel() {
  var el = document.getElementById("muscle-panel");
  if (!el || el.classList.contains("hidden")) return;
  var top = el.getBoundingClientRect().top;
  if (top < 0 || top > window.innerHeight * 0.55) {
    el.scrollIntoView({ behavior: smoothScroll(), block: "start" });
  }
}

function renderMuscleSuggest() {
  var input = document.getElementById("muscle-search");
  var box = document.getElementById("muscle-suggest");
  var hits = findMuscles(input.value);
  if (!hits.length && input.value.trim()) {
    box.innerHTML = '<div class="results-empty">No muscle found</div>';
    return hits;
  }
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
      var newMuscle = !!sel && (!mapSelection || sel.id !== mapSelection.id);
      if (!sel || newMuscle || sel.mode !== mapSelection.mode) mapShowAll = false;
      mapSelection = sel;
      renderMusclePanel();
      if (newMuscle) requestAnimationFrame(revealPanel);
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

  bindResultRows(document.getElementById("muscle-panel"), function () {
    return mapList;
  });

  renderMusclePanel();
}

// ─── Library tabs ─────────────────────────────────────────────────────────────

var LIBRARY_TAB_KEY = "kinetic-library-tab";

function showLibraryTab(id) {
  document.querySelectorAll("[data-library-tab]").forEach(function (btn) {
    var on = btn.dataset.libraryTab === id;
    btn.classList.toggle("active", on);
    btn.setAttribute("aria-pressed", on ? "true" : "false");
    document.getElementById(btn.dataset.libraryTab).hidden = !on;
  });
  try {
    localStorage.setItem(LIBRARY_TAB_KEY, id);
  } catch (e) {}
  paintPillFade();
}

document.getElementById("library-tabs").addEventListener("click", function (e) {
  var btn = e.target.closest("[data-library-tab]");
  if (btn) showLibraryTab(btn.dataset.libraryTab);
});

// ─── Init ─────────────────────────────────────────────────────────────────────

loadSession();
showLibraryTab(localStorage.getItem(LIBRARY_TAB_KEY) === "browse-section" ? "browse-section" : "map-section");
renderPills();
renderResults();
renderSession();
updateBuilderProgress();
initMuscleMap();
updateClock();
setInterval(updateClock, 10000);

bindResultRows(document.getElementById("search-results"), function () {
  return shownResults;
});

document.getElementById("search-input").addEventListener("input", function (e) {
  searchQuery = e.target.value;
  resultsShowAll = false;
  renderResults();
});

document.getElementById("filter-pills").addEventListener("click", function (e) {
  var pill = e.target.closest(".filter-pill");
  if (pill) setFilter(pill.dataset.filter, false);
});
document.getElementById("filter-pills").addEventListener("scroll", paintPillFade, { passive: true });
window.addEventListener("resize", paintPillFade);

document.getElementById("untick-all").addEventListener("click", untickAll);
document.getElementById("clear-session").addEventListener("click", clearSession);
