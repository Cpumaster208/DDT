document.addEventListener('DOMContentLoaded', () => {
  const STORAGE_KEY = 'as.assignments.v1';
  const STUDENTS_KEY = 'as.students.v1';
  const SUPERVISORS_KEY = 'as.supervisors.v1';

  // Elements
  const asTableBody = document.querySelector('#asTable tbody');
  const asSelectAll = document.getElementById('asSelectAll');
  const asSearch = document.getElementById('asSearch');
  const asProgramFilter = document.getElementById('asProgramFilter');
  const asStatusFilter = document.getElementById('asStatusFilter');
  const asExport = document.getElementById('asExport');
  const bulkAutoAssign = document.getElementById('bulkAutoAssign');
  const bulkUnassign = document.getElementById('bulkUnassign');

  const assignModal = new bootstrap.Modal(document.getElementById('assignModal'));
  const assignForm = document.getElementById('assignForm');
  const assignId = document.getElementById('assignId');
  const assignStudent = document.getElementById('assignStudent');
  const assignSupervisor = document.getElementById('assignSupervisor');
  const assignType = document.getElementById('assignType');

  // Simple demo data initialization
  function seedIfEmpty(key, seed) {
    if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(seed));
  }

  seedIfEmpty(STUDENTS_KEY, [
    { id: 'S1001', name: 'Alice Johnson', program: 'Computer Science' },
    { id: 'S1002', name: 'Brian Smith', program: 'Information Technology' },
    { id: 'S1003', name: 'Chen Wei', program: 'Software Engineering' },
    { id: 'S1004', name: 'Diana Ross', program: 'Data Science' }
  ]);

  seedIfEmpty(SUPERVISORS_KEY, [
    { id: 'U200', name: 'Dr. Helen Park', type: 'University', capacity: 3 },
    { id: 'U201', name: 'Dr. Omar Khan', type: 'University', capacity: 2 },
    { id: 'I300', name: 'Eng. Sam Lee', type: 'Industry', capacity: 4 }
  ]);

  function read(key) { return JSON.parse(localStorage.getItem(key) || '[]'); }
  function write(key, v) { localStorage.setItem(key, JSON.stringify(v)); }

  function loadData() {
    return {
      students: read(STUDENTS_KEY),
      supervisors: read(SUPERVISORS_KEY),
      assignments: read(STORAGE_KEY)
    };
  }

  // Render functions
  function renderTable() {
    const { students, supervisors, assignments } = loadData();
    const q = (asSearch.value || '').toLowerCase();
    const prog = asProgramFilter.value;
    const status = asStatusFilter.value;

    asTableBody.innerHTML = '';

    students.forEach(student => {
      const assign = assignments.find(a => a.studentId === student.id);
      const supervisor = assign ? supervisors.find(s => s.id === assign.supervisorId) : null;
      const assignedStatus = assign ? 'Assigned' : 'Unassigned';

      if (prog && student.program !== prog) return;
      if (status && assignedStatus !== status) return;
      if (q) {
        const hay = `${student.id} ${student.name} ${student.program} ${supervisor ? supervisor.name : ''}`.toLowerCase();
        if (!hay.includes(q)) return;
      }

      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><input class="as-row-check" data-id="${student.id}" type="checkbox"></td>
        <td>${student.id}</td>
        <td>${student.name}</td>
        <td>${student.program}</td>
        <td>${supervisor ? supervisor.name : '<span class="text-muted">—</span>'}</td>
        <td>${assign ? assign.type : '<span class="text-muted">—</span>'}</td>
        <td>${assign ? new Date(assign.assignedOn).toLocaleDateString() : '<span class="text-muted">—</span>'}</td>
        <td>
          <div class="btn-group" role="group">
            <button class="btn btn-sm btn-outline-primary btn-assign" data-id="${student.id}"><i class="bi bi-pencil"></i></button>
            <button class="btn btn-sm btn-outline-danger btn-unassign" data-id="${student.id}"><i class="bi bi-trash"></i></button>
          </div>
        </td>
      `;

      asTableBody.appendChild(tr);
    });
  }

  // Helpers
  function populateSelects() {
    const { students, supervisors } = loadData();
    assignStudent.innerHTML = '';
    assignSupervisor.innerHTML = '';

    students.forEach(s => {
      const opt = document.createElement('option');
      opt.value = s.id; opt.textContent = `${s.id} — ${s.name} (${s.program})`;
      assignStudent.appendChild(opt);
    });

    supervisors.forEach(s => {
      const opt = document.createElement('option');
      opt.value = s.id; opt.textContent = `${s.id} — ${s.name} [${s.type}] (cap ${s.capacity})`;
      assignSupervisor.appendChild(opt);
    });
  }

  function saveAssignment(obj) {
    const data = read(STORAGE_KEY);
    const existingIndex = data.findIndex(a => a.studentId === obj.studentId);
    if (existingIndex >= 0) data.splice(existingIndex, 1, obj); else data.push(obj);
    write(STORAGE_KEY, data);
    renderTable();
  }

  function unassignStudent(studentId) {
    const data = read(STORAGE_KEY).filter(a => a.studentId !== studentId);
    write(STORAGE_KEY, data);
    renderTable();
  }

  // Events
  assignForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const payload = {
      studentId: assignStudent.value,
      supervisorId: assignSupervisor.value,
      type: assignType.value,
      assignedOn: new Date().toISOString()
    };
    saveAssignment(payload);
    assignModal.hide();
  });

  document.addEventListener('click', (e) => {
    if (e.target.closest('.btn-assign')) {
      const id = e.target.closest('.btn-assign').dataset.id;
      const { assignments } = loadData();
      const found = assignments.find(a => a.studentId === id);
      assignId.value = id;
      if (found) {
        assignStudent.value = found.studentId;
        assignSupervisor.value = found.supervisorId;
        assignType.value = found.type;
      } else {
        assignStudent.value = id;
        assignSupervisor.selectedIndex = 0;
        assignType.value = 'University';
      }
      assignModal.show();
    }

    if (e.target.closest('.btn-unassign')) {
      const id = e.target.closest('.btn-unassign').dataset.id;
      if (confirm('Unassign supervisor from ' + id + '?')) unassignStudent(id);
    }
  });

  asSelectAll.addEventListener('change', (e) => {
    document.querySelectorAll('.as-row-check').forEach(ch => ch.checked = e.target.checked);
  });

  asSearch.addEventListener('input', renderTable);
  asProgramFilter.addEventListener('change', renderTable);
  asStatusFilter.addEventListener('change', renderTable);

  bulkUnassign.addEventListener('click', () => {
    const checked = Array.from(document.querySelectorAll('.as-row-check:checked')).map(i => i.dataset.id);
    if (!checked.length) return alert('No students selected');
    if (!confirm(`Unassign ${checked.length} selected students?`)) return;
    checked.forEach(id => unassignStudent(id));
  });

  bulkAutoAssign.addEventListener('click', () => {
    const { students, supervisors, assignments } = loadData();
    const assignedStudentIds = new Set(assignments.map(a => a.studentId));
    const availableSupervisors = supervisors.map(s => ({ ...s, remaining: s.capacity - assignments.filter(a => a.supervisorId === s.id).length }));

    students.forEach(student => {
      if (assignedStudentIds.has(student.id)) return; // skip already assigned
      // find a supervisor of any type with remaining capacity and matching program preference (simple round-robin)
      const candidate = availableSupervisors.find(s => s.remaining > 0);
      if (candidate) {
        saveAssignment({ studentId: student.id, supervisorId: candidate.id, type: candidate.type, assignedOn: new Date().toISOString() });
        candidate.remaining--;
      }
    });

    alert('Auto-assign completed');
  });

  asExport.addEventListener('click', () => {
    const { students, supervisors, assignments } = loadData();
    const rows = ['Student ID,Student Name,Program,Supervisor ID,Supervisor Name,Supervisor Type,Assigned On'];
    students.forEach(s => {
      const a = assignments.find(x => x.studentId === s.id);
      const sup = a ? supervisors.find(x => x.id === a.supervisorId) : null;
      rows.push([s.id, `"${s.name}"`, s.program, sup ? sup.id : '', sup ? `"${sup.name}"` : '', a ? a.type : '', a ? a.assignedOn : ''].join(','));
    });
    const blob = new Blob([rows.join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'assignments.csv'; a.click(); URL.revokeObjectURL(url);
  });

  // Initialize
  populateSelects();
  renderTable();
});
