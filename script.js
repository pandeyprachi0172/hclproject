const SUBJECTS = [
  { key: 'mathematics', label: 'Mathematics' },
  { key: 'programming', label: 'Programming' },
  { key: 'database_systems', label: 'Database Systems' },
  { key: 'data_structures', label: 'Data Structures' },
  { key: 'communication', label: 'Communication' }
];

const REQUIRED_COLS = [
  'student_id', 'student_name', 'department',
  'mathematics', 'programming', 'database_systems',
  'data_structures', 'communication', 'attendance_pct'
];

let allStudents = [];
let charts = {};

// ---------- Initialization ----------
document.addEventListener('DOMContentLoaded', () => {
  setupNavigation();
  setupFilters();
  setupImport();
  loadSampleData();
});

function setupNavigation() {
  const navItems = document.querySelectorAll('.nav-item');
  const sections = document.querySelectorAll('.view-section');
  const pageTitle = document.getElementById('pageTitle');
  const sidebar = document.getElementById('sidebar');

  navItems.forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.section;
      navItems.forEach(n => n.classList.remove('active'));
      btn.classList.add('active');
      sections.forEach(s => s.classList.remove('active'));
      document.getElementById(`section-${target}`).classList.add('active');
      pageTitle.textContent = btn.querySelector('span').textContent;
      sidebar.classList.remove('open');
    });
  });

  document.getElementById('menuToggle').addEventListener('click', () => {
    sidebar.classList.add('open');
  });
  document.getElementById('sidebarClose').addEventListener('click', () => {
    sidebar.classList.remove('open');
  });
}

function setupFilters() {
  document.getElementById('globalDeptFilter').addEventListener('change', renderAll);
  document.getElementById('resetFiltersBtn').addEventListener('click', () => {
    document.getElementById('globalDeptFilter').value = 'ALL';
    document.getElementById('recordSearch').value = '';
    document.getElementById('recordStatusFilter').value = 'ALL';
    document.getElementById('recordGradeFilter').value = 'ALL';
    renderAll();
  });

  ['recordSearch', 'recordStatusFilter', 'recordGradeFilter'].forEach(id => {
    document.getElementById(id).addEventListener('input', renderRecordsTable);
    document.getElementById(id).addEventListener('change', renderRecordsTable);
  });
}

// ---------- Data Loading & Cleaning ----------
async function loadSampleData() {
  try {
    const res = await fetch('data/students.csv');
    if (!res.ok) throw new Error('HTTP error');
    const text = await res.text();
    const { data } = parseAndCleanCSV(text);
    allStudents = data;
    document.getElementById('datasetLabel').textContent = `Sample Data (${allStudents.length} Students)`;
  } catch {
    // Fallback if opened directly via file:// without a local server
    allStudents = generateFallbackData();
    document.getElementById('datasetLabel').textContent = `Sample Data (${allStudents.length} Students)`;
  }
  populateDepartmentFilter();
  renderAll();
}

function parseAndCleanCSV(csvText) {
  const lines = csvText.trim().split(/\r?\n/).filter(l => l.trim().length > 0);
  if (lines.length < 2) {
    throw new Error('CSV file must contain a header row and at least one data row.');
  }

  const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
  const missingCols = REQUIRED_COLS.filter(c => !headers.includes(c));
  if (missingCols.length > 0) {
    throw new Error(`Missing required columns: ${missingCols.join(', ')}`);
  }

  const seenIds = new Set();
  let duplicatesRemoved = 0;
  let absentCount = 0;
  let missingFixed = 0;
  const cleaned = [];

  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(',').map(c => c.trim());
    if (cols.length < headers.length) continue;

    const row = {};
    headers.forEach((h, idx) => { row[h] = cols[idx]; });

    const id = row.student_id;
    if (!id) continue;
    if (seenIds.has(id)) {
      duplicatesRemoved++;
      continue;
    }
    seenIds.add(id);

    const marks = {};
    let sum = 0;
    let validSubjects = 0;

    SUBJECTS.forEach(sub => {
      const raw = (row[sub.key] || '').toUpperCase();
      if (raw === 'AB' || raw === 'ABSENT') {
        marks[sub.key] = null; // Absent documented as null, not 0
        absentCount++;
      } else {
        const num = parseFloat(raw);
        if (isNaN(num)) {
          marks[sub.key] = null;
          missingFixed++;
        } else {
          const clamped = Math.min(100, Math.max(0, num));
          marks[sub.key] = clamped;
          sum += clamped;
          validSubjects++;
        }
      }
    });

    let attendance = parseFloat(row.attendance_pct);
    if (isNaN(attendance)) {
      attendance = 75;
      missingFixed++;
    }
    attendance = Math.min(100, Math.max(0, attendance));

    const avgMarks = validSubjects > 0 ? +(sum / validSubjects).toFixed(1) : 0;
    const grade = computeGrade(avgMarks);
    const hasSubjectFail = SUBJECTS.some(s => marks[s.key] !== null && marks[s.key] < 35);
    const status = avgMarks >= 40 && !hasSubjectFail ? 'Pass' : 'Fail';

    cleaned.push({
      student_id: id,
      student_name: row.student_name || 'Unknown',
      department: row.department || 'General',
      ...marks,
      attendance_pct: +attendance.toFixed(1),
      total_marks: Math.round(sum),
      avg_marks: avgMarks,
      grade,
      status
    });
  }

  return {
    data: cleaned,
    stats: { total: cleaned.length, duplicatesRemoved, absentCount, missingFixed }
  };
}

function computeGrade(avg) {
  if (avg >= 90) return 'A+';
  if (avg >= 80) return 'A';
  if (avg >= 70) return 'B';
  if (avg >= 60) return 'C';
  if (avg >= 40) return 'D';
  return 'F';
}

function generateFallbackData() {
  const first = ['Aarav','Vivaan','Aditya','Vihaan','Arjun','Sai','Ananya','Diya','Saanvi','Kiara','Rohan','Neha','Kabir','Meera'];
  const last = ['Sharma','Verma','Patel','Gupta','Singh','Reddy','Nair','Iyer','Joshi','Mehta'];
  const depts = ['Computer Science','Data Science','Electronics','Mechanical','Information Tech'];
  const list = [];
  for (let i = 1; i <= 120; i++) {
    const att = 52 + ((i * 7) % 48);
    const base = Math.round(att * 0.55 + 22 + (i % 15));
    const m1 = i === 94 ? null : Math.min(100, Math.max(20, base + ((i * 3) % 15) - 7));
    const m2 = Math.min(100, Math.max(22, base + ((i * 5) % 15) - 6));
    const m3 = (i === 17 || i === 63) ? null : Math.min(100, Math.max(18, base + ((i * 2) % 15) - 8));
    const m4 = Math.min(100, Math.max(20, base + ((i * 4) % 15) - 7));
    const m5 = Math.min(100, Math.max(25, base + ((i * 6) % 15) - 5));
    const vals = [m1, m2, m3, m4, m5].filter(v => v !== null);
    const sum = vals.reduce((a, b) => a + b, 0);
    const avg = +(sum / vals.length).toFixed(1);
    const grade = computeGrade(avg);
    const status = avg >= 40 && vals.every(v => v >= 35) ? 'Pass' : 'Fail';
    list.push({
      student_id: `STU2026${String(i).padStart(3, '0')}`,
      student_name: `${first[i % first.length]} ${last[i % last.length]}`,
      department: depts[i % depts.length],
      mathematics: m1, programming: m2, database_systems: m3, data_structures: m4, communication: m5,
      attendance_pct: att, total_marks: sum, avg_marks: avg, grade, status
    });
  }
  return list;
}

function populateDepartmentFilter() {
  const select = document.getElementById('globalDeptFilter');
  const depts = [...new Set(allStudents.map(s => s.department))].sort();
  select.innerHTML = '<option value="ALL">All Departments</option>' +
    depts.map(d => `<option value="${d}">${d}</option>`).join('');
}

function getFilteredStudents() {
  const dept = document.getElementById('globalDeptFilter').value;
  return dept === 'ALL' ? allStudents : allStudents.filter(s => s.department === dept);
}

// ---------- Render All ----------
function renderAll() {
  const students = getFilteredStudents();
  renderOverview(students);
  renderPerformance(students);
  renderAttendance(students);
  renderRecordsTable();
  renderInsights(students);
}

function renderOverview(students) {
  const n = students.length;
  const avgMarks = n ? (students.reduce((a, s) => a + s.avg_marks, 0) / n).toFixed(1) : 0;
  const avgAtt = n ? (students.reduce((a, s) => a + s.attendance_pct, 0) / n).toFixed(1) : 0;
  const passCount = students.filter(s => s.status === 'Pass').length;
  const passPct = n ? ((passCount / n) * 100).toFixed(1) : 0;
  const atRisk = students.filter(s => s.avg_marks < 45 || s.attendance_pct < 75).length;

  document.getElementById('kpiTotalStudents').textContent = n;
  document.getElementById('kpiAvgMarks').textContent = `${avgMarks}%`;
  document.getElementById('kpiAvgAttendance').textContent = `${avgAtt}%`;
  document.getElementById('kpiPassRate').textContent = `${passPct}%`;
  document.getElementById('kpiAtRisk').textContent = atRisk;

  const subAvgs = getSubjectAverages(students);
  renderChart('overviewSubjectChart', 'bar', {
    labels: subAvgs.map(s => s.label),
    datasets: [{
      label: 'Average Marks',
      data: subAvgs.map(s => s.avg),
      backgroundColor: 'rgba(59, 130, 246, 0.75)',
      borderRadius: 6
    }]
  });

  const depts = [...new Set(students.map(s => s.department))].sort();
  const deptMarks = depts.map(d => {
    const grp = students.filter(s => s.department === d);
    return +(grp.reduce((a, s) => a + s.avg_marks, 0) / grp.length).toFixed(1);
  });
  const deptAtt = depts.map(d => {
    const grp = students.filter(s => s.department === d);
    return +(grp.reduce((a, s) => a + s.attendance_pct, 0) / grp.length).toFixed(1);
  });

  renderChart('overviewDeptChart', 'bar', {
    labels: depts,
    datasets: [
      { label: 'Avg Marks %', data: deptMarks, backgroundColor: '#3b82f6', borderRadius: 5 },
      { label: 'Avg Attendance %', data: deptAtt, backgroundColor: '#10b981', borderRadius: 5 }
    ]
  });
}

function renderPerformance(students) {
  const subAvgs = getSubjectAverages(students);
  renderChart('perfSubjectChart', 'bar', {
    labels: subAvgs.map(s => s.label),
    datasets: [{
      label: 'Subject Average',
      data: subAvgs.map(s => s.avg),
      backgroundColor: ['#3b82f6', '#6366f1', '#0ea5e9', '#14b8a6', '#8b5cf6'],
      borderRadius: 6
    }]
  });

  const grades = ['A+', 'A', 'B', 'C', 'D', 'F'];
  const gradeCounts = grades.map(g => students.filter(s => s.grade === g).length);
  renderChart('perfGradeChart', 'doughnut', {
    labels: grades,
    datasets: [{
      data: gradeCounts,
      backgroundColor: ['#10b981', '#3b82f6', '#0ea5e9', '#f59e0b', '#fb923c', '#ef4444'],
      borderWidth: 0
    }]
  });

  const pass = students.filter(s => s.status === 'Pass').length;
  const fail = students.length - pass;
  renderChart('perfPassFailChart', 'pie', {
    labels: ['Pass', 'Fail'],
    datasets: [{
      data: [pass, fail],
      backgroundColor: ['#10b981', '#ef4444'],
      borderWidth: 0
    }]
  });

  const top10 = [...students].sort((a, b) => b.avg_marks - a.avg_marks).slice(0, 10);
  const tbody = document.querySelector('#top10Table tbody');
  tbody.innerHTML = top10.map((s, idx) => `
    <tr>
      <td>#${idx + 1}</td>
      <td>${s.student_id}</td>
      <td>${s.student_name}</td>
      <td>${s.department}</td>
      <td><strong>${s.avg_marks}%</strong></td>
      <td>${s.grade}</td>
    </tr>
  `).join('');
}

function renderAttendance(students) {
  const n = students.length;
  const avgAtt = n ? (students.reduce((a, s) => a + s.attendance_pct, 0) / n).toFixed(1) : 0;
  const below75 = students.filter(s => s.attendance_pct < 75).sort((a, b) => a.attendance_pct - b.attendance_pct);
  const corr = pearsonCorrelation(students.map(s => s.attendance_pct), students.map(s => s.avg_marks));

  document.getElementById('attOverallPct').textContent = `${avgAtt}%`;
  document.getElementById('attBelow75Count').textContent = below75.length;
  document.getElementById('attCorrelation').textContent = corr.toFixed(2);
  document.getElementById('below75Badge').textContent = `${below75.length} Students`;

  const buckets = ['< 60%', '60–74%', '75–84%', '85–100%'];
  const counts = [
    students.filter(s => s.attendance_pct < 60).length,
    students.filter(s => s.attendance_pct >= 60 && s.attendance_pct < 75).length,
    students.filter(s => s.attendance_pct >= 75 && s.attendance_pct < 85).length,
    students.filter(s => s.attendance_pct >= 85).length
  ];
  renderChart('attDistChart', 'bar', {
    labels: buckets,
    datasets: [{
      label: 'Students',
      data: counts,
      backgroundColor: ['#ef4444', '#f59e0b', '#3b82f6', '#10b981'],
      borderRadius: 6
    }]
  });

  renderChart('attScatterChart', 'scatter', {
    datasets: [{
      label: 'Attendance vs Avg Marks',
      data: students.map(s => ({ x: s.attendance_pct, y: s.avg_marks })),
      backgroundColor: 'rgba(96, 165, 250, 0.75)'
    }]
  }, {
    scales: {
      x: { title: { display: true, text: 'Attendance %', color: '#94a3b8' }, ticks: { color: '#94a3b8' }, grid: { color: '#1e2d4d' } },
      y: { title: { display: true, text: 'Average Marks %', color: '#94a3b8' }, ticks: { color: '#94a3b8' }, grid: { color: '#1e2d4d' } }
    }
  });

  const tbody = document.querySelector('#below75Table tbody');
  if (below75.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" class="empty-state">No students below 75% attendance in this selection.</td></tr>';
    return;
  }
  tbody.innerHTML = below75.map(s => `
    <tr>
      <td>${s.student_id}</td>
      <td>${s.student_name}</td>
      <td>${s.department}</td>
      <td><strong style="color:#f87171">${s.attendance_pct}%</strong></td>
      <td>${s.avg_marks}%</td>
      <td><span class="status-pill ${s.status === 'Pass' ? 'status-pass' : 'status-fail'}">${s.status}</span></td>
    </tr>
  `).join('');
}

function renderRecordsTable() {
  const students = getFilteredStudents();
  const q = document.getElementById('recordSearch').value.trim().toLowerCase();
  const statusF = document.getElementById('recordStatusFilter').value;
  const gradeF = document.getElementById('recordGradeFilter').value;

  const filtered = students.filter(s => {
    const matchQ = !q || s.student_id.toLowerCase().includes(q) || s.student_name.toLowerCase().includes(q);
    const matchS = statusF === 'ALL' || s.status === statusF;
    const matchG = gradeF === 'ALL' || s.grade === gradeF;
    return matchQ && matchS && matchG;
  });

  const fmt = v => (v === null ? '<span style="color:#f59e0b">AB</span>' : v);
  const tbody = document.querySelector('#recordsTable tbody');
  if (filtered.length === 0) {
    tbody.innerHTML = '<tr><td colspan="12" class="empty-state">No student records match your current search or filter criteria.</td></tr>';
  } else {
    tbody.innerHTML = filtered.map(s => `
    <tr>
      <td>${s.student_id}</td>
      <td>${s.student_name}</td>
      <td>${s.department}</td>
      <td>${fmt(s.mathematics)}</td>
      <td>${fmt(s.programming)}</td>
      <td>${fmt(s.database_systems)}</td>
      <td>${fmt(s.data_structures)}</td>
      <td>${fmt(s.communication)}</td>
      <td><strong>${s.avg_marks}%</strong></td>
      <td>${s.attendance_pct}%</td>
      <td>${s.grade}</td>
      <td><span class="status-pill ${s.status === 'Pass' ? 'status-pass' : 'status-fail'}">${s.status}</span></td>
    </tr>
  `).join('');
  }

  document.getElementById('recordsCountLabel').textContent = `Showing ${filtered.length} of ${students.length} records`;
}

function renderInsights(students) {
  const container = document.getElementById('insightsContainer');
  if (students.length === 0) {
    container.innerHTML = '<div class="insight-card"><div class="insight-title">No Data</div><div class="insight-body">No student records match the current filter.</div></div>';
    return;
  }

  const subAvgs = getSubjectAverages(students).sort((a, b) => a.avg - b.avg);
  const lowestSub = subAvgs[0];
  const highestSub = subAvgs[subAvgs.length - 1];
  const below75 = students.filter(s => s.attendance_pct < 75);
  const topStudent = [...students].sort((a, b) => b.avg_marks - a.avg_marks)[0];
  const corr = pearsonCorrelation(students.map(s => s.attendance_pct), students.map(s => s.avg_marks));
  const corrText = corr >= 0.4
    ? `Strong positive association (r = ${corr.toFixed(2)}): lower attendance is linked with lower marks.`
    : corr >= 0.2
      ? `Moderate positive association (r = ${corr.toFixed(2)}): attendance tends to support higher marks.`
      : `Weak linear association (r = ${corr.toFixed(2)}) in this filtered cohort.`;

  const cards = [
    {
      type: 'warn',
      title: `Lowest Performing Subject: ${lowestSub.label}`,
      body: `${lowestSub.label} has the lowest cohort average at ${lowestSub.avg}%, compared to ${highestSub.label} at ${highestSub.avg}%. Consider targeted remedial sessions.`
    },
    {
      type: 'danger',
      title: `Attendance Risk: ${below75.length} Students Below 75%`,
      body: `${((below75.length / students.length) * 100).toFixed(1)}% of the cohort is below the 75% attendance threshold. Earliest intervention is recommended for ${below75.slice(0, 3).map(s => s.student_name).join(', ') || 'none'}.`
    },
    {
      type: 'success',
      title: `Top Academic Performer: ${topStudent.student_name}`,
      body: `${topStudent.student_name} (${topStudent.student_id}, ${topStudent.department}) leads with ${topStudent.avg_marks}% average marks and ${topStudent.attendance_pct}% attendance.`
    },
    {
      type: '',
      title: 'Attendance & Performance Relationship',
      body: corrText
    }
  ];

  container.innerHTML = cards.map(c => `
    <div class="insight-card ${c.type}">
      <div class="insight-title">${c.title}</div>
      <div class="insight-body">${c.body}</div>
    </div>
  `).join('');
}

// ---------- Helpers ----------
function getSubjectAverages(students) {
  return SUBJECTS.map(sub => {
    const vals = students.map(s => s[sub.key]).filter(v => v !== null && !isNaN(v));
    const avg = vals.length ? +(vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1) : 0;
    return { key: sub.key, label: sub.label, avg };
  });
}

function pearsonCorrelation(x, y) {
  const n = x.length;
  if (n < 2) return 0;
  const meanX = x.reduce((a, b) => a + b, 0) / n;
  const meanY = y.reduce((a, b) => a + b, 0) / n;
  let num = 0, denX = 0, denY = 0;
  for (let i = 0; i < n; i++) {
    const dx = x[i] - meanX;
    const dy = y[i] - meanY;
    num += dx * dy;
    denX += dx * dx;
    denY += dy * dy;
  }
  const den = Math.sqrt(denX * denY);
  return den === 0 ? 0 : num / den;
}

function renderChart(canvasId, type, data, extraOptions = {}) {
  if (charts[canvasId]) charts[canvasId].destroy();
  const ctx = document.getElementById(canvasId).getContext('2d');
  const isPie = type === 'pie' || type === 'doughnut';
  charts[canvasId] = new Chart(ctx, {
    type,
    data,
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          labels: {
            color: '#cbd5e1',
            usePointStyle: true,
            pointStyle: 'circle',
            padding: 16,
            font: { family: 'Inter', size: 12 }
          }
        },
        tooltip: {
          backgroundColor: '#0d1629',
          titleColor: '#f1f5f9',
          bodyColor: '#cbd5e1',
          borderColor: '#1e2d4d',
          borderWidth: 1,
          padding: 10,
          cornerRadius: 8
        }
      },
      scales: isPie ? {} : (extraOptions.scales || {
        x: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(30,45,77,0.5)' } },
        y: { beginAtZero: true, max: 100, ticks: { color: '#94a3b8' }, grid: { color: 'rgba(30,45,77,0.5)' } }
      })
    }
  });
}

// ---------- Data Import & Export ----------
function setupImport() {
  const zone = document.getElementById('uploadZone');
  const input = document.getElementById('csvFileInput');
  const log = document.getElementById('importLog');

  zone.addEventListener('click', () => input.click());
  zone.addEventListener('dragover', e => { e.preventDefault(); zone.classList.add('dragover'); });
  zone.addEventListener('dragleave', () => zone.classList.remove('dragover'));
  zone.addEventListener('drop', e => {
    e.preventDefault();
    zone.classList.remove('dragover');
    if (e.dataTransfer.files.length) handleFile(e.dataTransfer.files[0]);
  });
  input.addEventListener('change', e => {
    if (e.target.files.length) handleFile(e.target.files[0]);
  });

  function handleFile(file) {
    if (!file.name.toLowerCase().endsWith('.csv')) {
      showLog('Error: Please upload a valid .csv file.', true);
      return;
    }
    const reader = new FileReader();
    reader.onload = ev => {
      try {
        const { data, stats } = parseAndCleanCSV(ev.target.result);
        allStudents = data;
        populateDepartmentFilter();
        renderAll();
        document.getElementById('datasetLabel').textContent = `Uploaded (${allStudents.length} Students)`;
        showLog(`Loaded ${stats.total} valid records. Duplicates removed: ${stats.duplicatesRemoved}. Absent (AB) marks documented: ${stats.absentCount}. Missing values handled: ${stats.missingFixed}.`, false);
      } catch (err) {
        showLog(`Validation failed: ${err.message}`, true);
      }
    };
    reader.readAsText(file);
  }

  function showLog(msg, isErr) {
    log.hidden = false;
    log.style.borderColor = isErr ? '#ef4444' : '#10b981';
    log.style.color = isErr ? '#fca5a5' : '#a7f3d0';
    log.textContent = msg;
  }

  document.getElementById('downloadCleanedBtn').addEventListener('click', () => {
    const header = 'student_id,student_name,department,mathematics,programming,database_systems,data_structures,communication,attendance_pct,total_marks,avg_marks,grade,status';
    const rows = allStudents.map(s => [
      s.student_id, s.student_name, s.department,
      s.mathematics ?? 'AB', s.programming ?? 'AB', s.database_systems ?? 'AB',
      s.data_structures ?? 'AB', s.communication ?? 'AB',
      s.attendance_pct, s.total_marks, s.avg_marks, s.grade, s.status
    ].join(','));
    const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'students_cleaned.csv';
    a.click();
    URL.revokeObjectURL(url);
  });

  document.getElementById('restoreSampleBtn').addEventListener('click', () => {
    loadSampleData();
    log.hidden = true;
  });
}
