document.addEventListener('DOMContentLoaded', () => {
  const STORAGE_KEY = 'fr.recs.v1';
  const frTableBody = document.querySelector('#frTable tbody');
  const frSearch = document.getElementById('frSearch');
  const frStatus = document.getElementById('frStatus');
  const frExport = document.getElementById('frExport');
  const frGenerate = document.getElementById('frGenerate');
  const frModalEl = document.getElementById('frModal');
  const frModal = new bootstrap.Modal(frModalEl);
  const frDetailBody = document.getElementById('frDetailBody');

  function read(){ return JSON.parse(localStorage.getItem(STORAGE_KEY)||'[]'); }
  function write(v){ localStorage.setItem(STORAGE_KEY, JSON.stringify(v)); }

  // Seed demo recommendations
  if (!localStorage.getItem(STORAGE_KEY)) {
    write([
      { id: 'R001', student: 'Alice Johnson (S1001)', placement: 'Acme Solutions', status: 'Recommended', score: 85, notes: 'Good fit; strong skills' },
      { id: 'R002', student: 'Brian Smith (S1002)', placement: 'Global Manufacturing', status: 'Approved', score: 78, notes: 'Recommended with minor training' }
    ]);
  }

  function renderTable(){
    const items = read();
    const q = (frSearch.value||'').toLowerCase();
    const stat = frStatus.value;
    frTableBody.innerHTML = '';
    items.forEach(i => {
      if (stat && i.status !== stat) return;
      if (q) {
        const hay = `${i.student} ${i.placement} ${i.notes}`.toLowerCase();
        if (!hay.includes(q)) return;
      }
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${escapeHtml(i.student)}</td>
        <td>${escapeHtml(i.placement)}</td>
        <td><span class="badge ${i.status==='Approved' ? 'bg-success' : i.status==='Rejected' ? 'bg-danger' : 'bg-info'}">${i.status}</span></td>
        <td>${i.score}</td>
        <td>${escapeHtml(i.notes||'')}</td>
        <td>
          <div class="btn-group" role="group">
            <button class="btn btn-sm btn-outline-primary btn-view" data-id="${i.id}"><i class="bi bi-eye"></i></button>
            <button class="btn btn-sm btn-outline-success btn-approve" data-id="${i.id}"><i class="bi bi-check2-circle"></i></button>
            <button class="btn btn-sm btn-outline-danger btn-reject" data-id="${i.id}"><i class="bi bi-x-circle"></i></button>
          </div>
        </td>
      `;
      frTableBody.appendChild(tr);
    });
  }

  function escapeHtml(s){ return (s||'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'); }

  document.addEventListener('click', (e)=>{
    const view = e.target.closest('.btn-view');
    if (view){ const id = view.dataset.id; const entry = read().find(x=>x.id===id); if (!entry) return; frDetailBody.innerHTML = `
      <dl class="row">
        <dt class="col-sm-3">ID</dt><dd class="col-sm-9">${entry.id}</dd>
        <dt class="col-sm-3">Student</dt><dd class="col-sm-9">${escapeHtml(entry.student)}</dd>
        <dt class="col-sm-3">Placement</dt><dd class="col-sm-9">${escapeHtml(entry.placement)}</dd>
        <dt class="col-sm-3">Status</dt><dd class="col-sm-9">${entry.status}</dd>
        <dt class="col-sm-3">Score</dt><dd class="col-sm-9">${entry.score}</dd>
        <dt class="col-sm-3">Notes</dt><dd class="col-sm-9"><pre class="mb-0">${escapeHtml(entry.notes)}</pre></dd>
      </dl>
      `; frModal.show(); }

    const app = e.target.closest('.btn-approve');
    if (app){ const id = app.dataset.id; const data = read(); const idx = data.findIndex(x=>x.id===id); if (idx>=0){ data[idx].status='Approved'; write(data); renderTable(); } }

    const rej = e.target.closest('.btn-reject');
    if (rej){ const id = rej.dataset.id; const data = read(); const idx = data.findIndex(x=>x.id===id); if (idx>=0){ data[idx].status='Rejected'; write(data); renderTable(); } }
  });

  // Export CSV
  frExport.addEventListener('click', ()=>{
    const rows = ['ID,Student,Placement,Status,Score,Notes'];
    read().forEach(r=> rows.push([`"${r.id}"`,`"${r.student.replace(/"/g,'""')}"`,`"${r.placement.replace(/"/g,'""')}"`,`"${r.status}"`,`${r.score}`,`"${(r.notes||'').replace(/"/g,'""')}"`].join(',')));
    const blob = new Blob([rows.join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = 'final-recommendations.csv'; a.click(); URL.revokeObjectURL(url);
  });

  // Generate recommendation (simple mock)
  frGenerate.addEventListener('click', ()=>{
    const tmpl = { id: 'R'+Math.floor(Math.random()*9000+1000), student: 'New Candidate', placement: 'TBD', status: 'Recommended', score: Math.floor(Math.random()*21)+70, notes: 'Auto-generated recommendation' };
    const data = read(); data.push(tmpl); write(data); renderTable();
    alert('Generated 1 recommendation (demo)');
  });

  frSearch.addEventListener('input', renderTable);
  frStatus.addEventListener('change', renderTable);

  renderTable();
});
