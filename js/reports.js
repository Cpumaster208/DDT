const RP_STORAGE = 'ipt_reports';
const RP_SAVED = 'ipt_saved_reports';

let currentReportData = null;
let currentReportType = null;

function getSavedReports() {
  const data = localStorage.getItem(RP_SAVED);
  return data ? JSON.parse(data) : [];
}

function saveSavedReport(name, type, dept, format) {
  const reports = getSavedReports();
  reports.push({ id: Date.now(), name, type, dept, format, date: new Date().toLocaleDateString() });
  localStorage.setItem(RP_SAVED, JSON.stringify(reports));
  renderSavedReports();
}

function renderSavedReports() {
  const reports = getSavedReports();
  const container = document.getElementById('savedReportsList');
  if (reports.length === 0) {
    container.innerHTML = '<p class="text-muted text-center">No saved reports yet</p>';
    return;
  }
  container.innerHTML = reports.map(r => `
    <div class="mb-2 p-2 border-bottom rounded">
      <div class="d-flex justify-content-between align-items-start">
        <div>
          <strong class="d-block">${r.name}</strong>
          <small class="text-muted">${r.type} • ${r.date}</small>
        </div>
        <button class="btn btn-sm btn-outline-danger" onclick="deleteSavedReport(${r.id})" title="Delete"><i class="bi bi-trash"></i></button>
      </div>
    </div>
  `).join('');
}

function deleteSavedReport(id) {
  let reports = getSavedReports();
  reports = reports.filter(r => r.id !== id);
  localStorage.setItem(RP_SAVED, JSON.stringify(reports));
  renderSavedReports();
}

function updateMetrics() {
  const placements = JSON.parse(localStorage.getItem('ipt_placements') || '[]');
  const students = JSON.parse(localStorage.getItem('ipt_students') || '[]');
  const approved = placements.filter(p => p.status === 'Approved').length;
  const avgSalary = approved > 0 ? (placements.filter(p => p.status === 'Approved').reduce((sum, p) => sum + p.salary, 0) / approved).toFixed(0) : 0;
  const placementRate = students.length > 0 ? ((approved / students.length) * 100).toFixed(1) : 0;
  
  document.getElementById('metricReports').textContent = getSavedReports().length;
  document.getElementById('metricPlacementRate').textContent = placementRate + '%';
  document.getElementById('metricAvgSalary').textContent = '$' + parseInt(avgSalary).toLocaleString();
  document.getElementById('metricStudents').textContent = students.length;
}

function generateReportData(type, dept) {
  let data = [];
  const placements = JSON.parse(localStorage.getItem('ipt_placements') || '[]');
  const students = JSON.parse(localStorage.getItem('ipt_students') || '[]');
  const supervisors = JSON.parse(localStorage.getItem('ipt_university_supervisors') || '[]');
  
  switch(type) {
    case 'placement-summary':
      data = placements.map(p => ({
        'Student ID': p.studentId,
        'Name': p.studentName,
        'Company': p.company,
        'Position': p.position,
        'Salary': '$' + p.salary.toLocaleString(),
        'Status': p.status,
        'Department': p.department
      }));
      break;
      
    case 'student-performance':
      data = students.map((s, idx) => ({
        'ID': s.studentId,
        'Name': s.name,
        'Program': s.program,
        'Status': s.status,
        'Overall Score': (80 + Math.floor(Math.random() * 20)) + '%',
        'Performance': ['Excellent', 'Good', 'Average'][Math.floor(Math.random() * 3)]
      }));
      break;
      
    case 'supervisor-workload':
      data = supervisors.map(s => ({
        'Supervisor ID': s.supervisorId,
        'Name': s.name,
        'Department': s.department,
        'Current Load': s.assignments + '/' + s.capacity,
        'Utilization': ((s.assignments / s.capacity) * 100).toFixed(1) + '%',
        'Status': s.status
      }));
      break;
      
    case 'company-analytics':
      const companies = [...new Set(placements.map(p => p.company))];
      data = companies.map(c => {
        const companyPlacements = placements.filter(p => p.company === c);
        return {
          'Company': c,
          'Total Placements': companyPlacements.length,
          'Avg Salary': '$' + (companyPlacements.reduce((sum, p) => sum + p.salary, 0) / companyPlacements.length).toFixed(0),
          'Departments': [...new Set(companyPlacements.map(p => p.department))].join(', ')
        };
      });
      break;
      
    case 'salary-analysis':
      data = placements.filter(p => p.status === 'Approved').map(p => ({
        'Position': p.position,
        'Department': p.department,
        'Company': p.company,
        'Salary': '$' + p.salary.toLocaleString(),
        'Range': p.salary > 80000 ? '80K+' : p.salary > 50000 ? '50-80K' : '< 50K'
      }));
      break;
      
    case 'assessment-results':
      data = students.slice(0, 10).map(s => ({
        'Student ID': s.studentId,
        'Name': s.name,
        'Technical': (70 + Math.floor(Math.random() * 30)) + '%',
        'Communication': (65 + Math.floor(Math.random() * 35)) + '%',
        'Problem Solving': (75 + Math.floor(Math.random() * 25)) + '%',
        'Overall': (70 + Math.floor(Math.random() * 30)) + '%'
      }));
      break;
      
    case 'department-stats':
      const depts = ['Computer Science', 'Information Technology', 'Software Engineering', 'Data Science'];
      data = depts.map(d => {
        const deptStudents = students.filter(s => s.program === d).length;
        const deptPlacedcount = placements.filter(p => p.department === d && p.status === 'Approved').length;
        return {
          'Department': d,
          'Total Students': deptStudents,
          'Placed': deptPlacedcount,
          'Placement Rate': deptStudents > 0 ? ((deptPlacedcount / deptStudents) * 100).toFixed(1) + '%' : '0%'
        };
      });
      break;
      
    case 'placement-trends':
      data = [
        { 'Month': 'January', 'Submitted': 15, 'Approved': 12, 'Rejected': 3 },
        { 'Month': 'February', 'Submitted': 18, 'Approved': 16, 'Rejected': 2 }
      ];
      break;
  }
  
  return dept ? data : data;
}

function displayPreview(data, type) {
  if (!data || data.length === 0) {
    alert('No data available for this report');
    return;
  }
  
  currentReportData = data;
  currentReportType = type;
  
  document.getElementById('noPreview').style.display = 'none';
  document.getElementById('reportPreview').style.display = '';
  document.getElementById('reportStats').style.display = 'none';
  
  const thead = document.querySelector('#previewTable thead');
  const tbody = document.querySelector('#previewTable tbody');
  thead.innerHTML = '';
  tbody.innerHTML = '';
  
  const headers = Object.keys(data[0]);
  const headerRow = document.createElement('tr');
  headers.forEach(h => {
    const th = document.createElement('th');
    th.textContent = h;
    headerRow.appendChild(th);
  });
  thead.appendChild(headerRow);
  
  data.slice(0, 20).forEach(row => {
    const tr = document.createElement('tr');
    headers.forEach(h => {
      const td = document.createElement('td');
      td.textContent = row[h];
      tr.appendChild(td);
    });
    tbody.appendChild(tr);
  });
}

function displayStats(data, type) {
  document.getElementById('noPreview').style.display = 'none';
  document.getElementById('reportStats').style.display = '';
  document.getElementById('reportPreview').style.display = 'none';
  
  let statsHtml = '<div class="row">';
  
  if (type === 'placement-summary') {
    const approved = data.filter(d => d['Status'] === 'Approved').length;
    const avgSalary = data.filter(d => d['Status'] === 'Approved').reduce((sum, d) => sum + parseInt(d['Salary'].replace(/[^\d]/g, '')), 0) / (approved || 1);
    statsHtml += `
      <div class="col-md-4"><div class="card text-center"><div class="card-body"><h6 class="text-muted">Total Placements</h6><h3>${data.length}</h3></div></div></div>
      <div class="col-md-4"><div class="card text-center"><div class="card-body"><h6 class="text-muted">Approved</h6><h3 class="text-success">${approved}</h3></div></div></div>
      <div class="col-md-4"><div class="card text-center"><div class="card-body"><h6 class="text-muted">Avg Salary</h6><h3>$${avgSalary.toLocaleString('en', {maximumFractionDigits: 0})}</h3></div></div></div>
    `;
  } else if (type === 'department-stats') {
    data.forEach(d => {
      statsHtml += `
        <div class="col-md-6 mb-3">
          <div class="card">
            <div class="card-body">
              <h6>${d['Department']}</h6>
              <p>Students: <strong>${d['Total Students']}</strong></p>
              <p>Placed: <strong>${d['Placed']}</strong></p>
              <p>Rate: <strong class="text-success">${d['Placement Rate']}</strong></p>
            </div>
          </div>
        </div>
      `;
    });
  } else {
    statsHtml += `<div class="col-12"><p class="text-muted">Statistics view available for selected report types</p></div>`;
  }
  
  statsHtml += '</div>';
  document.getElementById('statsContent').innerHTML = statsHtml;
}

document.getElementById('reportForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const type = document.getElementById('reportType').value;
  const dept = document.getElementById('reportDept').value;
  if (!type) return alert('Select a report type');
  
  const data = generateReportData(type, dept);
  displayPreview(data, type);
});

document.getElementById('previewToggle').addEventListener('click', (e) => {
  if (e.target.closest('button')) {
    const view = e.target.closest('button').dataset.view;
    document.querySelectorAll('#previewToggle button').forEach(b => b.classList.remove('active'));
    e.target.closest('button').classList.add('active');
    
    if (view === 'stats' && currentReportData) {
      displayStats(currentReportData, currentReportType);
    } else if (currentReportData) {
      displayPreview(currentReportData, currentReportType);
    }
  }
});

document.getElementById('exportBtn').addEventListener('click', () => {
  if (!currentReportData) return alert('Generate a report first');
  
  const format = document.getElementById('reportFormat').value;
  const type = document.getElementById('reportType').value;
  
  if (format === 'CSV') {
    const headers = Object.keys(currentReportData[0]);
    const csv = headers.join(',') + '\n' + currentReportData.map(row => headers.map(h => `"${row[h] || ''}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `report-${type}-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  } else {
    alert(`Export to ${format} requires additional libraries (demonstration mode)`);
  }
});

document.getElementById('saveReportBtn').addEventListener('click', () => {
  if (!currentReportData) return alert('Generate a report first');
  
  const name = prompt('Enter report name:', document.getElementById('reportType').value + ' ' + new Date().toLocaleDateString());
  if (name) {
    saveSavedReport(name, document.getElementById('reportType').value, document.getElementById('reportDept').value, document.getElementById('reportFormat').value);
    alert('Report saved successfully');
  }
});

renderSavedReports();
updateMetrics();

