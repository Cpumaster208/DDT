const PL_STORAGE = 'ipt_placements';

function getPlacements() {
  const data = localStorage.getItem(PL_STORAGE);
  if (!data) {
    const seedData = [
      { id: 1, studentId: 'STU001', studentName: 'Alice Johnson', department: 'Computer Science', company: 'Tech Corp', position: 'Software Engineer', salary: 75000, startDate: '2026-06-01', status: 'Pending', interviewDate: '2026-02-15', supervisor: 'Dr. James Wilson', notes: 'Strong technical background' },
      { id: 2, studentId: 'STU002', studentName: 'Brian Smith', department: 'IT', company: 'Digital Solutions', position: 'Systems Analyst', salary: 65000, startDate: '2026-07-01', status: 'Approved', interviewDate: '2026-01-20', supervisor: 'Prof. Sarah Mitchell', notes: 'Good communication skills' },
      { id: 3, studentId: 'STU003', studentName: 'Chen Wei', department: 'Software Engineering', company: 'Cloud Systems', position: 'Junior Developer', salary: 55000, startDate: '2026-06-15', status: 'Pending', interviewDate: '2026-02-20', supervisor: 'Assoc. Prof. Michael Brown', notes: 'Promising candidate' },
      { id: 4, studentId: 'STU004', studentName: 'Diana Lee', department: 'Data Science', company: 'AI Innovations', position: 'Data Analyst', salary: 68000, startDate: '2026-08-01', status: 'Approved', interviewDate: '2026-01-10', supervisor: 'Lecturer Emily Davis', notes: 'Excellent analytical skills' },
      { id: 5, studentId: 'STU005', studentName: 'Ethan Davis', department: 'Computer Science', company: 'Tech Corp', position: 'QA Engineer', salary: 52000, startDate: '2026-07-15', status: 'Rejected', interviewDate: '2026-02-01', supervisor: 'Dr. James Wilson', notes: 'Insufficient experience' }
    ];
    localStorage.setItem(PL_STORAGE, JSON.stringify(seedData));
    return seedData;
  }
  return JSON.parse(data);
}

function savePlacements(placements) {
  localStorage.setItem(PL_STORAGE, JSON.stringify(placements));
  updateMetrics();
}

function updateMetrics() {
  const placements = getPlacements();
  const pending = placements.filter(p => p.status === 'Pending').length;
  const approved = placements.filter(p => p.status === 'Approved').length;
  const avgSalary = approved > 0 ? (placements.filter(p => p.status === 'Approved').reduce((sum, p) => sum + p.salary, 0) / approved).toFixed(0) : 0;
  
  document.getElementById('metricTotal').textContent = placements.length;
  document.getElementById('metricPending').textContent = pending;
  document.getElementById('metricApproved').textContent = approved;
  document.getElementById('metricSalary').textContent = '$' + parseInt(avgSalary).toLocaleString();
}

function renderPlacements(placements = null) {
  const allPlacements = placements || getPlacements();
  const tbody = document.querySelector('#plTable tbody');
  tbody.innerHTML = allPlacements.map(p => {
    const statusColor = p.status === 'Approved' ? '#10B981' : p.status === 'Rejected' ? '#EF4444' : '#F59E0B';
    return `
      <tr>
        <td><input type="checkbox" class="pl-row-check" value="${p.id}"></td>
        <td><strong>${p.studentId}</strong></td>
        <td>${p.studentName}</td>
        <td><span class="badge bg-secondary">${p.department}</span></td>
        <td>${p.company}</td>
        <td>${p.position}</td>
        <td><strong>$${p.salary.toLocaleString()}</strong></td>
        <td><small>${new Date(p.startDate).toLocaleDateString()}</small></td>
        <td><span class="badge" style="background-color:${statusColor}">${p.status}</span></td>
        <td>
          <button class="btn btn-sm btn-info pl-view-btn" data-id="${p.id}" title="View"><i class="bi bi-eye"></i></button>
          <button class="btn btn-sm btn-success pl-approve-btn" data-id="${p.id}" title="Approve" ${p.status !== 'Pending' ? 'disabled' : ''}><i class="bi bi-check2-circle"></i></button>
          <button class="btn btn-sm btn-danger pl-reject-btn" data-id="${p.id}" title="Reject" ${p.status !== 'Pending' ? 'disabled' : ''}><i class="bi bi-x-circle"></i></button>
        </td>
      </tr>
    `;
  }).join('');
  attachRowEvents();
}

function filter() {
  let placements = getPlacements();
  const searchText = document.getElementById('plSearch').value.toLowerCase();
  const status = document.getElementById('plStatusFilter').value;
  const company = document.getElementById('plCompanyFilter').value;
  const dept = document.getElementById('plDeptFilter').value;
  const salaryRange = document.getElementById('plSalaryFilter').value;
  
  placements = placements.filter(p => {
    const matchSearch = searchText === '' || p.studentId.toLowerCase().includes(searchText) || p.studentName.toLowerCase().includes(searchText) || p.company.toLowerCase().includes(searchText);
    const matchStatus = status === '' || p.status === status;
    const matchCompany = company === '' || p.company === company;
    const matchDept = dept === '' || p.department === dept;
    let matchSalary = salaryRange === '';
    if (!matchSalary) {
      if (salaryRange === '0-30000') matchSalary = p.salary <= 30000;
      else if (salaryRange === '30000-50000') matchSalary = p.salary > 30000 && p.salary <= 50000;
      else if (salaryRange === '50000-80000') matchSalary = p.salary > 50000 && p.salary <= 80000;
      else if (salaryRange === '80000+') matchSalary = p.salary > 80000;
    }
    return matchSearch && matchStatus && matchCompany && matchDept && matchSalary;
  });
  renderPlacements(placements);
}

function attachRowEvents() {
  document.querySelectorAll('.pl-view-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = parseInt(btn.dataset.id);
      const placement = getPlacements().find(p => p.id === id);
      if (placement) showDetails(placement);
    });
  });
  
  document.querySelectorAll('.pl-approve-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = parseInt(btn.dataset.id);
      if (confirm('Approve this placement?')) {
        let placements = getPlacements();
        const placement = placements.find(p => p.id === id);
        if (placement) {
          placement.status = 'Approved';
          savePlacements(placements);
          filter();
          alert('Placement approved');
        }
      }
    });
  });
  
  document.querySelectorAll('.pl-reject-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = parseInt(btn.dataset.id);
      if (confirm('Reject this placement?')) {
        let placements = getPlacements();
        const placement = placements.find(p => p.id === id);
        if (placement) {
          placement.status = 'Rejected';
          savePlacements(placements);
          filter();
          alert('Placement rejected');
        }
      }
    });
  });
}

function showDetails(placement) {
  const startDate = new Date(placement.startDate).toLocaleDateString();
  const interviewDate = new Date(placement.interviewDate).toLocaleDateString();
  const html = `
    <div class="row">
      <div class="col-md-6">
        <h6 class="text-muted">Student Information</h6>
        <p><strong>ID:</strong> ${placement.studentId}</p>
        <p><strong>Name:</strong> ${placement.studentName}</p>
        <p><strong>Department:</strong> ${placement.department}</p>
        <p><strong>University Supervisor:</strong> ${placement.supervisor}</p>
      </div>
      <div class="col-md-6">
        <h6 class="text-muted">Placement Details</h6>
        <p><strong>Company:</strong> ${placement.company}</p>
        <p><strong>Position:</strong> ${placement.position}</p>
        <p><strong>Salary:</strong> $${placement.salary.toLocaleString()}</p>
        <p><strong>Start Date:</strong> ${startDate}</p>
      </div>
    </div>
    <hr>
    <div class="row">
      <div class="col-md-6">
        <h6 class="text-muted">Interview</h6>
        <p><strong>Interview Date:</strong> ${interviewDate}</p>
        <p><strong>Status:</strong> <span class="badge" style="background-color:${placement.status === 'Approved' ? '#10B981' : placement.status === 'Rejected' ? '#EF4444' : '#F59E0B'}">${placement.status}</span></p>
      </div>
      <div class="col-md-6">
        <h6 class="text-muted">Notes</h6>
        <p>${placement.notes || 'No notes'}</p>
      </div>
    </div>
  `;
  document.getElementById('plDetailBody').innerHTML = html;
  document.getElementById('plDetailTitle').textContent = `${placement.studentName} - Placement Details`;
  
  const approveBtn = document.getElementById('plApproveBtn');
  const rejectBtn = document.getElementById('plRejectBtn');
  
  if (placement.status === 'Pending') {
    approveBtn.style.display = '';
    rejectBtn.style.display = '';
    approveBtn.onclick = () => {
      let placements = getPlacements();
      const p = placements.find(x => x.id === placement.id);
      if (p) {
        p.status = 'Approved';
        savePlacements(placements);
        new bootstrap.Modal(document.getElementById('plDetailModal')).hide();
        filter();
        alert('Placement approved');
      }
    };
    rejectBtn.onclick = () => {
      let placements = getPlacements();
      const p = placements.find(x => x.id === placement.id);
      if (p) {
        p.status = 'Rejected';
        savePlacements(placements);
        new bootstrap.Modal(document.getElementById('plDetailModal')).hide();
        filter();
        alert('Placement rejected');
      }
    };
  } else {
    approveBtn.style.display = 'none';
    rejectBtn.style.display = 'none';
  }
  
  new bootstrap.Modal(document.getElementById('plDetailModal')).show();
}

document.getElementById('plSelectAll').addEventListener('change', function() {
  document.querySelectorAll('.pl-row-check').forEach(cb => cb.checked = this.checked);
});

document.getElementById('plApproveSelected').addEventListener('click', () => {
  const checked = Array.from(document.querySelectorAll('.pl-row-check:checked')).map(cb => parseInt(cb.value));
  if (checked.length === 0) { alert('No placements selected'); return; }
  if (confirm(`Approve ${checked.length} placement(s)?`)) {
    let placements = getPlacements();
    placements.forEach(p => {
      if (checked.includes(p.id) && p.status === 'Pending') p.status = 'Approved';
    });
    savePlacements(placements);
    filter();
    alert(`${checked.length} placement(s) approved`);
  }
});

document.getElementById('plRejectSelected').addEventListener('click', () => {
  const checked = Array.from(document.querySelectorAll('.pl-row-check:checked')).map(cb => parseInt(cb.value));
  if (checked.length === 0) { alert('No placements selected'); return; }
  if (confirm(`Reject ${checked.length} placement(s)?`)) {
    let placements = getPlacements();
    placements.forEach(p => {
      if (checked.includes(p.id) && p.status === 'Pending') p.status = 'Rejected';
    });
    savePlacements(placements);
    filter();
    alert(`${checked.length} placement(s) rejected`);
  }
});

document.getElementById('plExport').addEventListener('click', () => {
  const placements = getPlacements();
  const csv = 'Student ID,Name,Department,Company,Position,Salary,Start Date,Status,Interview Date,Supervisor,Notes\n' +
    placements.map(p => `${p.studentId},${p.studentName},${p.department},${p.company},${p.position},${p.salary},${new Date(p.startDate).toLocaleDateString()},${p.status},${new Date(p.interviewDate).toLocaleDateString()},${p.supervisor},"${p.notes}"`).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'placements-report.csv';
  a.click();
  window.URL.revokeObjectURL(url);
});

document.getElementById('plRefresh').addEventListener('click', () => {
  filter();
  alert('Data refreshed');
});

document.getElementById('plSearch').addEventListener('input', filter);
document.getElementById('plStatusFilter').addEventListener('change', filter);
document.getElementById('plCompanyFilter').addEventListener('change', filter);
document.getElementById('plDeptFilter').addEventListener('change', filter);
document.getElementById('plSalaryFilter').addEventListener('change', filter);

renderPlacements();
updateMetrics();
