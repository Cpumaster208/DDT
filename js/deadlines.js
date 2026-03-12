document.addEventListener('DOMContentLoaded', () => {
  const STORAGE_KEY = 'dl.deadlines.v1';
  const dlTableBody = document.querySelector('#dlTable tbody');
  const dlSearch = document.getElementById('dlSearch');
  const dlCategory = document.getElementById('dlCategory');
  const dlDateFilter = document.getElementById('dlDateFilter');
  const dlImportBtn = document.getElementById('dlImportBtn');
  const dlImportFile = document.getElementById('dlImportFile');
  const dlExport = document.getElementById('dlExport');

  const dlModalEl = document.getElementById('dlModal');
  const dlModal = new bootstrap.Modal(dlModalEl);
  const dlForm = document.getElementById('dlForm');
  const dlId = document.getElementById('dlId');
  const dlTitle = document.getElementById('dlTitle');
  const dlDue = document.getElementById('dlDue');
  const dlCat = document.getElementById('dlCat');
  const dlApplies = document.getElementById('dlApplies');
  const dlNotes = document.getElementById('dlNotes');

  function read(){ return JSON.parse(localStorage.getItem(STORAGE_KEY)||'[]'); }
  function write(v){ localStorage.setItem(STORAGE_KEY, JSON.stringify(v)); }

  if (!localStorage.getItem(STORAGE_KEY)) {
    const now = new Date();
    write([
      { id: 'D001', title: 'Project Proposal', due: new Date(now.getTime()+2*24*3600*1000).toISOString(), category: 'Submission', applies: 'Students', notes: 'Submit proposal via portal' },
      { id: 'D002', title: 'Final Presentation', due: new Date(now.getTime()+30*24*3600*1000).toISOString(), category: 'Presentation', applies: 'Students', notes: 'Prepare slides' }
    ]);
  }

  function renderTable(){
    const items = read().slice().sort((a,b)=> new Date(a.due)-new Date(b.due));
    const q = (dlSearch.value||'').toLowerCase();
    const cat = dlCategory.value;
    const date = dlDateFilter.value;
    dlTableBody.innerHTML = '';
    items.forEach(i => {
      if (cat && i.category !== cat) return;
      if (date) {
        const d = i.due.slice(0,10);
        if (d !== date) return;
      }
      if (q) {
        const hay = `${i.title} ${i.category} ${i.applies} ${i.notes}`.toLowerCase();
        if (!hay.includes(q)) return;
      }
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${new Date(i.due).toLocaleString()}</td>
        <td>${escapeHtml(i.title)}</td>
        <td>${i.category}</td>
        <td>${i.applies}</td>
        <td>${escapeHtml(i.notes||'')}</td>
        <td>
          <div class="btn-group" role="group">
            <button class="btn btn-sm btn-outline-primary btn-edit" data-id="${i.id}"><i class="bi bi-pencil"></i></button>
            <button class="btn btn-sm btn-outline-danger btn-delete" data-id="${i.id}"><i class="bi bi-trash"></i></button>
          </div>
        </td>
      `;
      dlTableBody.appendChild(tr);
    });
  }

  function escapeHtml(s){ return (s||'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'); }

  // Form handling
  dlForm.addEventListener('submit', (e)=>{
    e.preventDefault();
    let data = read();
    const obj = {
      id: dlId.value || generateId(),
      title: dlTitle.value.trim(),
      due: new Date(dlDue.value).toISOString(),
      category: dlCat.value,
      applies: dlApplies.value,
      notes: dlNotes.value.trim()
    };
    const idx = data.findIndex(x=>x.id===obj.id);
    if (idx>=0) data.splice(idx,1,obj); else data.push(obj);
    write(data);
    dlModal.hide();
    dlForm.reset();
    renderTable();
  });

  document.addEventListener('click', (e)=>{
    if (e.target.closest('.btn-edit')){
      const id = e.target.closest('.btn-edit').dataset.id;
      const entry = read().find(x=>x.id===id);
      if (!entry) return;
      dlId.value = entry.id; dlTitle.value = entry.title; dlDue.value = new Date(entry.due).toISOString().slice(0,16); dlCat.value = entry.category; dlApplies.value = entry.applies; dlNotes.value = entry.notes;
      dlModal.show();
    }
    if (e.target.closest('.btn-delete')){
      const id = e.target.closest('.btn-delete').dataset.id;
      if (!confirm('Delete deadline '+id+'?')) return;
      write(read().filter(x=>x.id!==id));
      renderTable();
    }
  });

  // Export CSV
  dlExport.addEventListener('click', ()=>{
    const rows = ['ID,Title,Due,Category,Applies,Notes'];
    read().forEach(r => rows.push([`"${r.id}"`,`"${r.title.replace(/"/g,'""')}"`,`"${r.due}"`,`"${r.category}"`,`"${r.applies}"`,`"${(r.notes||'').replace(/"/g,'""')}"`].join(',')));
    const blob = new Blob([rows.join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = 'deadlines.csv'; a.click(); URL.revokeObjectURL(url);
  });

  // Import CSV (simple)
  dlImportBtn.addEventListener('click', ()=> dlImportFile.click());
  dlImportFile.addEventListener('change', (e)=>{
    const f = e.target.files[0]; if (!f) return;
    const reader = new FileReader();
    reader.onload = ()=>{
      const lines = reader.result.split(/\r?\n/).map(l=>l.trim()).filter(l=>l);
      if (lines.length<=1) return alert('No data');
      const data = read();
      for (let i=1;i<lines.length;i++){
        const cols = parseCsvLine(lines[i]);
        if (!cols[0]) continue;
        data.push({ id: cols[0], title: cols[1]||'', due: cols[2]||new Date().toISOString(), category: cols[3]||'', applies: cols[4]||'', notes: cols[5]||'' });
      }
      write(data);
      dlImportFile.value=''; renderTable(); alert('Import complete');
    };
    reader.readAsText(f);
  });

  function parseCsvLine(line){
    const res = []; let cur=''; let inQ=false;
    for (let i=0;i<line.length;i++){
      const ch = line[i];
      if (ch==='"'){ if (inQ && line[i+1]==='"'){ cur+='"'; i++; } else inQ=!inQ; continue; }
      if (ch===',' && !inQ){ res.push(cur); cur=''; continue; }
      cur+=ch;
    }
    res.push(cur); return res.map(s=>s.trim().replace(/^"|"$/g,''));
  }

  function generateId(){ const n = Math.floor(Math.random()*9000)+1000; return 'D'+n; }

  // Filters
  dlSearch.addEventListener('input', renderTable);
  dlCategory.addEventListener('change', renderTable);
  dlDateFilter.addEventListener('change', renderTable);

  renderTable();
});
