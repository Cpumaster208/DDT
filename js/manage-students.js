const STORAGE_KEY = 'ipt_students';

function getStudents() {
  const data = localStorage.getItem(STORAGE_KEY);
  if (!data) {
    const seedData = [
      { id: 1, studentId: '2026001', name: 'Jane Doe', program: 'Computer Science', email: 'jane.doe@student.edu', phone: '0551234567', status: 'Pending' },
      { id: 2, studentId: '2026002', name: 'John Smith', program: 'Information Technology', email: 'john.smith@student.edu', phone: '0552345678', status: 'Placed' },
      { id: 3, studentId: '2026003', name: 'Sarah Johnson', program: 'Software Engineering', email: 'sarah.johnson@student.edu', phone: '0553456789', status: 'In Progress' },
      { id: 4, studentId: '2026004', name: 'Michael Brown', program: 'Data Science', email: 'michael.brown@student.edu', phone: '0554567890', status: 'Placed' }
    ];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seedData));
    return seedData;
  }
  return JSON.parse(data);
}

function saveStudents(students) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
}

function renderStudents(students = null) {
  const allStudents = students || getStudents();
  const tbody = document.querySelector('#msTable tbody');
  tbody.innerHTML = allStudents.map(s => `
    <tr>
      <td><input type="checkbox" class="ms-row-check" value="${s.id}"></td>
      <td><strong>${s.studentId}</strong></td>
      <td>${s.name}</td>
      <td>${s.program}</td>
      <td>${s.email}</td>
      <td>${s.phone}</td>
      <td><span class="badge" style="background-color:${s.status === 'Placed' ? '#198754' : s.status === 'In Progress' ? '#0dcaf0' : '#ffc107'}">${s.status}</span></td>
      <td>
        <button class="btn btn-sm btn-warning ms-edit-btn" data-id="${s.id}" title="Edit"><i class="bi bi-pencil"></i></button>
        <button class="btn btn-sm btn-danger ms-delete-btn" data-id="${s.id}" title="Delete"><i class="bi bi-trash"></i></button>
      </td>
    </tr>
  `).join('');
  attachRowEvents();
}

function filter() {
  let students = getStudents();
  const searchText = document.getElementById('msSearch').value.toLowerCase();
  const program = document.getElementById('msProgramFilter').value;
  const status = document.getElementById('msStatusFilter').value;
  
  students = students.filter(s => 
    (searchText === '' || s.studentId.toLowerCase().includes(searchText) || s.name.toLowerCase().includes(searchText) || s.email.toLowerCase().includes(searchText)) &&
    (program === '' || s.program === program) &&
    (status === '' || s.status === status)
  );
  renderStudents(students);
}

function attachRowEvents() {
  document.querySelectorAll('.ms-edit-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = parseInt(btn.dataset.id);
      const student = getStudents().find(s => s.id === id);
      if (student) {
        document.getElementById('msId').value = student.id;
        document.getElementById('msStudentId').value = student.studentId;
        document.getElementById('msName').value = student.name;
        document.getElementById('msProgram').value = student.program;
        document.getElementById('msEmail').value = student.email;
        document.getElementById('msPhone').value = student.phone;
        document.getElementById('msStatus').value = student.status;
        document.getElementById('msModalTitle').textContent = 'Edit Student';
        new bootstrap.Modal(document.getElementById('addStudentModal')).show();
      }
    });
  });
  
  document.querySelectorAll('.ms-delete-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = parseInt(btn.dataset.id);
      if (confirm('Delete this student?')) {
        let students = getStudents();
        students = students.filter(s => s.id !== id);
        saveStudents(students);
        filter();
      }
    });
  });
}

document.getElementById('msForm').addEventListener('submit', (e) => {
  e.preventDefault();
  let students = getStudents();
  const id = document.getElementById('msId').value;
  
  if (id) {
    const idx = students.findIndex(s => s.id === parseInt(id));
    if (idx >= 0) {
      students[idx] = {
        id: parseInt(id),
        studentId: document.getElementById('msStudentId').value,
        name: document.getElementById('msName').value,
        program: document.getElementById('msProgram').value,
        email: document.getElementById('msEmail').value,
        phone: document.getElementById('msPhone').value,
        status: document.getElementById('msStatus').value
      };
    }
  } else {
    students.push({
      id: students.length > 0 ? Math.max(...students.map(s => s.id)) + 1 : 1,
      studentId: document.getElementById('msStudentId').value,
      name: document.getElementById('msName').value,
      program: document.getElementById('msProgram').value,
      email: document.getElementById('msEmail').value,
      phone: document.getElementById('msPhone').value,
      status: document.getElementById('msStatus').value
    });
  }
  
  saveStudents(students);
  bootstrap.Modal.getInstance(document.getElementById('addStudentModal')).hide();
  document.getElementById('msForm').reset();
  document.getElementById('msId').value = '';
  document.getElementById('msModalTitle').textContent = 'Add New Student';
  filter();
});

document.getElementById('addStudentModal').addEventListener('hidden.bs.modal', () => {
  document.getElementById('msForm').reset();
  document.getElementById('msId').value = '';
  document.getElementById('msModalTitle').textContent = 'Add New Student';
});

document.getElementById('msSelectAll').addEventListener('change', function() {
  document.querySelectorAll('.ms-row-check').forEach(cb => cb.checked = this.checked);
});

document.getElementById('msBulkDelete').addEventListener('click', () => {
  const checked = Array.from(document.querySelectorAll('.ms-row-check:checked')).map(cb => parseInt(cb.value));
  if (checked.length === 0) { alert('No rows selected'); return; }
  if (confirm(`Delete ${checked.length} student(s)?`)) {
    let students = getStudents();
    students = students.filter(s => !checked.includes(s.id));
    saveStudents(students);
    filter();
  }
});

document.getElementById('msImportBtn').addEventListener('click', () => document.getElementById('msImportFile').click());

document.getElementById('msImportFile').addEventListener('change', function(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (event) => {
    const csv = event.target.result;
    const lines = csv.split('\n').slice(1);
    let students = getStudents();
    const maxId = students.length > 0 ? Math.max(...students.map(s => s.id)) : 0;
    lines.forEach((line, idx) => {
      if (line.trim()) {
        const [studentId, name, program, email, phone, status] = line.split(',').map(v => v.trim());
        students.push({ id: maxId + idx + 1, studentId, name, program, email, phone, status: status || 'Pending' });
      }
    });
    saveStudents(students);
    filter();
    this.value = '';
  };
  reader.readAsText(file);
});

document.getElementById('msExport').addEventListener('click', () => {
  const students = getStudents();
  const csv = 'Student ID,Name,Program,Email,Phone,Status\n' + 
    students.map(s => `${s.studentId},${s.name},${s.program},${s.email},${s.phone},${s.status}`).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'students.csv';
  a.click();
  window.URL.revokeObjectURL(url);
});

document.getElementById('msSearch').addEventListener('input', filter);
document.getElementById('msProgramFilter').addEventListener('change', filter);
document.getElementById('msStatusFilter').addEventListener('change', filter);

renderStudents();
