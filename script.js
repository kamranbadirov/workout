const CONFIG = {
  title: "Kinetic",
  bodyPart: "knee",
};

const SLOTS = {
  mon: {
    label: "Chest · Triceps",
    title: "Monday",
    tabLabel: "Mon",
    sections: [
      {
        name: "Warm-up",
        exercises: [
          { name: "Walking Lunges", spec: "3×10 / leg · 2×25 lb KB" },
          { name: "Bulgarian Split Squat", spec: "3×10 / leg · 2×25 lb KB" },
          { name: "Hanging Toes to Bar", spec: "3 sets" },
        ],
      },
      {
        name: "Chest",
        exercises: [
          { name: "Dips", spec: "5×20 · bodyweight" },
          { name: "Incline Bench Press", spec: "3 sets · 135 lb, then 2 sets · 185 lb" },
          { name: "Chest Fly", spec: "5×12 · 130 lb" },
          { name: "Chest Press (machine)", spec: "10×10 · 130 lb" },
        ],
      },
      {
        name: "Triceps",
        exercises: [
          { name: "Overhead Triceps Extension", spec: "5×10 · 30 lb" },
          { name: "Triceps Extension (machine)", spec: "3 sets · 100 lb" },
        ],
      },
      {
        name: "Arms",
        exercises: [
          { name: "Reverse Curls", spec: "3 sets · 40 lb" },
          { name: "Hammer Curl", spec: "3 sets · 25 lb" },
        ],
      },
    ],
    avoid: [],
  },
  tue: {
    label: "Back · Biceps",
    title: "Tuesday",
    tabLabel: "Tue",
    sections: [
      {
        name: "Warm-up",
        exercises: [
          { name: "Walking Lunges", spec: "3×10 / leg · 2×25 lb KB" },
          { name: "Bulgarian Split Squat", spec: "3×10 / leg · 2×25 lb KB" },
          { name: "Hanging Toes to Bar", spec: "3 sets" },
        ],
      },
      {
        name: "Back",
        exercises: [
          { name: "Seated Cable Row", spec: "3 sets · 130–190 lb" },
          { name: "Chest-Supported Row", spec: "3 sets · 90–145 lb" },
          { name: "Cable Crossover", spec: "3 sets · varied weight" },
          { name: "Reverse Fly (machine)", spec: "3 sets · 110–130 lb" },
          { name: "Face Pulls", spec: "3×15–20" },
          { name: "Shoulder Shrugs", spec: "3×8–12 · heavy" },
          { name: "Lateral Raises", spec: "3×8–12" },
        ],
      },
      {
        name: "Biceps",
        exercises: [
          { name: "Machine Bicep Curl", spec: "3 sets · 100 lb" },
        ],
      },
      {
        name: "Arms",
        exercises: [
          { name: "Reverse Curls", spec: "3 sets · 40 lb" },
          { name: "Hammer Curl", spec: "3 sets · 25 lb" },
        ],
      },
    ],
    avoid: [],
  },
  thu: {
    label: "Legs",
    title: "Thursday",
    tabLabel: "Thu",
    sections: [
      {
        name: "Warm-up",
        exercises: [
          { name: "Walking Lunges", spec: "3×10 / leg · 2×25 lb KB" },
          { name: "Bulgarian Split Squat", spec: "3×10 / leg · 2×25 lb KB" },
          { name: "Hanging Toes to Bar", spec: "3 sets" },
        ],
      },
      {
        name: "Legs",
        exercises: [
          { name: "Belt Squat", spec: "5 sets · 90–140 lb" },
          { name: "Leg Press", spec: "4 sets · 180–270 lb" },
          { name: "Leg Extension", spec: "5 sets · 110–160 lb" },
          { name: "Standing Calf Raise", spec: "5 sets · 150–190 lb" },
          { name: "Leg Press Calf Press", spec: "3 sets · 150 lb" },
          { name: "Seated Hip Adductor", spec: "3 sets · 130–150 lb" },
          { name: "Seated Hip Abductor", spec: "3 sets · 130–150 lb" },
        ],
      },
      {
        name: "Arms",
        exercises: [
          { name: "Reverse Curls", spec: "3 sets · 40 lb" },
          { name: "Hammer Curl", spec: "3 sets · 25 lb" },
        ],
      },
    ],
    avoid: [],
  },
  fri: {
    label: "Calves · Chest · Back",
    title: "Friday",
    tabLabel: "Fri",
    sections: [
      {
        name: "Warm-up",
        exercises: [
          { name: "Walking Lunges", spec: "3×10 / leg · 2×25 lb KB" },
          { name: "Bulgarian Split Squat", spec: "3×10 / leg · 2×25 lb KB" },
          { name: "Hanging Toes to Bar", spec: "3 sets" },
        ],
      },
      {
        name: "Calves",
        exercises: [
          { name: "Standing Calf Raise", spec: "5 sets · 150–190 lb" },
          { name: "Leg Press Calf Press", spec: "3 sets · 150 lb" },
        ],
      },
      {
        name: "Chest and back",
        exercises: [
          { name: "Dips", spec: "3 sets · bodyweight" },
          { name: "Incline Bench Press", spec: "3 sets · 135 lb" },
          { name: "Chest-Supported Row", spec: "3 sets · 90 lb" },
          { name: "Seated Cable Row", spec: "3 sets · 130–190 lb" },
        ],
      },
      {
        name: "Arms",
        exercises: [
          { name: "Reverse Curls", spec: "3 sets · 40 lb" },
          { name: "Hammer Curl", spec: "3 sets · 25 lb" },
        ],
      },
    ],
    avoid: [],
  },
};

// ─── Storage ───────────────────────────────────────────────────────────────────

const TODAY = new Date().toISOString().slice(0, 10);
const STORAGE_KEY = `${CONFIG.bodyPart}-done-${TODAY}`;
let currentSlot = null;
let doneState = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");

function saveDoneState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(doneState));
}

function loadCustom(slug) {
  return JSON.parse(
    localStorage.getItem(`${CONFIG.bodyPart}-custom-${slug}`) || "[]",
  );
}
function saveCustom(slug, arr) {
  localStorage.setItem(
    `${CONFIG.bodyPart}-custom-${slug}`,
    JSON.stringify(arr),
  );
}

function loadRemoved(slug) {
  return new Set(
    JSON.parse(
      localStorage.getItem(`${CONFIG.bodyPart}-removed-${slug}`) || "[]",
    ),
  );
}
function saveRemoved(slug, set) {
  localStorage.setItem(
    `${CONFIG.bodyPart}-removed-${slug}`,
    JSON.stringify([...set]),
  );
}

function loadOrder(slug) {
  return JSON.parse(
    localStorage.getItem(`${CONFIG.bodyPart}-order-${slug}`) || "null",
  );
}
function saveOrder(slug, arr) {
  localStorage.setItem(`${CONFIG.bodyPart}-order-${slug}`, JSON.stringify(arr));
}

// ─── Exercise lookup helpers ───────────────────────────────────────────────────

function flatBuiltin(slug) {
  const s = SLOTS[slug];
  if (s.exercises) return s.exercises;
  return s.sections.flatMap((sec) => sec.exercises);
}

// Keys for all currently visible (non-removed) exercises in default order
function getCurrentKeys(slug) {
  const removed = loadRemoved(slug);
  const custom = loadCustom(slug);
  const keys = [];
  flatBuiltin(slug).forEach((_, i) => {
    if (!removed.has(i)) keys.push(`${slug}-${i}`);
  });
  custom.forEach((_, i) => keys.push(`${slug}-c${i}`));
  return keys;
}

function isRehabExercise(slug, flatIdx) {
  const s = SLOTS[slug];
  if (!s.sections) return false;
  let idx = 0;
  for (const sec of s.sections) {
    for (let i = 0; i < sec.exercises.length; i++) {
      if (idx === flatIdx) return !!sec.isRehab;
      idx++;
    }
  }
  return false;
}

function getExByKey(slug, key) {
  if (key.includes("-c")) {
    const i = parseInt(key.split("-c")[1]);
    return {
      ex: loadCustom(slug)[i],
      isCustom: true,
      isRehab: false,
      builtinIdx: undefined,
    };
  }
  const i = parseInt(key.replace(`${slug}-`, ""));
  return {
    ex: flatBuiltin(slug)[i],
    isCustom: false,
    isRehab: isRehabExercise(slug, i),
    builtinIdx: i,
  };
}

// ─── Auto-slot ─────────────────────────────────────────────────────────────────

// ─── Spec edits ────────────────────────────────────────────────────────────────

function loadSpecs(slug) {
  return JSON.parse(localStorage.getItem(`${CONFIG.bodyPart}-spec-${slug}`) || "{}");
}
function saveSpecs(slug, specs) {
  const key = `${CONFIG.bodyPart}-spec-${slug}`;
  if (Object.keys(specs).length) localStorage.setItem(key, JSON.stringify(specs));
  else localStorage.removeItem(key);
}

function esc(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/"/g, "&quot;");
}

// ─── Undo snapshots ────────────────────────────────────────────────────────────

const DAY_PARTS = ["custom", "removed", "order", "spec"];

function snapshot(slug) {
  const raw = {};
  DAY_PARTS.forEach((p) => {
    raw[p] = localStorage.getItem(`${CONFIG.bodyPart}-${p}-${slug}`);
  });
  return { slug, raw, done: { ...doneState } };
}

function restoreSnapshot(snap) {
  DAY_PARTS.forEach((p) => {
    const key = `${CONFIG.bodyPart}-${p}-${snap.slug}`;
    if (snap.raw[p] === null) localStorage.removeItem(key);
    else localStorage.setItem(key, snap.raw[p]);
  });
  doneState = snap.done;
  saveDoneState();
  refresh();
}

function dayChanges(slug) {
  return {
    added: loadCustom(slug).length,
    removed: loadRemoved(slug).size,
    reordered: !!loadOrder(slug),
    specs: Object.keys(loadSpecs(slug)).length,
  };
}

function dayChanged(slug) {
  const c = dayChanges(slug);
  return !!(c.added || c.removed || c.reordered || c.specs);
}

// ─── Day choice ────────────────────────────────────────────────────────────────

const WEEK = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
const WEEKDAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function todaySlug() {
  return WEEK[new Date().getDay()];
}

// Today if it is a workout day, else the next workout day.
function startSlot() {
  const today = new Date().getDay();
  for (let step = 0; step < 7; step++) {
    const slug = WEEK[(today + step) % 7];
    if (SLOTS[slug]) return slug;
  }
  return Object.keys(SLOTS)[0];
}

function renderRestNote() {
  const el = document.getElementById("rest-note");
  if (SLOTS[todaySlug()]) {
    el.classList.add("hidden");
    return;
  }
  const nextSlug = startSlot();
  const next = SLOTS[nextSlug];
  const rest = `<strong>${WEEKDAY_NAMES[new Date().getDay()]} is a rest day.</strong>`;
  el.innerHTML =
    currentSlot === nextSlug
      ? `${rest} Here is ${esc(next.title)}, your next workout.`
      : `${rest} Your next workout is ${esc(next.title)}.`;
  el.classList.remove("hidden");
}

// ─── Render ────────────────────────────────────────────────────────────────────

let editing = false;

function renderTabs() {
  const today = todaySlug();
  document.getElementById("tab-container").innerHTML = Object.entries(SLOTS)
    .map(
      ([slug, s]) =>
        `<button type="button" class="tab${slug === today ? " is-today" : ""}" data-slot="${slug}"` +
        `${slug === today ? ' aria-current="date"' : ""} aria-label="${s.title}${slug === today ? ", today" : ""}"` +
        ` onclick="setSlot('${slug}')">${s.tabLabel}</button>`,
    )
    .join("");
}

function exBlock(slug, key, displayNum, ex, isCustom, isRehab, builtinIdx, specs) {
  const isDone = !!doneState[key];
  const spec = specs[key] != null ? specs[key] : ex.spec;
  const deleteBtn = !editing
    ? ""
    : isCustom
      ? `<button type="button" class="ex-delete-btn" onclick="event.stopPropagation();deleteCustom('${slug}',${parseInt(key.split("-c")[1])})" aria-label="Remove ${esc(ex.name)}">×</button>`
      : `<button type="button" class="ex-delete-btn" onclick="event.stopPropagation();removeBuiltin('${slug}',${builtinIdx})" aria-label="Remove ${esc(ex.name)}">×</button>`;
  const classes = [
    "ex",
    isDone ? "done" : "",
    isCustom ? "ex-custom" : "",
    isRehab ? "ex-rehab" : "",
  ]
    .filter(Boolean)
    .join(" ");
  const cue = cueFor(ex.name, ex.notes);

  return `
  <div class="block" data-key="${key}"${editing ? ' draggable="true"' : ""}>
    <div class="${classes}" id="ex-${key}">
      <div class="ex-head" onclick="toggleDone('${key}')">
        ${editing ? '<span class="drag-handle" aria-label="Drag to reorder" title="Drag to reorder">⠿</span>' : ""}
        <span class="ex-num">${String(displayNum).padStart(2, "0")}</span>
        <span class="ex-name">${esc(ex.name)}${videoLink(ex.name)}</span>
        <span class="ex-spec" role="button" tabindex="0" title="Edit sets and reps" aria-label="${esc(spec || "No sets and reps")}. Edit"
          onclick="event.stopPropagation();editSpec('${key}')"
          onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();event.stopPropagation();editSpec('${key}')}">${esc(spec || "+ spec")}</span>
        ${deleteBtn}
        <button type="button" class="ex-done-btn" aria-pressed="${isDone}" aria-label="Done: ${esc(ex.name)}">✓</button>
      </div>
      ${cue ? `<div class="ex-notes">${cue}</div>` : ""}
    </div>
  </div>`;
}

function renderExercises(slug) {
  const s = SLOTS[slug];
  const custom = loadCustom(slug);
  const removed = loadRemoved(slug);
  const savedOrder = loadOrder(slug);
  const currentKeys = getCurrentKeys(slug);
  const specs = loadSpecs(slug);
  let html = "";
  let displayNum = 1;

  if (savedOrder) {
    // Custom order — flat list, no section headers
    const order = [
      ...savedOrder.filter((k) => currentKeys.includes(k)),
      ...currentKeys.filter((k) => !savedOrder.includes(k)),
    ];
    order.forEach((key) => {
      const { ex, isCustom, isRehab, builtinIdx } = getExByKey(slug, key);
      if (ex)
        html += exBlock(slug, key, displayNum++, ex, isCustom, isRehab, builtinIdx, specs);
    });
  } else {
    // Default order — section headers visible
    let flatIdx = 0;
    let firstSection = true;

    if (s.sections) {
      s.sections.forEach((sec) => {
        let secHtml = "";
        sec.exercises.forEach((ex) => {
          if (!removed.has(flatIdx)) {
            secHtml += exBlock(slug, `${slug}-${flatIdx}`, displayNum++, ex, false, !!sec.isRehab, flatIdx, specs);
          }
          flatIdx++;
        });
        if (secHtml) {
          html += `<div class="section-header${firstSection ? " first" : ""}">${sec.name}</div>`;
          html += secHtml;
          firstSection = false;
        }
      });
    } else {
      s.exercises.forEach((ex) => {
        if (!removed.has(flatIdx)) {
          html += exBlock(slug, `${slug}-${flatIdx}`, displayNum++, ex, false, false, flatIdx, specs);
        }
        flatIdx++;
      });
    }

    if (custom.length) {
      html += `<div class="section-header${firstSection ? " first" : ""}">Added</div>`;
      custom.forEach((ex, i) => {
        html += exBlock(slug, `${slug}-c${i}`, displayNum++, ex, true, false, undefined, specs);
      });
    }
  }

  if (!currentKeys.length)
    html += `<div class="empty-session">${editing ? "Search below to add an exercise." : "No exercises. Tap Edit to add some."}</div>`;

  document.getElementById("exercise-list").innerHTML = html;
  renderRestore(slug);

  if (!editing) return;

  document
    .querySelectorAll("#exercise-list .block[data-key]")
    .forEach((block) => {
      block.addEventListener("dragstart", onDragStart);
      block.addEventListener("dragend", onDragEnd);
      block.addEventListener("dragover", onDragOver);
      block.addEventListener("dragleave", onDragLeave);
      block.addEventListener("drop", onDrop);
    });
  document.querySelectorAll("#exercise-list .drag-handle").forEach((handle) => {
    handle.addEventListener("click", (e) => e.stopPropagation());
    handle.addEventListener("touchstart", onHandleTouchStart, {
      passive: false,
    });
    handle.addEventListener("touchmove", onHandleTouchMove, { passive: false });
    handle.addEventListener("touchend", onHandleTouchEnd);
  });
}

function renderRestore(slug) {
  const el = document.getElementById("program-restore");
  el.classList.toggle("hidden", !dayChanged(slug));
  el.querySelector("button").textContent = `Restore the original ${SLOTS[slug].title}`;
}

function renderAvoid(slug) {
  const s = SLOTS[slug];
  const el = document.getElementById("avoid-section");
  if (!s.avoid || !s.avoid.length) {
    el.innerHTML = "";
    return;
  }
  el.innerHTML = `<div class="avoid-block">
    <div class="avoid-label">avoid today</div>
    ${s.avoid.map((a) => `<div class="avoid-item">${a}</div>`).join("")}
  </div>`;
}

function refresh() {
  renderExercises(currentSlot);
  renderAddResults();
  updateProgress(currentSlot);
}

function setSlot(slug) {
  currentSlot = slug;
  const s = SLOTS[slug];
  document.getElementById("slot-label").textContent = s.label;
  document.querySelectorAll(".tab").forEach((t) => {
    const on = t.dataset.slot === slug;
    t.classList.toggle("active", on);
    t.setAttribute("aria-pressed", on ? "true" : "false");
  });
  renderAvoid(slug);
  renderRestNote();
  refresh();
}

// ─── Edit mode ─────────────────────────────────────────────────────────────────

function setEditing(on) {
  editing = on;
  const btn = document.getElementById("program-edit");
  btn.textContent = on ? "Done" : "Edit";
  btn.setAttribute("aria-expanded", on ? "true" : "false");
  btn.classList.toggle("is-on", on);
  document.getElementById("program-add").classList.toggle("hidden", !on);
  document.getElementById("program-block").classList.toggle("is-editing", on);
  refresh();
}

function toggleEdit() {
  setEditing(!editing);
}

// ─── Add / remove / reorder ────────────────────────────────────────────────────

function countInDay(slug, name) {
  return getCurrentKeys(slug).filter((k) => {
    const { ex } = getExByKey(slug, k);
    return ex && ex.name === name;
  }).length;
}

function renderAddResults() {
  const input = document.getElementById("add-ex-search");
  const el = document.getElementById("add-ex-results");
  if (!editing) {
    el.innerHTML = "";
    return;
  }
  const q = input.value.toLowerCase().trim();
  if (!q) {
    el.innerHTML = `<div class="results-empty">Type a name to search the library.</div>`;
    return;
  }
  const lib = window.EXERCISES || [];
  const hits = lib.filter((ex) => ex.name.toLowerCase().includes(q)).slice(0, 20);
  if (!hits.length) {
    el.innerHTML = `<div class="results-empty">Not in the library. Try another name.</div>`;
    return;
  }
  el.innerHTML = hits
    .map((ex) => {
      const n = countInDay(currentSlot, ex.name);
      return `<div class="result-item${n ? " in-session" : ""}" onclick="addExercise(${lib.indexOf(ex)})">
          <span class="result-name">${esc(ex.name)}${videoLink(ex.name)}</span>
          <span class="result-muscle">${esc(ex.spec || "")}</span>
          <button type="button" class="result-add" aria-label="${n ? `Add ${esc(ex.name)} again. In this day ${n} times` : `Add ${esc(ex.name)}`}">${n ? `✓ ${n}` : "+"}</button>
        </div>`;
    })
    .join("");
}

function addExercise(i) {
  const pick = window.EXERCISES[i];
  if (!pick) return;
  const slug = currentSlot;
  const before = snapshot(slug);
  const custom = loadCustom(slug);
  custom.push({ name: pick.name, spec: pick.spec });
  delete doneState[`${slug}-c${custom.length - 1}`];
  saveDoneState();
  saveCustom(slug, custom);
  const saved = loadOrder(slug);
  if (saved) {
    saved.push(`${slug}-c${custom.length - 1}`);
    saveOrder(slug, saved);
  }
  refresh();
  showToast(`Added to ${SLOTS[slug].title}`, () => restoreSnapshot(before));
}

function deleteCustom(slug, i) {
  const before = snapshot(slug);
  const custom = loadCustom(slug);
  const name = custom[i] && custom[i].name;
  const saved = loadOrder(slug);
  if (saved) {
    const newOrder = saved
      .filter((k) => k !== `${slug}-c${i}`)
      .map((k) => {
        const m = k.match(new RegExp(`^${slug}-c(\\d+)$`));
        return m && parseInt(m[1]) > i ? `${slug}-c${parseInt(m[1]) - 1}` : k;
      });
    saveOrder(slug, newOrder);
  }
  const specs = loadSpecs(slug);
  custom.forEach((_, idx) => {
    if (idx > i)
      doneState[`${slug}-c${idx - 1}`] = !!doneState[`${slug}-c${idx}`];
    if (idx === custom.length - 1) delete doneState[`${slug}-c${idx}`];
  });
  delete specs[`${slug}-c${i}`];
  saveSpecs(slug, specs);
  custom.splice(i, 1);
  saveCustom(slug, custom);
  saveDoneState();
  refresh();
  showToast(`Removed ${name}`, () => restoreSnapshot(before));
}

function removeBuiltin(slug, flatIdx) {
  const before = snapshot(slug);
  const removed = loadRemoved(slug);
  removed.add(flatIdx);
  delete doneState[`${slug}-${flatIdx}`];
  saveDoneState();
  saveRemoved(slug, removed);
  refresh();
  showToast(`Removed ${flatBuiltin(slug)[flatIdx].name}`, () => restoreSnapshot(before));
}

function restoreOriginal() {
  const slug = currentSlot;
  const s = SLOTS[slug];
  const c = dayChanges(slug);
  const parts = [];
  const n = (k) => `${k} exercise${k === 1 ? "" : "s"}`;
  if (c.removed) parts.push(`brings back ${n(c.removed)} you removed`);
  if (c.added) parts.push(`removes ${n(c.added)} you added`);
  if (c.reordered) parts.push("resets the order");
  if (c.specs) parts.push("resets your sets and reps");
  const text = parts.length
    ? `This ${parts.join(", ")}. Your ticks stay.`
    : "Your ticks stay.";
  askConfirm({
    title: `Restore the original ${s.title}?`,
    text: text.charAt(0).toUpperCase() + text.slice(1),
    confirm: "Restore",
    cancel: "Keep my changes",
  }).then((ok) => {
    if (!ok) return;
    const before = snapshot(slug);
    Object.keys(doneState).forEach((k) => {
      if (k.startsWith(`${slug}-c`)) delete doneState[k];
    });
    saveDoneState();
    DAY_PARTS.forEach((p) => localStorage.removeItem(`${CONFIG.bodyPart}-${p}-${slug}`));
    refresh();
    showToast(`Restored ${s.title}`, () => restoreSnapshot(before));
  });
}

// ─── Spec editing ──────────────────────────────────────────────────────────────

function editSpec(key) {
  const slug = currentSlot;
  const span = document.querySelector(`#ex-${CSS.escape(key)} .ex-spec`);
  if (!span) return;
  const { ex, isCustom } = getExByKey(slug, key);
  if (!ex) return;
  const specs = loadSpecs(slug);
  const current = specs[key] != null ? specs[key] : ex.spec;

  const input = document.createElement("input");
  input.className = "spec-edit-input";
  input.value = current || "";
  input.setAttribute("aria-label", `Sets and reps for ${ex.name}`);
  input.addEventListener("click", (e) => e.stopPropagation());

  function commit() {
    const val = input.value.trim();
    if (val && val !== current) {
      if (isCustom) {
        const custom = loadCustom(slug);
        const i = parseInt(key.split("-c")[1]);
        custom[i].spec = val;
        saveCustom(slug, custom);
      } else if (val === ex.spec) {
        delete specs[key];
        saveSpecs(slug, specs);
      } else {
        specs[key] = val;
        saveSpecs(slug, specs);
      }
    }
    refresh();
  }

  input.addEventListener("blur", commit);
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      input.blur();
    }
    if (e.key === "Escape") {
      input.removeEventListener("blur", commit);
      refresh();
    }
  });

  span.replaceWith(input);
  input.focus();
  input.select();
}

// ─── Desktop drag ──────────────────────────────────────────────────────────────

let dragKey = null;

function onDragStart(e) {
  dragKey = e.currentTarget.dataset.key;
  e.dataTransfer.effectAllowed = "move";
  const el = e.currentTarget;
  setTimeout(() => el.classList.add("dragging"), 0);
}

function onDragEnd(e) {
  e.currentTarget.classList.remove("dragging");
  document
    .querySelectorAll("#exercise-list .block")
    .forEach((b) => b.classList.remove("drag-over"));
  dragKey = null;
}

function onDragOver(e) {
  e.preventDefault();
  if (e.currentTarget.dataset.key === dragKey) return;
  document
    .querySelectorAll("#exercise-list .block")
    .forEach((b) => b.classList.remove("drag-over"));
  e.currentTarget.classList.add("drag-over");
}

function onDragLeave(e) {
  e.currentTarget.classList.remove("drag-over");
}

function onDrop(e) {
  e.preventDefault();
  const targetKey = e.currentTarget.dataset.key;
  if (!dragKey || dragKey === targetKey) return;
  document
    .querySelectorAll("#exercise-list .block")
    .forEach((b) => b.classList.remove("drag-over"));

  const keys = getCurrentKeys(currentSlot);
  const saved = loadOrder(currentSlot);
  const order = saved
    ? [
        ...saved.filter((k) => keys.includes(k)),
        ...keys.filter((k) => !saved.includes(k)),
      ]
    : [...keys];

  const from = order.indexOf(dragKey);
  const to = order.indexOf(targetKey);
  if (from === -1 || to === -1) return;

  order.splice(to, 0, order.splice(from, 1)[0]);
  saveOrder(currentSlot, order);
  refresh();
}

// ─── Touch drag (via handle) ───────────────────────────────────────────────────

let touchDragEl = null;

function onHandleTouchStart(e) {
  e.preventDefault();
  touchDragEl = e.currentTarget.closest(".block[data-key]");
  touchDragEl.classList.add("dragging");
}

function onHandleTouchMove(e) {
  e.preventDefault();
  if (!touchDragEl) return;
  const touch = e.touches[0];

  // Make drag source invisible to hit-testing to find what's underneath
  touchDragEl.style.pointerEvents = "none";
  const elBelow = document.elementFromPoint(touch.clientX, touch.clientY);
  touchDragEl.style.pointerEvents = "";

  const target = elBelow?.closest("#exercise-list .block[data-key]");
  if (!target || target === touchDragEl) return;

  const parent = touchDragEl.parentNode;
  const blocks = [...parent.querySelectorAll(":scope > .block[data-key]")];
  const from = blocks.indexOf(touchDragEl);
  const to = blocks.indexOf(target);
  if (from === -1 || to === -1) return;

  parent.insertBefore(touchDragEl, from < to ? target.nextSibling : target);
}

function onHandleTouchEnd() {
  if (!touchDragEl) return;
  touchDragEl.classList.remove("dragging");

  const keys = [
    ...document.querySelectorAll("#exercise-list .block[data-key]"),
  ].map((b) => b.dataset.key);
  saveOrder(currentSlot, keys);

  touchDragEl = null;
  refresh();
}

// ─── Progress / done ───────────────────────────────────────────────────────────

function toggleDone(key) {
  doneState[key] = !doneState[key];
  saveDoneState();
  const el = document.getElementById("ex-" + key);
  el.classList.toggle("done", doneState[key]);
  const btn = el.querySelector(".ex-done-btn");
  if (btn) btn.setAttribute("aria-pressed", doneState[key] ? "true" : "false");
  updateProgress(currentSlot);
}

function dayKeys(slug) {
  return getCurrentKeys(slug);
}

function updateProgress(slug) {
  const keys = dayKeys(slug);
  const total = keys.length;
  const done = keys.filter((k) => doneState[k]).length;
  const pct = total ? (done / total) * 100 : 0;
  document.getElementById("prog-fill").style.width = pct + "%";
  document.getElementById("prog-text").textContent = `${done} / ${total} done`;
  document.getElementById("program-untick").disabled = done === 0;
}

function untickAll() {
  const slug = currentSlot;
  const keys = dayKeys(slug).filter((k) => doneState[k]);
  if (!keys.length) return;
  const before = snapshot(slug);
  keys.forEach((k) => delete doneState[k]);
  saveDoneState();
  refresh();
  showToast(`Unticked ${SLOTS[slug].title}`, () => restoreSnapshot(before));
}

function updateClock() {
  const clock = document.getElementById("clock");
  if (!clock) return;
  const now = new Date();
  clock.textContent =
    String(now.getHours()).padStart(2, "0") +
    ":" +
    String(now.getMinutes()).padStart(2, "0");
}

// ─── Init ──────────────────────────────────────────────────────────────────────
renderTabs();
updateClock();
setInterval(updateClock, 10000);
setSlot(startSlot());
