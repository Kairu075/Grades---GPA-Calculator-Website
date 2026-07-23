
function parseInput(id) {
  const el = document.getElementById(id);
  const raw = el.value.trim();
  if (raw === '') return null;

  if (raw.includes('/')) {
    const parts = raw.split('/');
    if (parts.length !== 2) return null;
    const score = parseFloat(parts[0]);
    const max = parseFloat(parts[1]);
    if (isNaN(score) || isNaN(max) || max <= 0) return null;
    let pct = (score / max) * 100;
    if (pct < 0) pct = 0;
    if (pct > 100) pct = 100;
    return pct;
  }

  let pct = parseFloat(raw);
  if (isNaN(pct)) return null;
  if (pct < 0) { pct = 0; el.value = 0; }
  if (pct > 100) { pct = 100; el.value = 100; }
  return pct;
}

// Shows the converted percentage under a field, but only when the field
// actually holds a raw score (e.g. "15/25") — a plain percentage entry
function updatePctHint(id) {
  const hintEl = document.getElementById(`${id}_pct`);
  if (!hintEl) return;
  const raw = document.getElementById(id).value.trim();
  if (!raw.includes('/')) {
    hintEl.textContent = '';
    return;
  }
  const pct = parseInput(id);
  hintEl.textContent = pct === null ? 'Invalid — use score/total' : `= ${pct.toFixed(2)}%`;
}

function attachRawScoreHint(id) {
  document.getElementById(id).addEventListener('input', () => updatePctHint(id));
}

function average(ids) {
  let sum = 0, count = 0;
  ids.forEach(id => {
    const val = parseInput(id);
    if (val !== null) {
      sum += val;
      count++;
    }
  });
  return count ? sum / count : 0;
}

// Class Standing = 60% Quizzes + 20% Assignments + 20% Laboratory
function computeCS(prefix) {
  const quizAvg = average([`${prefix}_quiz1`, `${prefix}_quiz2`, `${prefix}_quiz3`]);
  const assignAvg = average([`${prefix}_assign1`, `${prefix}_assign2`, `${prefix}_assign3`]);
  const labAvg = average([`${prefix}_lab1`, `${prefix}_lab2`, `${prefix}_lab3`]);
  const cs = 0.6 * quizAvg + 0.2 * assignAvg + 0.2 * labAvg;
  return { quizAvg, assignAvg, labAvg, cs };
}

// GPA conversion and descriptive rating, plus a badge class for styling
function getGPAAndDesc(grade) {
  if (grade >= 94 && grade <= 100) return { gpa: "1.00", desc: "Excellent", cls: "grade-excellent" };
  if (grade >= 88.5 && grade < 94) return { gpa: "1.25", desc: "Superior", cls: "grade-excellent" };
  if (grade >= 83 && grade < 88.5) return { gpa: "1.50", desc: "Meritorious", cls: "grade-excellent" };
  if (grade >= 77.5 && grade < 83) return { gpa: "1.75", desc: "Very Good", cls: "grade-good" };
  if (grade >= 72 && grade < 77.5) return { gpa: "2.00", desc: "Good", cls: "grade-good" };
  if (grade >= 66.5 && grade < 72) return { gpa: "2.25", desc: "Very Satisfactory", cls: "grade-good" };
  if (grade >= 61 && grade < 66.5) return { gpa: "2.50", desc: "Satisfactory", cls: "grade-fair" };
  if (grade >= 55.5 && grade < 61) return { gpa: "2.75", desc: "Fair", cls: "grade-fair" };
  if (grade >= 50 && grade < 55.5) return { gpa: "3.00", desc: "Passing", cls: "grade-fair" };
  if (grade >= 0 && grade < 50) return { gpa: "5.00", desc: "Failed", cls: "grade-fail" };
  return { gpa: "-", desc: "-", cls: "" };
}

// Updates the live sub-averages and the CS display for a term
function showAverages(prefix) {
  const { quizAvg, assignAvg, labAvg, cs } = computeCS(prefix);
  document.getElementById(`${prefix}_quiz_avg`).textContent = `Average: ${quizAvg.toFixed(2)}%`;
  document.getElementById(`${prefix}_assign_avg`).textContent = `Average: ${assignAvg.toFixed(2)}%`;
  document.getElementById(`${prefix}_lab_avg`).textContent = `Average: ${labAvg.toFixed(2)}%`;
  document.getElementById(`${prefix}_cs_display`).textContent = `CS: ${cs.toFixed(2)}%`;
  return cs;
}

function addAverageListeners(prefix) {
  const scoreIds = [`${prefix}_quiz1`, `${prefix}_quiz2`, `${prefix}_quiz3`,
   `${prefix}_assign1`, `${prefix}_assign2`, `${prefix}_assign3`,
   `${prefix}_lab1`, `${prefix}_lab2`, `${prefix}_lab3`];

  scoreIds.forEach(id => {
    document.getElementById(id).addEventListener('input', () => showAverages(prefix));
    attachRawScoreHint(id);
  });

  attachRawScoreHint(`${prefix}_exam`);
}

function setStepState(step, state) {
  const el = document.getElementById(`step_${step}`);
  el.classList.remove('is-active', 'is-complete');
  if (state) el.classList.add(state);
}

function showResult(prefix, { grade, gpaObj, tentativeLabel, tentativeValue }) {
  const panel = document.getElementById(`${prefix}_result_panel`);
  panel.hidden = false;

  if (tentativeLabel) {
    const row = document.getElementById(`${prefix}_tentative`);
    if (row) row.textContent = `${tentativeLabel}: ${tentativeValue.toFixed(2)}%`;
  }

  document.getElementById(`${prefix}_result`).textContent = `${grade.label}: ${grade.value.toFixed(2)}%`;
  document.getElementById(`${prefix}_gpa`).textContent = `Equivalent Grade: ${gpaObj.gpa}`;

  const descEl = document.getElementById(`${prefix}_desc`);
  descEl.textContent = gpaObj.desc;
  descEl.className = `result-badge ${gpaObj.cls}`;
}

function toggleFormulaPanel() {
  const panel = document.getElementById('formula_panel');
  const btn = document.getElementById('formula_toggle');
  const isHidden = panel.hidden;
  panel.hidden = !isHidden;
  btn.setAttribute('aria-expanded', String(isHidden));
}

// ---------- Term calculations ----------

// CS = 60% Quizzes + 20% Assignments + 20% Laboratory
// PG = 50% CS + 50% PE
function calcPrelim() {
  const cs = showAverages('prelim');
  const pe = parseInput('prelim_exam') || 0;
  const PG = 0.5 * cs + 0.5 * pe;

  sessionStorage.setItem('PG', PG);

  showResult('prelim', { grade: { label: 'Prelim Grade', value: PG }, gpaObj: getGPAAndDesc(PG) });

  // Carry the grade forward so Midterm can pick it up automatically
  const midInput = document.getElementById('mid_pg_input');
  if (!midInput.value) midInput.value = PG.toFixed(2);

  setStepState('prelim', 'is-complete');
  setStepState('mid', 'is-active');
}

// TMG = 50% CS + 50% ME
// MG = 1/3 PG + 2/3 TMG
function calcMidterm() {
  let PG = parseInput('mid_pg_input');
  if (PG === null) {
    const stored = parseFloat(sessionStorage.getItem('PG'));
    if (!isNaN(stored)) PG = stored;
  }

  const errorEl = document.getElementById('mid_error');
  if (PG === null) {
    errorEl.hidden = false;
    return;
  }
  errorEl.hidden = true;

  const cs = showAverages('mid');
  const me = parseInput('mid_exam') || 0;
  const TMG = 0.5 * cs + 0.5 * me;
  const MG = (1 / 3) * PG + (2 / 3) * TMG;

  sessionStorage.setItem('MG', MG);

  showResult('mid', {
    grade: { label: 'Midterm Grade', value: MG },
    gpaObj: getGPAAndDesc(MG),
    tentativeLabel: 'Tentative Midterm Grade (TMG)',
    tentativeValue: TMG
  });

  const finInput = document.getElementById('fin_mg_input');
  if (!finInput.value) finInput.value = MG.toFixed(2);

  setStepState('mid', 'is-complete');
  setStepState('fin', 'is-active');
}

// TFG = 50% CS + 50% FE
// FG = 1/3 MG + 2/3 TFG
function calcFinal() {
  let MG = parseInput('fin_mg_input');
  if (MG === null) {
    const stored = parseFloat(sessionStorage.getItem('MG'));
    if (!isNaN(stored)) MG = stored;
  }

  const errorEl = document.getElementById('fin_error');
  if (MG === null) {
    errorEl.hidden = false;
    return;
  }
  errorEl.hidden = true;

  const cs = showAverages('fin');
  const fe = parseInput('fin_exam') || 0;
  const TFG = 0.5 * cs + 0.5 * fe;
  const FG = (1 / 3) * MG + (2 / 3) * TFG;

  showResult('fin', {
    grade: { label: 'Final Grade', value: FG },
    gpaObj: getGPAAndDesc(FG),
    tentativeLabel: 'Tentative Final Grade (TFG)',
    tentativeValue: TFG
  });

  setStepState('fin', 'is-complete');
}

// ---------- Reset ----------

function resetTerm(prefix) {
  document.querySelectorAll(`#card_${prefix} input`).forEach(el => (el.value = ''));
  document.querySelectorAll(`#card_${prefix} .subresult`).forEach(el => (el.textContent = 'Average: —'));
  document.querySelectorAll(`#card_${prefix} .pct-hint`).forEach(el => (el.textContent = ''));
  document.getElementById(`${prefix}_cs_display`).textContent = 'CS: —';

  const panel = document.getElementById(`${prefix}_result_panel`);
  if (panel) panel.hidden = true;

  const errorEl = document.getElementById(`${prefix}_error`);
  if (errorEl) errorEl.hidden = true;

  if (prefix === 'prelim') {
    sessionStorage.removeItem('PG');
    setStepState('prelim', 'is-active');
    setStepState('mid', null);
    setStepState('fin', null);
  } else if (prefix === 'mid') {
    sessionStorage.removeItem('MG');
    setStepState('mid', 'is-active');
    setStepState('fin', null);
  } else {
    setStepState('fin', 'is-active');
  }
}

// ---------- Init ----------

window.onload = function () {
  addAverageListeners('prelim');
  addAverageListeners('mid');
  addAverageListeners('fin');
};