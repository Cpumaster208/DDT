// Academic Years management (client-side, localStorage-backed)
(() => {
  const STORAGE_KEY = 'ipt_academic_years_v1';

  function uid() {
    return 'ay_' + Math.random().toString(36).slice(2, 9);
  }

  function sampleData() {
    return [
      { id: uid(), year: '2025/2026', semester: 'Odd', start: '2025-01-10', end: '2025-06-30', active: true },
      { id: uid(), year: '2024/2025', semester: 'Even', start: '2024-08-01', end: '2024-12-20', active: false }
    ];
  }

  function loadData() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const data = sampleData();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      return data;
    }
    try { return JSON.parse(raw); } catch { return sampleData(); }
  }

  function saveData(data) { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); }

  function renderTable(data, filterText = '', filterSemester = '', showInactive = true) {
    const tbody = document.querySelector('#ayTable tbody');
    tbody.innerHTML = '';
    const text = filterText.trim().toLowerCase();
    data.filter(row => {
      if (filterSemester && row.semester !== filterSemester) return false;
      if (!showInactive && !row.active) return false;
      if (!text) return true;
      return row.year.toLowerCase().includes(text) || row.semester.toLowerCase().includes(text) || row.id.toLowerCase().includes(text);
    }).forEach(row => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><input type="checkbox" class="row-select" data-id="${row.id}" aria-label="Select ${row.year} ${row.semester}"></td>
        <td><small class="text-muted">${row.id}</small></td>
        <td>${row.year}</td>
        <td>${row.semester}</td>
        <td>${row.start}</td>
        <td>${row.end}</td>
        <td>${row.active ? '<span class="badge bg-success">Active</span>' : '<span class="badge bg-secondary">Inactive</span>'}</td>
        <td class="table-actions">
          <button class="btn btn-sm btn-outline-primary me-1" data-action="edit" data-id="${row.id}" title="Edit"><i class="bi bi-pencil" aria-hidden="true"></i><span class="visually-hidden">Edit</span></button>
          <button class="btn btn-sm btn-outline-danger" data-action="delete" data-id="${row.id}" title="Delete"><i class="bi bi-trash" aria-hidden="true"></i><span class="visually-hidden">Delete</span></button>
        </td>
      `;
      tbody.appendChild(tr);
    });
    const selectAll = document.getElementById('selectAll'); if (selectAll) selectAll.checked = false;
  }

  function exportCsv(data) {
    const cols = ['id','year','semester','start','end','active'];
    const rows = [cols.join(',')].concat(data.map(r => cols.map(c => JSON.stringify(r[c] ?? '')).join(',')));
    const csv = rows.join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'academic_years.csv';
    document.body.appendChild(a); a.click(); a.remove();
    URL.revokeObjectURL(url);
  }

  document.addEventListener('DOMContentLoaded', () => {
    let data = loadData();
    const modalEl = document.getElementById('yearModal');
    const yearModal = modalEl ? new bootstrap.Modal(modalEl) : null;

    const form = document.getElementById('yearForm');
    const ayId = document.getElementById('ayId');
    const ayYear = document.getElementById('ayYear');
    const aySemester = document.getElementById('aySemester');
    const ayStart = document.getElementById('ayStart');
    const ayEnd = document.getElementById('ayEnd');
    const ayActive = document.getElementById('ayActive');

    const searchInput = document.getElementById('aySearch');
    const filterSelect = document.getElementById('ayFilter');
    const exportBtn = document.getElementById('exportCsv');

    function refresh() {
      const text = searchInput.value || '';
      const sem = filterSelect.value || '';
      renderTable(data, text, sem);
    }

    refresh();

    // Open modal for add
    document.querySelector('[data-bs-target="#yearModal"]').addEventListener('click', () => {
      ayId.value = '';
      ayYear.value = '';
      aySemester.value = 'Odd';
      ayStart.value = '';
      ayEnd.value = '';
      ayActive.checked = false;
      document.getElementById('yearModalTitle').textContent = 'Add Academic Year / Semester';
    });

    // Handle edit/delete via event delegation
    document.querySelector('#ayTable tbody').addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (!btn) return;
      const action = btn.getAttribute('data-action');
      const id = btn.getAttribute('data-id');
      const row = data.find(r => r.id === id);
      if (!row) return;
      if (action === 'edit') {
        ayId.value = row.id;
        ayYear.value = row.year;
        aySemester.value = row.semester;
        ayStart.value = row.start;
        ayEnd.value = row.end;
        ayActive.checked = !!row.active;
        document.getElementById('yearModalTitle').textContent = 'Edit Academic Year / Semester';
        yearModal.show();
      } else if (action === 'delete') {
        if (!confirm('Delete this academic year? This action cannot be undone.')) return;
        data = data.filter(r => r.id !== id);
        saveData(data); refresh();
      }
    });

    // Form submit
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const id = ayId.value || uid();
      const record = { id, year: ayYear.value.trim(), semester: aySemester.value, start: ayStart.value, end: ayEnd.value, active: ayActive.checked };
      // basic validation
      if (!/^[0-9]{4}\/[0-9]{4}$/.test(record.year)) { alert('Academic year must be in YYYY/YYYY format'); return; }
      if (new Date(record.start) > new Date(record.end)) { alert('Start date must be before end date'); return; }
      const exists = data.findIndex(r => r.id === id);
      if (exists >= 0) data[exists] = record; else data.unshift(record);
      saveData(data);
      yearModal.hide();
      refresh();
    });

    searchInput.addEventListener('input', refresh);
    filterSelect.addEventListener('change', refresh);
    exportBtn.addEventListener('click', () => exportCsv(data));

    // extra controls
    const importFile = document.getElementById('importFile');
    const bulkDeleteBtn = document.getElementById('bulkDelete');
    const setActiveBtn = document.getElementById('setActiveSelected');
    const selectAll = document.getElementById('selectAll');
    const showInactive = document.getElementById('showInactive');

    function getSelectedIds() {
      return Array.from(document.querySelectorAll('#ayTable tbody .row-select:checked')).map(cb => cb.getAttribute('data-id'));
    }

    if (selectAll) {
      selectAll.addEventListener('change', (e) => {
        const checked = e.target.checked;
        document.querySelectorAll('#ayTable tbody .row-select').forEach(cb => cb.checked = checked);
      });
    }

    if (bulkDeleteBtn) {
      bulkDeleteBtn.addEventListener('click', () => {
        const ids = getSelectedIds();
        if (!ids.length) { alert('No rows selected'); return; }
        if (!confirm(`Delete ${ids.length} selected academic year(s)?`)) return;
        data = data.filter(r => !ids.includes(r.id));
        saveData(data); refresh();
      });
    }

    if (setActiveBtn) {
      setActiveBtn.addEventListener('click', () => {
        const ids = getSelectedIds();
        if (!ids.length) { alert('No rows selected'); return; }
        if (!confirm(`Set ${ids.length} selected academic year(s) to Active?`)) return;
        data = data.map(r => ({ ...r, active: ids.includes(r.id) ? true : r.active }));
        saveData(data); refresh();
      });
    }

    if (importFile) {
      importFile.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          const text = reader.result;
          try {
            const lines = text.split(/\r?\n/).filter(Boolean);
            const header = lines.shift().split(',').map(h => h.trim().replace(/"/g,''));
            const imported = lines.map(line => {
              const cols = line.split(',').map(c => c.trim().replace(/^"|"$/g,''));
              const obj = {};
              header.forEach((h, i) => obj[h] = cols[i] ?? '');
              return obj;
            });
            imported.forEach(r => {
              const id = r.id && r.id !== '' ? r.id : uid();
              const record = { id, year: r.year || r.academic_year || r.academicYear || '', semester: r.semester || '', start: r.start || r.start_date || '', end: r.end || r.end_date || '', active: String(r.active).toLowerCase() === 'true' };
              const idx = data.findIndex(x => x.id === record.id);
              if (idx >= 0) data[idx] = record; else data.unshift(record);
            });
            saveData(data); refresh();
            alert(`Imported ${imported.length} rows`);
          } catch (err) { console.error(err); alert('Failed to import CSV'); }
        };
        reader.readAsText(file);
        e.target.value = '';
      });
    }

    if (showInactive) showInactive.addEventListener('change', refresh);
  });
})();
