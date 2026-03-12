const MUS_STORAGE = 'ipt_university_supervisors';

function getSupervisors() {
  const data = localStorage.getItem(MUS_STORAGE);
  if (!data) {
    const seedData = [
      { id: 1, supervisorId: 'UNI001', name: 'Dr. James Wilson', email: 'j.wilson@uni.edu', phone: '0551234567', department: 'Computer Science', title: 'Dr.', status: 'Active', years: 12, rating: 4.8, specialization: 'Web Development, Cloud Computing', qualifications: 'Ph.D Computer Science, MSc Programming', research: 'Cloud Computing, Microservices', assignments: 5, capacity: 8, workload: 'Moderate' },
      { id: 2, supervisorId: 'UNI002', name: 'Prof. Sarah Mitchell', email: 's.mitchell@uni.edu', phone: '0552345678', department: 'Information Technology', title: 'Prof.', status: 'Active', years: 18, rating: 4.9, specialization: 'AI, Machine Learning', qualifications: 'Ph.D AI, MSc Data Science', research: 'Deep Learning, NLP', assignments: 7, capacity: 8, workload: 'Heavy' },
      { id: 3, supervisorId: 'UNI003', name: 'Assoc. Prof. Michael Brown', email: 'm.brown@uni.edu', phone: '0553456789', department: 'Software Engineering', title: 'Assoc. Prof.', status: 'Active', years: 9, rating: 4.6, specialization: 'Software Architecture', qualifications: 'Ph.D Software Engineering', research: 'Design Patterns, SOLID Principles', assignments: 4, capacity: 8, workload: 'Moderate' },
      { id: 4, supervisorId: 'UNI004', name: 'Lecturer Emily Davis', email: 'e.davis@uni.edu', phone: '0554567890', department: 'Data Science', title: 'Lecturer', status: 'Active', years: 6, rating: 4.5, specialization: 'Data Analytics, Visualization', qualifications: 'MSc Data Science, BSc Statistics', research: 'Big Data, Analytics', assignments: 3, capacity: 6, workload: 'Light' },
      { id: 5, supervisorId: 'UNI005', name: 'Dr. Robert Chen', email: 'r.chen@uni.edu', phone: '0555678901', department: 'Computer Science', title: 'Dr.', status: 'On Leave', years: 15, rating: 4.7, specialization: 'Database Systems', qualifications: 'Ph.D Database Systems', research: 'Query Optimization, Indexing', assignments: 2, capacity: 8, workload: 'Light' }
    ];
    localStorage.setItem(MUS_STORAGE, JSON.stringify(seedData));
    return seedData;
  }
  return JSON.parse(data);
}

function saveSupervisors(supervisors) {
  localStorage.setItem(MUS_STORAGE, JSON.stringify(supervisors));
  updateMetrics();
}

function updateMetrics() {
  const supervisors = getSupervisors();
  const active = supervisors.filter(s => s.status === 'Active').length;
  const avgWorkload = supervisors.length > 0 ? (supervisors.reduce((sum, s) => sum + (s.assignments / s.capacity * 100), 0) / supervisors.length).toFixed(1) : 0;
  const avgRating = supervisors.length > 0 ? (supervisors.reduce((sum, s) => sum + (parseFloat(s.rating) || 0), 0) / supervisors.length).toFixed(1) : 0;
  
  document.getElementById('metricTotal').textContent = supervisors.length;
  document.getElementById('metricActive').textContent = active;
  document.getElementById('metricAvgWorkload').textContent = avgWorkload + '%';
  document.getElementById('metricAvgRating').textContent = avgRating;
}

function getWorkloadStatus(assignments, capacity) {
  if (!capacity || capacity === 0) return 'Moderate';
  const percentage = (assignments / capacity) * 100;
  if (percentage < 30) return 'Light';
  if (percentage < 60) return 'Moderate';
  if (percentage < 90) return 'Heavy';
  return 'Overloaded';
}

function renderSupervisors(supervisors = null) {
  const allSupervisors = supervisors || getSupervisors();
  const tbody = document.querySelector('#musTable tbody');
  tbody.innerHTML = allSupervisors.map(s => {
    const workload = getWorkloadStatus(s.assignments || 0, s.capacity || 0);
    const workloadColor = workload === 'Light' ? '#10B981' : workload === 'Moderate' ? '#F59E0B' : workload === 'Heavy' ? '#EF4444' : '#DC2626';
    return `
      <tr>
        <td><input type="checkbox" class="mus-row-check" value="${s.id}"></td>
        <td><strong>${s.supervisorId}</strong></td>
        <td>${s.name}</td>
        <td><small>${s.email}</small></td>
        <td>${s.department}</td>
        <td><span class="badge bg-secondary">${s.title}</span></td>
        <td><span class="badge bg-warning">${s.rating || 'N/A'} ⭐</span></td>
        <td><span class="badge" style="background-color:${workloadColor}">${workload}</span></td>
        <td><strong>${s.assignments || 0}/${s.capacity || 0}</strong></td>
        <td>${s.years || 'N/A'} yrs</td>
        <td><span class="badge" style="background-color:${s.status === 'Active' ? '#10B981' : s.status === 'On Leave' ? '#F59E0B' : '#6B7280'}">${s.status}</span></td>
        <td>
          <button class="btn btn-sm btn-info mus-view-btn" data-id="${s.id}" title="View"><i class="bi bi-eye"></i></button>
          <button class="btn btn-sm btn-warning mus-edit-btn" data-id="${s.id}" title="Edit"><i class="bi bi-pencil"></i></button>
          <button class="btn btn-sm btn-danger mus-delete-btn" data-id="${s.id}" title="Delete"><i class="bi bi-trash"></i></button>
        </td>
      </tr>
    `;
  }).join('');
  attachRowEvents();
}

function filter() {
  let supervisors = getSupervisors();
  const searchText = document.getElementById('musSearch').value.toLowerCase();
  const dept = document.getElementById('musDeptFilter').value;
  const title = document.getElementById('musTitleFilter').value;
  const workload = document.getElementById('musWorkloadFilter').value;
  const status = document.getElementById('musStatusFilter').value;
  
  supervisors = supervisors.filter(s => {
    const matchSearch = searchText === '' || s.name.toLowerCase().includes(searchText) || s.email.toLowerCase().includes(searchText) || (s.specialization || '').toLowerCase().includes(searchText);
    const matchDept = dept === '' || s.department === dept;
    const matchTitle = title === '' || s.title === title;
    const matchWorkload = workload === '' || getWorkloadStatus(s.assignments || 0, s.capacity || 0) === workload;
    const matchStatus = status === '' || s.status === status;
    return matchSearch && matchDept && matchTitle && matchWorkload && matchStatus;
  });
  renderSupervisors(supervisors);
}

function attachRowEvents() {
  document.querySelectorAll('.mus-view-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = parseInt(btn.dataset.id);
      const supervisor = getSupervisors().find(s => s.id === id);
      if (supervisor) showDetails(supervisor);
    });
  });
  
  document.querySelectorAll('.mus-edit-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = parseInt(btn.dataset.id);
      const supervisor = getSupervisors().find(s => s.id === id);
      if (supervisor) {
        document.getElementById('musId').value = supervisor.id;
        document.getElementById('musSupervisorId').value = supervisor.supervisorId;
        document.getElementById('musName').value = supervisor.name;
        document.getElementById('musEmail').value = supervisor.email;
        document.getElementById('musPhone').value = supervisor.phone;
        document.getElementById('musDepartment').value = supervisor.department;
        document.getElementById('musTitle').value = supervisor.title;
        document.getElementById('musStatus').value = supervisor.status;
        document.getElementById('musYears').value = supervisor.years || '';
        document.getElementById('musRating').value = supervisor.rating || '';
        document.getElementById('musSpecialization').value = supervisor.specialization || '';
        document.getElementById('musQualifications').value = supervisor.qualifications || '';
        document.getElementById('musResearch').value = supervisor.research || '';
        document.getElementById('musAssignments').value = supervisor.assignments || 0;
        document.getElementById('musCapacity').value = supervisor.capacity || 0;
        document.getElementById('musWorkloadStatus').value = supervisor.workload || 'Moderate';
        document.getElementById('musModalTitle').textContent = 'Edit Supervisor';
        new bootstrap.Modal(document.getElementById('musModal')).show();
      }
    });
  });
  
  document.querySelectorAll('.mus-delete-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = parseInt(btn.dataset.id);
      if (confirm('Delete this supervisor?')) {
        let supervisors = getSupervisors();
        supervisors = supervisors.filter(s => s.id !== id);
        saveSupervisors(supervisors);
        filter();
      }
    });
  });
}

function showDetails(supervisor) {
  const workload = getWorkloadStatus(supervisor.assignments || 0, supervisor.capacity || 0);
  const workloadPercentage = ((supervisor.assignments || 0) / (supervisor.capacity || 1) * 100).toFixed(1);
  const html = `
    <div class="row">
      <div class="col-md-6">
        <h6 class="text-muted">Personal Information</h6>
        <p><strong>ID:</strong> ${supervisor.supervisorId}</p>
        <p><strong>Name:</strong> ${supervisor.name}</p>
        <p><strong>Email:</strong> ${supervisor.email}</p>
        <p><strong>Phone:</strong> ${supervisor.phone}</p>
        <p><strong>Department:</strong> ${supervisor.department}</p>
        <p><strong>Title:</strong> ${supervisor.title}</p>
        <p><strong>Status:</strong> <span class="badge" style="background-color:${supervisor.status === 'Active' ? '#10B981' : supervisor.status === 'On Leave' ? '#F59E0B' : '#6B7280'}">${supervisor.status}</span></p>
      </div>
      <div class="col-md-6">
        <h6 class="text-muted">Academic Profile</h6>
        <p><strong>Years of Experience:</strong> ${supervisor.years || 'N/A'} years</p>
        <p><strong>Performance Rating:</strong> ${supervisor.rating || 'N/A'} ⭐ / 5</p>
        <p><strong>Specializations:</strong> ${supervisor.specialization || 'N/A'}</p>
        <p><strong>Research:</strong> ${supervisor.research || 'N/A'}</p>
      </div>
    </div>
    <hr>
    <div class="row">
      <div class="col-md-6">
        <h6 class="text-muted">Qualifications</h6>
        <p>${(supervisor.qualifications || 'N/A').replace(/\n/g, '<br>')}</p>
      </div>
      <div class="col-md-6">
        <h6 class="text-muted">Workload Information</h6>
        <p><strong>Current Assignments:</strong> ${supervisor.assignments || 0}</p>
        <p><strong>Maximum Capacity:</strong> ${supervisor.capacity || 0}</p>
        <p><strong>Utilization:</strong> ${workloadPercentage}%</p>
        <p><strong>Status:</strong> <span class="badge" style="background-color:${workload === 'Light' ? '#10B981' : workload === 'Moderate' ? '#F59E0B' : workload === 'Heavy' ? '#EF4444' : '#DC2626'}">${workload}</span></p>
      </div>
    </div>
  `;
  document.getElementById('detailsContent').innerHTML = html;
  document.getElementById('detailsTitle').textContent = `${supervisor.name} - Details`;
  document.getElementById('detailsEditBtn').onclick = () => {
    new bootstrap.Modal(document.getElementById('musDetailsModal')).hide();
    document.querySelectorAll('.mus-edit-btn').forEach(btn => {
      if (parseInt(btn.dataset.id) === supervisor.id) btn.click();
    });
  };
  new bootstrap.Modal(document.getElementById('musDetailsModal')).show();
}

document.getElementById('musForm').addEventListener('submit', (e) => {
  e.preventDefault();
  let supervisors = getSupervisors();
  const id = document.getElementById('musId').value;
  const newData = {
    supervisorId: document.getElementById('musSupervisorId').value,
    name: document.getElementById('musName').value,
    email: document.getElementById('musEmail').value,
    phone: document.getElementById('musPhone').value,
    department: document.getElementById('musDepartment').value,
    title: document.getElementById('musTitle').value,
    status: document.getElementById('musStatus').value,
    years: parseInt(document.getElementById('musYears').value) || 0,
    rating: parseFloat(document.getElementById('musRating').value) || 0,
    specialization: document.getElementById('musSpecialization').value,
    qualifications: document.getElementById('musQualifications').value,
    research: document.getElementById('musResearch').value,
    assignments: parseInt(document.getElementById('musAssignments').value) || 0,
    capacity: parseInt(document.getElementById('musCapacity').value) || 0,
    workload: document.getElementById('musWorkloadStatus').value
  };
  
  if (id) {
    const idx = supervisors.findIndex(s => s.id === parseInt(id));
    if (idx >= 0) supervisors[idx] = { ...supervisors[idx], ...newData };
  } else {
    supervisors.push({ id: supervisors.length > 0 ? Math.max(...supervisors.map(s => s.id)) + 1 : 1, ...newData });
  }
  
  saveSupervisors(supervisors);
  bootstrap.Modal.getInstance(document.getElementById('musModal')).hide();
  document.getElementById('musForm').reset();
  document.getElementById('musId').value = '';
  document.getElementById('musModalTitle').textContent = 'Add University Supervisor';
  document.querySelector('a[href="#musBasic"]').click();
  filter();
});

document.getElementById('musModal').addEventListener('hidden.bs.modal', () => {
  document.getElementById('musForm').reset();
  document.getElementById('musId').value = '';
  document.getElementById('musModalTitle').textContent = 'Add University Supervisor';
});

document.getElementById('musSelectAll').addEventListener('change', function() {
  document.querySelectorAll('.mus-row-check').forEach(cb => cb.checked = this.checked);
});

document.getElementById('musBulkDelete').addEventListener('click', () => {
  const checked = Array.from(document.querySelectorAll('.mus-row-check:checked')).map(cb => parseInt(cb.value));
  if (checked.length === 0) { alert('No rows selected'); return; }
  if (confirm(`Delete ${checked.length} supervisor(s)?`)) {
    let supervisors = getSupervisors();
    supervisors = supervisors.filter(s => !checked.includes(s.id));
    saveSupervisors(supervisors);
    filter();
  }
});

document.getElementById('musBatchAssign').addEventListener('click', () => {
  const checked = Array.from(document.querySelectorAll('.mus-row-check:checked')).map(cb => parseInt(cb.value));
  if (checked.length === 0) { alert('No supervisors selected'); return; }
  const assignCount = prompt('How many students to assign to each?', '1');
  if (assignCount !== null) {
    let supervisors = getSupervisors();
    supervisors.forEach(s => {
      if (checked.includes(s.id)) s.assignments = (parseInt(s.assignments) || 0) + parseInt(assignCount);
    });
    saveSupervisors(supervisors);
    filter();
    alert(`Assigned ${assignCount} students to ${checked.length} supervisor(s)`);
  }
});

document.getElementById('musImportBtn').addEventListener('click', () => document.getElementById('musImportFile').click());

document.getElementById('musImportFile').addEventListener('change', function(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (event) => {
    const csv = event.target.result;
    const lines = csv.split('\n').slice(1);
    let supervisors = getSupervisors();
    const maxId = supervisors.length > 0 ? Math.max(...supervisors.map(s => s.id)) : 0;
    lines.forEach((line, idx) => {
      if (line.trim()) {
        const [supervisorId, name, email, phone, department, title, status] = line.split(',').map(v => v.trim());
        supervisors.push({ 
          id: maxId + idx + 1, 
          supervisorId, name, email, phone, department, title, status: status || 'Active',
          years: 0, rating: 4.5, specialization: '', qualifications: '', research: '',
          assignments: 0, capacity: 8, workload: 'Light'
        });
      }
    });
    saveSupervisors(supervisors);
    filter();
    this.value = '';
  };
  reader.readAsText(file);
});

document.getElementById('musExport').addEventListener('click', () => {
  const supervisors = getSupervisors();
  const csv = 'Supervisor ID,Name,Email,Phone,Department,Title,Years,Rating,Status,Assignments,Capacity\n' + 
    supervisors.map(s => `${s.supervisorId},${s.name},${s.email},${s.phone},${s.department},${s.title},${s.years},${s.rating},${s.status},${s.assignments},${s.capacity}`).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'supervisors.csv';
  a.click();
  window.URL.revokeObjectURL(url);
});

document.getElementById('musRefresh').addEventListener('click', () => {
  filter();
  alert('Data refreshed');
});

document.getElementById('musSearch').addEventListener('input', filter);
document.getElementById('musDeptFilter').addEventListener('change', filter);
document.getElementById('musTitleFilter').addEventListener('change', filter);
document.getElementById('musWorkloadFilter').addEventListener('change', filter);
document.getElementById('musStatusFilter').addEventListener('change', filter);

renderSupervisors();
updateMetrics();
