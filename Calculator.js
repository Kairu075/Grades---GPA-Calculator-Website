function average(ids) {
  let sum = 0, count = 0;
  ids.forEach(id => {
    let val = parseFloat(document.getElementById(id).value);
    if (!isNaN(val)) {
      sum += val;
      count++;
    }
  });
  return count ? sum / count : 0;
}

// GPA conversion and descriptive rating
function getGPAAndDesc(grade) {
  if (grade >= 94 && grade <= 100) return {gpa: "1.00", desc: "Excellent"};
  if (grade >= 88.5 && grade < 94) return {gpa: "1.25", desc: "Superior"};
  if (grade >= 83 && grade < 88.5) return {gpa: "1.50", desc: "Meritorious"};
  if (grade >= 77.5 && grade < 83) return {gpa: "1.75", desc: "Very Good"};
  if (grade >= 72 && grade < 77.5) return {gpa: "2.00", desc: "Good"};
  if (grade >= 66.5 && grade < 72) return {gpa: "2.25", desc: "Very Satisfactory"};
  if (grade >= 61 && grade < 66.5) return {gpa: "2.50", desc: "Satisfactory"};
  if (grade >= 55.5 && grade < 61) return {gpa: "2.75", desc: "Fair"};
  if (grade >= 50 && grade < 55.5) return {gpa: "3.00", desc: "Passing"};
  if (grade >= 0 && grade < 50) return {gpa: "5.00", desc: "Failed"};
  return {gpa: "-", desc: "-"};
}

// Show averages for a section
function showAverages(prefix) {
  const quizAvg = average([`${prefix}_quiz1`, `${prefix}_quiz2`, `${prefix}_quiz3`]);
  const assignAvg = average([`${prefix}_assign1`, `${prefix}_assign2`, `${prefix}_assign3`]);
  const labAvg = average([`${prefix}_lab1`, `${prefix}_lab2`, `${prefix}_lab3`]);
  document.getElementById(`${prefix}_quiz_avg`).textContent = quizAvg ? `Quiz Average: ${quizAvg.toFixed(2)}%` : '';
  document.getElementById(`${prefix}_assign_avg`).textContent = assignAvg ? `Assignment Average: ${assignAvg.toFixed(2)}%` : '';
  document.getElementById(`${prefix}_lab_avg`).textContent = labAvg ? `Lab Average: ${labAvg.toFixed(2)}%` : '';
}

function addAverageListeners(prefix) {
  [`quiz1`, `quiz2`, `quiz3`].forEach(suffix => {
    document.getElementById(`${prefix}_quiz1`).addEventListener('input', () => showAverages(prefix));
    document.getElementById(`${prefix}_quiz2`).addEventListener('input', () => showAverages(prefix));
    document.getElementById(`${prefix}_quiz3`).addEventListener('input', () => showAverages(prefix));
  });
  [`assign1`, `assign2`, `assign3`].forEach(suffix => {
    document.getElementById(`${prefix}_assign1`).addEventListener('input', () => showAverages(prefix));
    document.getElementById(`${prefix}_assign2`).addEventListener('input', () => showAverages(prefix));
    document.getElementById(`${prefix}_assign3`).addEventListener('input', () => showAverages(prefix));
  });
  [`lab1`, `lab2`, `lab3`].forEach(suffix => {
    document.getElementById(`${prefix}_lab1`).addEventListener('input', () => showAverages(prefix));
    document.getElementById(`${prefix}_lab2`).addEventListener('input', () => showAverages(prefix));
    document.getElementById(`${prefix}_lab3`).addEventListener('input', () => showAverages(prefix));
  });
}

function calcPrelim() {
  let q = average(["prelim_quiz1", "prelim_quiz2", "prelim_quiz3"]);
  let a = average(["prelim_assign1", "prelim_assign2", "prelim_assign3"]);
  let l = average(["prelim_lab1", "prelim_lab2", "prelim_lab3"]);
  let ex = parseFloat(document.getElementById("prelim_exam").value) || 0;
  let PCS = 0.6 * q + 0.2 * a + 0.2 * l;
  let PE = ex;
  let PG = 0.5 * PCS + 0.5 * PE;
  document.getElementById("prelim_result").textContent = "Prelim Grade: " + PG.toFixed(2) + "%";
  sessionStorage.setItem("PG", PG);
  sessionStorage.setItem("PE", PE);
  showAverages('prelim');
  // GPA and description
  const gpaObj = getGPAAndDesc(PG);
  document.getElementById("prelim_gpa").textContent = "Equivalent Grade: " + gpaObj.gpa;
  document.getElementById("prelim_desc").textContent = "Descriptive Rating: " + gpaObj.desc;
}

function calcMidterm() {
  let PG = parseFloat(document.getElementById("mid_pg_input").value);
  if (isNaN(PG)) {
    PG = parseFloat(sessionStorage.getItem("PG"));
  }
  if (isNaN(PG)) {
    alert("Please enter or compute your Prelim Grade first.");
    return;
  }
  let q = average(["mid_quiz1", "mid_quiz2", "mid_quiz3"]);
  let a = average(["mid_assign1", "mid_assign2", "mid_assign3"]);
  let l = average(["mid_lab1", "mid_lab2", "mid_lab3"]);
  let ex = parseFloat(document.getElementById("mid_exam").value) || 0;
  let MCS = 0.6 * q + 0.2 * a + 0.2 * l;
  let ME = ex;
  let midtermComponent = 0.5 * MCS + 0.5 * ME;
  let MG = (2 / 3) * midtermComponent + (1 / 3) * PG;
  document.getElementById("mid_result").textContent = "Midterm Grade: " + MG.toFixed(2) + "%";
  sessionStorage.setItem("MG", MG);
  sessionStorage.setItem("ME", ME);
  showAverages('mid');
  // GPA and description
  const gpaObj = getGPAAndDesc(MG);
  document.getElementById("mid_gpa").textContent = "Equivalent Grade: " + gpaObj.gpa;
  document.getElementById("mid_desc").textContent = "Descriptive Rating: " + gpaObj.desc;
}

function calcFinal() {
  let MG = parseFloat(document.getElementById("fin_mg_input").value);
  if (isNaN(MG)) {
    MG = parseFloat(sessionStorage.getItem("MG"));
  }
  if (isNaN(MG)) {
    alert("Please enter or compute your Midterm Grade first.");
    return;
  }
  let q = average(["fin_quiz1", "fin_quiz2", "fin_quiz3"]);
  let a = average(["fin_assign1", "fin_assign2", "fin_assign3"]);
  let l = average(["fin_lab1", "fin_lab2", "fin_lab3"]);
  let ex = parseFloat(document.getElementById("fin_exam").value) || 0;
  let FCS = 0.6 * q + 0.2 * a + 0.2 * l;
  let FE = ex;
  let finalComponent = 0.5 * FCS + 0.5 * FE;
  let FG = (2 / 3) * finalComponent + (1 / 3) * MG;
  document.getElementById("fin_result").textContent = "Final Grade: " + FG.toFixed(2) + "%";
  showAverages('fin');
  // GPA and description
  const gpaObj = getGPAAndDesc(FG);
  document.getElementById("fin_gpa").textContent = "Equivalent Grade: " + gpaObj.gpa;
  document.getElementById("fin_desc").textContent = "Descriptive Rating: " + gpaObj.desc;
}

// Add listeners for all inputs to update averages live
window.onload = function() {
  addAverageListeners('prelim');
  addAverageListeners('mid');
  addAverageListeners('fin');
};