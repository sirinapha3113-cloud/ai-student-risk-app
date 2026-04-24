const TOTAL_DAYS = 30;

function getRiskLevel(risk) {
  if (risk >= 70) return "🔴 เสี่ยงสูง";
  if (risk >= 40) return "🟡 เสี่ยง";
  return "🟢 ปกติ";
}
let students = [];

function uploadCSV() {
  const fileInput = document.getElementById("fileInput");
  const file = fileInput.files[0];

  if (!file) {
    alert("กรุณาเลือกไฟล์ก่อน");
    return;
  }

  const reader = new FileReader();

  reader.onload = function (e) {
    const text = e.target.result;
    const rows = text.split("\n");

    students = [];

    for (let i = 1; i < rows.length; i++) {
      let cols = rows[i].split(",");

      if (cols.length < 5) continue;

      let student = {
        name: cols[0],
        absence: Number(cols[1]),
        homeworkDone: Number(cols[2]),
        homeworkTotal: Number(cols[3]),
        score: Number(cols[4])
      };

      students.push(student);
    }

    render();
    renderRiskStudents();
    renderDashboard();
    renderChart();
  };

  reader.readAsText(file);
}

  reader.readAsText(file);


function render() {
  let list = document.getElementById("student-list");
  list.innerHTML = "";

  students.forEach((s, index) => {
    let risk = calculateRisk(s);
    let level = getRiskLevel(risk);

    let riskClass = "risk-low";
    if (risk >= 70) riskClass = "risk-high";
    else if (risk >= 40) riskClass = "risk-medium";

    list.innerHTML += `
      <div class="card ${riskClass}">
        <b>${index + 1}. ${s.name}</b><br>
        ขาด: ${s.absence}/30 |
        งาน: ${s.homeworkDone}/${s.homeworkTotal} |
        คะแนน: ${s.score}<br>
        👉 ความเสี่ยง: ${risk}% (${level})
      </div>
    `;
  });
}
function renderRiskStudents() {
  let riskList = document.getElementById("risk-list");
  riskList.innerHTML = "";

  students.forEach((s) => {
    let risk = calculateRisk(s);

    if (risk >= 40) {
      let advice = getAdvice(s);
      let reason = getReason(s);

      riskList.innerHTML += `
        <div class="card risk-medium">
          ⚠️ ${s.name} - ความเสี่ยง ${risk}% <br>
          📌 สาเหตุ: ${reason} <br>
          💡 แนะนำ: ${advice}
        </div>
      `;
    }
  });
}
function getAdvice(s) {
  let advice = [];

  if ((s.absence / TOTAL_DAYS) > 0.15) {
    advice.push("ควรติดตามการเข้าเรียน");
  }

  if ((s.homeworkDone / s.homeworkTotal) < 0.6){
    advice.push("ควรติดตามการส่งงาน");
  }

  if (s.score < 50) {
    advice.push("ควรเสริมพื้นฐานวิชา");
  }

  if (advice.length === 0) {
    return "ไม่มีข้อแนะนำ";
  }

  return advice.join(" | ");
}
function renderDashboard() {
  let total = students.length;
  let riskCount = 0;
  let highRisk = 0;

  students.forEach(s => {
    let risk = calculateRisk(s);

    if (risk >= 40) riskCount++;
    if (risk >= 70) highRisk++;
  });

  let dashboard = document.getElementById("dashboard");

  dashboard.innerHTML = `
    <p>👨‍🎓 นักเรียนทั้งหมด: ${total} คน</p>
    <p>🟡 กลุ่มเสี่ยง: ${riskCount} คน</p>
    <p>🔴 เสี่ยงสูง: ${highRisk} คน</p>
  `;
}
function renderChart() {
  let low = 0;
  let medium = 0;
  let high = 0;

  students.forEach(s => {
    let risk = calculateRisk(s);

    if (risk >= 70) high++;
    else if (risk >= 40) medium++;
    else low++;
  });

  const ctx = document.getElementById('riskChart');

  new Chart(ctx, {
    type: 'pie',
    data: {
      labels: ['ปกติ', 'เสี่ยง', 'เสี่ยงสูง'],
      datasets: [{
        data: [low, medium, high],
        backgroundColor: ['green', 'orange', 'red']
      }]
    }
  });
}
function getReason(s) {
  let reasons = [];

  if ((s.absence / TOTAL_DAYS) > 0.15){
    reasons.push("ขาดเรียนบ่อย");
  }

if ((s.homeworkDone / s.homeworkTotal) < 0.6){
    reasons.push("ส่งงานน้อย");
  }

  if (s.score < 50) {
    reasons.push("คะแนนต่ำ");
  }

  if (reasons.length === 0) {
    return "ไม่มีปัจจัยเสี่ยงชัดเจน";
  }

  return reasons.join(" + ");
}
function calculateRisk(s) {
  let absencePercent = (s.absence / TOTAL_DAYS) * 100;
  let homeworkPercent = (s.homeworkDone / s.homeworkTotal) * 100;

  let absenceRisk = absencePercent;
  let homeworkRisk = 100 - homeworkPercent;
  let scoreRisk = 100 - s.score;

  let risk = (absenceRisk * 0.4) +
             (homeworkRisk * 0.3) +
             (scoreRisk * 0.3);

  return Math.round(risk);
}