// ─── State ────────────────────────────────────────────────────────────────────

var currentFilter = 'All';
var searchQuery   = '';

var SESSION_KEY  = 'knee-stability-session';
var ROUTINE_KEY  = 'knee-stability-routine';
var NEXT_ID_KEY  = 'knee-stability-next-id';

var CUSTOM_NAME = 'Custom routine';

var session = [];
var nextId  = parseInt(localStorage.getItem(NEXT_ID_KEY) || '1');
var editing = false;

var TODAY            = new Date().toISOString().slice(0, 10);
var BUILDER_DONE_KEY = 'knee-stability-done-' + TODAY;
var doneState        = JSON.parse(localStorage.getItem(BUILDER_DONE_KEY) || '{}');

// Only stability exercises
var STABILITY_EXERCISES = window.EXERCISES.filter(function(ex) {
  return [].concat(ex.muscle).indexOf('Stability') !== -1;
});

function esc(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
}

// ─── Persistence ──────────────────────────────────────────────────────────────

function saveSession() {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  localStorage.setItem(NEXT_ID_KEY, String(nextId));
}

function loadSession() {
  var raw = localStorage.getItem(SESSION_KEY);
  session = raw ? JSON.parse(raw) : [];
  nextId  = parseInt(localStorage.getItem(NEXT_ID_KEY) || '1');
}

function saveDoneState() {
  localStorage.setItem(BUILDER_DONE_KEY, JSON.stringify(doneState));
}

function storedRoutineName() {
  try { return localStorage.getItem(ROUTINE_KEY); } catch (e) { return null; }
}

function setStoredRoutineName(name) {
  try {
    if (name) localStorage.setItem(ROUTINE_KEY, name);
    else localStorage.removeItem(ROUTINE_KEY);
  } catch (e) {}
}

function isDone(item) {
  return !!doneState['builder-' + item.id];
}

function sessionName() {
  return currentRoutineName() || CUSTOM_NAME;
}

// A copy of everything Undo needs to put back.
function snapshot() {
  return {
    session: JSON.parse(JSON.stringify(session)),
    done: Object.assign({}, doneState),
    routine: storedRoutineName(),
    last: readLastDone(),
  };
}

function restoreSnapshot(snap) {
  session = snap.session;
  doneState = snap.done;
  saveSession();
  saveDoneState();
  setStoredRoutineName(snap.routine);
  writeJson(LAST_KEY, snap.last);
  refresh();
}

function refresh() {
  renderSession();
  renderResults();
  updateBuilderProgress();
}

// ─── Filter + Search ──────────────────────────────────────────────────────────

function getFilteredExercises() {
  var q = searchQuery.toLowerCase().trim();
  return STABILITY_EXERCISES.filter(function(ex) {
    var partMatch = currentFilter === 'All' || [].concat(ex.bodyPart).indexOf(currentFilter) !== -1;
    var nameMatch = !q || ex.name.toLowerCase().indexOf(q) !== -1;
    return partMatch && nameMatch;
  });
}

function countInSession(name) {
  return session.filter(function(s) { return s.name === name; }).length;
}

var LIST_PREVIEW = 20;
var resultsShowAll = false;

function showAllResults() {
  resultsShowAll = true;
  renderResults();
  var next = document.querySelectorAll('#search-results .result-item')[LIST_PREVIEW];
  if (next) next.querySelector('.result-add').focus({ preventScroll: true });
}

function renderResults() {
  var el = document.getElementById('search-results');
  if (!editing) {
    el.innerHTML = '';
    return;
  }
  var results = getFilteredExercises();

  if (results.length === 0) {
    el.innerHTML = '<div class="results-empty">No exercises found</div>';
    return;
  }

  var html = '<div class="results-count">' + results.length + ' exercises · tap to add</div>';
  var shown = resultsShowAll ? results : results.slice(0, LIST_PREVIEW);
  shown.forEach(function(ex) {
    var i = STABILITY_EXERCISES.indexOf(ex);
    var n = countInSession(ex.name);
    var tag = currentFilter !== 'All' && [].concat(ex.bodyPart).indexOf(currentFilter) !== -1
      ? currentFilter
      : [].concat(ex.bodyPart)[0];
    html += '<div class="result-item' + (n ? ' in-session' : '') + '" onclick="addToSession(' + i + ')">'
      + '<span class="result-name">' + esc(ex.name) + videoLink(ex.name) + '</span>'
      + '<span class="result-muscle">' + esc(String(tag || '').toUpperCase()) + '</span>'
      + '<button type="button" class="result-add" aria-label="'
      + (n ? 'Add ' + esc(ex.name) + ' again. In the session ' + n + ' times' : 'Add ' + esc(ex.name)) + '">'
      + (n ? '✓ ' + n : '+') + '</button>'
      + '</div>';
  });
  if (shown.length < results.length) {
    html += '<button type="button" class="map-show-all" onclick="showAllResults()">Show all ' + results.length + '</button>';
  }
  el.innerHTML = html;
}

// ─── Session add ──────────────────────────────────────────────────────────────

function addToSession(i) {
  var ex = STABILITY_EXERCISES[i];
  if (!ex) return;
  var before = snapshot();
  if (!session.length) setStoredRoutineName(null);
  session.push({
    id:        nextId++,
    name:      ex.name,
    muscle:    ex.muscle,
    bodyPart:  ex.bodyPart,
    equipment: ex.equipment,
    spec:      ex.spec,
  });
  saveSession();
  refresh();
  showToast('Added to ' + sessionName(), function() { restoreSnapshot(before); });
}

var LAST_KEY = 'kinetic-routine-last';
var lastBefore = {};

function localDay(d) {
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

function readLastDone() {
  try { return JSON.parse(localStorage.getItem(LAST_KEY) || '{}'); } catch (e) { return {}; }
}

function lastDoneLabel(day) {
  if (!day) return '';
  var parts = day.split('-').map(Number);
  var then = new Date(parts[0], parts[1] - 1, parts[2]);
  var now = new Date();
  var today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  var days = Math.round((today - then) / 86400000);
  if (days <= 0) return 'done today';
  if (days === 1) return 'done yesterday';
  return 'done ' + days + ' days ago';
}

// A routine is done today only when every exercise in it is ticked.
function syncRoutineDone() {
  var name = currentRoutineName();
  if (!name) return;
  var complete = session.length > 0 && session.every(isDone);
  var last = readLastDone();
  var today = localDay(new Date());
  if (complete && last[name] !== today) {
    lastBefore[name] = last[name] || null;
    last[name] = today;
    writeJson(LAST_KEY, last);
  } else if (!complete && last[name] === today && name in lastBefore) {
    if (lastBefore[name]) last[name] = lastBefore[name];
    else delete last[name];
    delete lastBefore[name];
    writeJson(LAST_KEY, last);
  }
}

var PIN_KEY = 'kinetic-routine-pins';
var PIN_VERSION_KEY = 'kinetic-routine-pins-version';
var PIN_VERSION = 2;
var showAllRoutines = false;

function readJson(key) {
  try {
    return JSON.parse(localStorage.getItem(key) || 'null');
  } catch (e) {
    return null;
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {}
}

function defaultPins() {
  return (window.ROUTINES || [])
    .filter(function(r) { return r.pinned; })
    .map(function(r) { return r.name; });
}

// Pins start as the routines marked pinned in routines.js. Raising
// PIN_VERSION resets every device to that set once.
function readPins() {
  var saved = readJson(PIN_KEY);
  if (saved && readJson(PIN_VERSION_KEY) === PIN_VERSION) return saved;
  var pins = defaultPins();
  writeJson(PIN_KEY, pins);
  writeJson(PIN_VERSION_KEY, PIN_VERSION);
  return pins;
}

function togglePin(i) {
  var name = window.ROUTINES[i].name;
  var pins = readPins();
  var before = pins.slice();
  var at = pins.indexOf(name);
  if (at === -1) pins.push(name); else pins.splice(at, 1);
  writeJson(PIN_KEY, pins);
  renderRoutines();
  if (at !== -1) {
    showToast('Unpinned ' + name, function() {
      writeJson(PIN_KEY, before);
      renderRoutines();
    });
  } else {
    showToast('Pinned ' + name);
  }
}

function toggleShowAll() {
  showAllRoutines = !showAllRoutines;
  renderRoutines();
}

function currentRoutineName() {
  if (!session.length) return null;
  var name = storedRoutineName();
  return (window.ROUTINES || []).some(function(r) { return r.name === name; }) ? name : null;
}

function renderRoutines() {
  var el = document.getElementById('routines');
  var active = currentRoutineName();
  var routines = window.ROUTINES || [];
  var last = readLastDone();
  var pins = readPins();
  var shown = showAllRoutines
    ? routines
    : routines.filter(function(r) { return pins.indexOf(r.name) !== -1; });
  if (!shown.length) shown = routines;

  el.innerHTML = shown.map(function(r) {
    var i = routines.indexOf(r);
    var when = lastDoneLabel(last[r.name]);
    var isPinned = pins.indexOf(r.name) !== -1;
    var isActive = r.name === active;
    return '<div class="routine-cell" role="listitem" data-tone="' + (i % 4 + 1) + '">'
      + '<button type="button" class="routine-card' + (isActive ? ' active' : '') + '"'
      + (isActive ? ' aria-current="true"' : '') + ' onclick="requestLoadRoutine(' + i + ')">'
      + '<span class="routine-name">' + esc(r.name) + '</span>'
      + '<span class="routine-count">' + r.exercises.length + ' exercises'
      + (when ? '<span class="routine-last">' + when + '</span>' : '')
      + '</span>'
      + '</button>'
      + '<button type="button" class="routine-pin' + (isPinned ? ' pinned' : '') + '"'
      + ' onclick="togglePin(' + i + ')" aria-pressed="' + (isPinned ? 'true' : 'false') + '"'
      + ' aria-label="' + (isPinned ? 'Unpin ' : 'Pin ') + esc(r.name) + '" title="' + (isPinned ? 'Unpin' : 'Pin') + '">'
      + (isPinned ? '★' : '☆') + '</button>'
      + '</div>';
  }).join('');

  var toggle = document.getElementById('routines-toggle');
  if (toggle) {
    toggle.textContent = showAllRoutines
      ? 'Show pinned only'
      : 'Show all routines (' + routines.length + ')';
    toggle.setAttribute('aria-expanded', showAllRoutines ? 'true' : 'false');
  }
}

function routineItems(routine) {
  return routine.exercises.map(function(entry) {
    var name = typeof entry === 'string' ? entry : entry.name;
    var ex = STABILITY_EXERCISES.find(function(e) { return e.name === name; })
      || { name: name, muscle: 'Stability', bodyPart: '', equipment: '', spec: '' };
    var spec = typeof entry !== 'string' && entry.spec ? entry.spec : ex.spec;
    return {
      name:      ex.name,
      muscle:    ex.muscle,
      bodyPart:  ex.bodyPart,
      equipment: ex.equipment,
      spec:      spec,
      notes:     typeof entry === 'string' ? '' : (entry.notes || ''),
    };
  });
}

// True when the session is not the untouched routine: items added,
// removed, moved or a spec edited, or a session built from scratch.
function sessionChanged() {
  if (!session.length) return false;
  var name = currentRoutineName();
  if (!name) return true;
  var routine = window.ROUTINES.find(function(r) { return r.name === name; });
  var fresh = routineItems(routine);
  if (fresh.length !== session.length) return true;
  return fresh.some(function(f, k) {
    return f.name !== session[k].name || String(f.spec) !== String(session[k].spec);
  });
}

function hasTicks() {
  return session.some(isDone);
}

function requestLoadRoutine(i) {
  var routine = window.ROUTINES[i];
  if (routine.name === currentRoutineName()) {
    scrollToSession();
    return;
  }
  if (!session.length) {
    loadRoutine(i);
    return;
  }
  var from = sessionName();
  var risky = hasTicks() || sessionChanged();
  var go = risky
    ? askConfirm({
        title: 'Replace ' + from + '?',
        text: 'Loading ' + routine.name + ' drops your ticks and changes in ' + from + '.',
        confirm: 'Load ' + routine.name,
        cancel: 'Keep ' + from,
      })
    : Promise.resolve(true);
  go.then(function(ok) {
    if (!ok) return;
    var before = snapshot();
    loadRoutine(i);
    showToast('Loaded ' + routine.name, function() { restoreSnapshot(before); });
  });
}

function loadRoutine(i) {
  var routine = window.ROUTINES[i];
  session.forEach(function(s) { delete doneState['builder-' + s.id]; });
  saveDoneState();
  session = routineItems(routine).map(function(item) {
    return Object.assign({ id: nextId++ }, item);
  });
  saveSession();
  setStoredRoutineName(routine.name);
  refresh();
  scrollToSession();
}

function scrollToSession() {
  var block = document.getElementById('session-block');
  if (!block || block.classList.contains('hidden')) return;
  var top = block.getBoundingClientRect().top;
  if (top > window.innerHeight * 0.6 || top < 0) {
    window.scrollTo({ top: window.scrollY + top - 12, behavior: 'smooth' });
  }
}

// ─── Edit mode ────────────────────────────────────────────────────────────────

function setEditing(on) {
  editing = on;
  var btn = document.getElementById('session-edit');
  btn.textContent = on ? 'Done' : 'Edit';
  btn.setAttribute('aria-expanded', on ? 'true' : 'false');
  btn.classList.toggle('is-on', on);
  document.getElementById('session-add').classList.toggle('hidden', !on);
  document.getElementById('session-block').classList.toggle('is-editing', on);
  paintPillFade();
  refresh();
}

function paintPillFade() {
  var box = document.getElementById('filter-pills');
  var wrap = document.getElementById('filter-pills-wrap');
  var max = box.scrollWidth - box.clientWidth;
  wrap.classList.toggle('can-left', box.scrollLeft > 2);
  wrap.classList.toggle('can-right', box.scrollLeft < max - 2);
}

function toggleEdit() {
  setEditing(!editing);
}

function startCustom() {
  setEditing(true);
  scrollToSession();
}

// ─── Spec editing ─────────────────────────────────────────────────────────────

function editSpec(id) {
  var item = session.find(function(s) { return s.id === id; });
  if (!item) return;

  var span = document.querySelector('#session-list .block[data-id="' + id + '"] .ex-spec');
  if (!span) return;

  var input = document.createElement('input');
  input.className = 'spec-edit-input';
  input.value     = item.spec || '';
  input.setAttribute('aria-label', 'Sets and reps for ' + item.name);
  input.addEventListener('click', function(e) { e.stopPropagation(); });

  function commit() {
    var val = input.value.trim();
    if (val) item.spec = val;
    saveSession();
    refresh();
  }

  input.addEventListener('blur',    commit);
  input.addEventListener('keydown', function(e) {
    if (e.key === 'Enter')  { e.preventDefault(); input.blur(); }
    if (e.key === 'Escape') { input.removeEventListener('blur', commit); renderSession(); }
  });

  span.replaceWith(input);
  input.focus();
  input.select();
}

// ─── Done toggle ──────────────────────────────────────────────────────────────

function toggleDone(id) {
  var key = 'builder-' + id;
  doneState[key] = !doneState[key];
  saveDoneState();
  syncRoutineDone();
  var exEl = document.getElementById('ex-builder-' + id);
  if (exEl) {
    exEl.classList.toggle('done', doneState[key]);
    var btn = exEl.querySelector('.ex-done-btn');
    if (btn) btn.setAttribute('aria-pressed', doneState[key] ? 'true' : 'false');
  }
  updateBuilderProgress();
}

// ─── Delete from session ──────────────────────────────────────────────────────

function deleteSessionItem(id) {
  var item = session.find(function(s) { return s.id === id; });
  if (!item) return;
  var before = snapshot();
  session = session.filter(function(s) { return s.id !== id; });
  delete doneState['builder-' + id];
  saveDoneState();
  saveSession();
  syncRoutineDone();
  refresh();
  showToast('Removed ' + item.name, function() { restoreSnapshot(before); });
}

// ─── Progress ─────────────────────────────────────────────────────────────────

function updateBuilderProgress() {
  var total = session.length;
  var done  = session.filter(isDone).length;
  var pct   = total ? (done / total) * 100 : 0;
  document.getElementById('builder-prog-fill').style.width = pct + '%';
  document.getElementById('builder-prog-text').textContent = done + ' / ' + total + ' done';
  document.getElementById('session-block').classList.toggle('hidden', total === 0 && !editing);
  document.getElementById('session-title').textContent = sessionName();
  document.getElementById('session-untick').disabled = done === 0;
  document.getElementById('session-clear').disabled = total === 0;
  var start = document.getElementById('session-start');
  if (start) start.classList.toggle('hidden', total > 0 || editing);
  renderRoutines();
}

// ─── Untick all / Clear ───────────────────────────────────────────────────────

function untickAll() {
  if (!hasTicks()) return;
  var before = snapshot();
  session.forEach(function(s) { delete doneState['builder-' + s.id]; });
  saveDoneState();
  syncRoutineDone();
  refresh();
  showToast('Unticked ' + sessionName(), function() { restoreSnapshot(before); });
}

function clearSession() {
  if (!session.length) return;
  var name = sessionName();
  var ask = hasTicks() || sessionChanged()
    ? askConfirm({
        title: 'Clear ' + name + '?',
        text: 'This removes every exercise from the session, with your ticks and changes.',
        confirm: 'Clear',
        cancel: 'Keep',
      })
    : Promise.resolve(true);
  ask.then(function(ok) {
    if (!ok) return;
    var before = snapshot();
    session.forEach(function(s) { delete doneState['builder-' + s.id]; });
    saveDoneState();
    session = [];
    saveSession();
    setStoredRoutineName(null);
    if (editing) setEditing(false); else refresh();
    showToast('Cleared ' + name, function() { restoreSnapshot(before); });
  });
}

// ─── Session render ───────────────────────────────────────────────────────────

function previousHtml() {
  var name = currentRoutineName();
  var routine = (window.ROUTINES || []).find(function(r) { return r.name === name; });
  if (!routine || !routine.previous || !routine.previous.length) return '';
  var items = routine.previous.map(function(ex) {
    return '<div class="ex ex-previous">'
      + '<div class="ex-head">'
      + '<span class="ex-name">' + ex.name + exercisePeek(ex.name) + '</span>'
      + '<span class="ex-spec">' + ex.spec + '</span>'
      + '</div>'
      + (ex.notes ? '<div class="ex-notes">' + ex.notes + '</div>' : '')
      + '</div>';
  }).join('');
  return '<div class="previous-divider">' + (routine.previousLabel || 'Before') + '</div>' + items;
}

function renderSession() {
  var el = document.getElementById('session-list');
  if (session.length === 0) {
    el.innerHTML = editing
      ? '<div class="empty-session">Tap an exercise below to add it.</div>'
      : '';
    return;
  }

  var html = '';
  session.forEach(function(item, idx) {
    var done   = isDone(item);
    var num    = String(idx + 1).padStart(2, '0');
    var classes = ['ex', done ? 'done' : ''].filter(Boolean).join(' ');
    var cue    = cueFor(item.name, item.notes);

    html += '<div class="block" data-id="' + item.id + '"' + (editing ? ' draggable="true"' : '') + '>'
      + '<div class="' + classes + '" id="ex-builder-' + item.id + '">'
      + '<div class="ex-head" onclick="toggleDone(' + item.id + ')">'
      + (editing ? '<span class="drag-handle" aria-label="Drag to reorder" title="Drag to reorder">⠿</span>' : '')
      + '<span class="ex-num">' + num + '</span>'
      + '<span class="ex-name">' + esc(item.name) + videoLink(item.name) + '</span>'
      + '<span class="ex-spec" role="button" tabindex="0" title="Edit sets and reps"'
      + ' aria-label="' + esc(item.spec || 'No sets and reps') + '. Edit"'
      + ' onclick="event.stopPropagation();editSpec(' + item.id + ')"'
      + ' onkeydown="if(event.key===\'Enter\'||event.key===\' \'){event.preventDefault();event.stopPropagation();editSpec(' + item.id + ')}">'
      + esc(item.spec || '+ spec') + '</span>'
      + (editing ? '<button type="button" class="ex-delete-btn" onclick="event.stopPropagation();deleteSessionItem(' + item.id + ')" aria-label="Remove ' + esc(item.name) + '">×</button>' : '')
      + '<button type="button" class="ex-done-btn" aria-pressed="' + (done ? 'true' : 'false') + '" aria-label="Done: ' + esc(item.name) + '">✓</button>'
      + '</div>'
      + (cue ? '<div class="ex-notes">' + cue + '</div>' : '')
      + '</div>'
      + '</div>';
  });

  el.innerHTML = html + previousHtml();

  if (!editing) return;

  document.querySelectorAll('#session-list .block[data-id]').forEach(function(block) {
    block.addEventListener('dragstart', onDragStart);
    block.addEventListener('dragend',   onDragEnd);
    block.addEventListener('dragover',  onDragOver);
    block.addEventListener('dragleave', onDragLeave);
    block.addEventListener('drop',      onDrop);
  });

  document.querySelectorAll('#session-list .drag-handle').forEach(function(handle) {
    handle.addEventListener('click', function(e) { e.stopPropagation(); });
    handle.addEventListener('touchstart', onHandleTouchStart, { passive: false });
    handle.addEventListener('touchmove',  onHandleTouchMove,  { passive: false });
    handle.addEventListener('touchend',   onHandleTouchEnd);
  });
}

// ─── Desktop drag ─────────────────────────────────────────────────────────────

var dragId = null;

function onDragStart(e) {
  dragId = parseInt(e.currentTarget.dataset.id);
  e.dataTransfer.effectAllowed = 'move';
  var el = e.currentTarget;
  setTimeout(function() { el.classList.add('dragging'); }, 0);
}

function onDragEnd(e) {
  e.currentTarget.classList.remove('dragging');
  document.querySelectorAll('#session-list .block').forEach(function(b) {
    b.classList.remove('drag-over');
  });
  dragId = null;
}

function onDragOver(e) {
  e.preventDefault();
  var targetId = parseInt(e.currentTarget.dataset.id);
  if (targetId === dragId) return;
  document.querySelectorAll('#session-list .block').forEach(function(b) {
    b.classList.remove('drag-over');
  });
  e.currentTarget.classList.add('drag-over');
}

function onDragLeave(e) {
  e.currentTarget.classList.remove('drag-over');
}

function onDrop(e) {
  e.preventDefault();
  var targetId = parseInt(e.currentTarget.dataset.id);
  if (!dragId || dragId === targetId) return;

  document.querySelectorAll('#session-list .block').forEach(function(b) {
    b.classList.remove('drag-over');
  });

  var fromIdx = session.findIndex(function(s) { return s.id === dragId; });
  var toIdx   = session.findIndex(function(s) { return s.id === targetId; });
  if (fromIdx === -1 || toIdx === -1) return;

  session.splice(toIdx, 0, session.splice(fromIdx, 1)[0]);
  saveSession();
  refresh();
}

// ─── Touch drag ───────────────────────────────────────────────────────────────

var touchDragEl = null;

function onHandleTouchStart(e) {
  e.preventDefault();
  touchDragEl = e.currentTarget.closest('.block[data-id]');
  touchDragEl.classList.add('dragging');
}

function onHandleTouchMove(e) {
  e.preventDefault();
  if (!touchDragEl) return;
  var touch = e.touches[0];

  touchDragEl.style.pointerEvents = 'none';
  var elBelow = document.elementFromPoint(touch.clientX, touch.clientY);
  touchDragEl.style.pointerEvents = '';

  var target = elBelow && elBelow.closest('#session-list .block[data-id]');
  if (!target || target === touchDragEl) return;

  var parent = touchDragEl.parentNode;
  var blocks = Array.prototype.slice.call(parent.querySelectorAll(':scope > .block[data-id]'));
  var from   = blocks.indexOf(touchDragEl);
  var to     = blocks.indexOf(target);
  if (from === -1 || to === -1) return;

  parent.insertBefore(touchDragEl, from < to ? target.nextSibling : target);
}

function onHandleTouchEnd() {
  if (!touchDragEl) return;
  touchDragEl.classList.remove('dragging');

  var ids = Array.prototype.slice.call(
    document.querySelectorAll('#session-list .block[data-id]')
  ).map(function(b) { return parseInt(b.dataset.id); });

  session.sort(function(a, b) {
    return ids.indexOf(a.id) - ids.indexOf(b.id);
  });

  touchDragEl = null;
  saveSession();
  refresh();
}

// ─── Clock ────────────────────────────────────────────────────────────────────

function updateClock() {
  var clock = document.getElementById('clock');
  if (!clock) return;
  var now = new Date();
  clock.textContent =
    String(now.getHours()).padStart(2, '0') + ':' +
    String(now.getMinutes()).padStart(2, '0');
}

// ─── Init ─────────────────────────────────────────────────────────────────────

loadSession();
renderRoutines();
renderSession();
updateBuilderProgress();
updateClock();
setInterval(updateClock, 10000);

document.getElementById('search-input').addEventListener('input', function(e) {
  searchQuery = e.target.value;
  resultsShowAll = false;
  renderResults();
});

document.getElementById('filter-pills').addEventListener('scroll', paintPillFade, { passive: true });
window.addEventListener('resize', paintPillFade);

document.querySelectorAll('#filter-pills .filter-pill').forEach(function(pill) {
  pill.addEventListener('click', function() {
    currentFilter = pill.dataset.filter;
    resultsShowAll = false;
    document.querySelectorAll('#filter-pills .filter-pill').forEach(function(p) {
      p.classList.remove('active');
      p.setAttribute('aria-pressed', 'false');
    });
    pill.classList.add('active');
    pill.setAttribute('aria-pressed', 'true');
    renderResults();
  });
});
