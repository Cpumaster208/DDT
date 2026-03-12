document.addEventListener('DOMContentLoaded', () => {
  const STORAGE_KEY = 'in.notifications.v1';
  const inTableBody = document.querySelector('#inTable tbody');
  const inSearch = document.getElementById('inSearch');
  const inType = document.getElementById('inType');
  const inImportBtn = document.getElementById('inImportBtn');
  const inImportFile = document.getElementById('inImportFile');
  const inExport = document.getElementById('inExport');

  const inModalEl = document.getElementById('inModal');
  const inModal = new bootstrap.Modal(inModalEl);
  const inForm = document.getElementById('inForm');
  const inId = document.getElementById('inId');
  const inTypeSelect = document.getElementById('inTypeSelect');
  const inSchedule = document.getElementById('inSchedule');
  const inRecipient = document.getElementById('inRecipient');
  const inCompany = document.getElementById('inCompany');
  const inMessage = document.getElementById('inMessage');

  function read(){ return JSON.parse(localStorage.getItem(STORAGE_KEY)||'[]'); }
  function write(v){ localStorage.setItem(STORAGE_KEY, JSON.stringify(v)); }

  if (!localStorage.getItem(STORAGE_KEY)) {
    const now = new Date();
    write([
      { id: 'N1001', ts: new Date(now.getTime()-600000).toISOString(), type: 'Email', recipient: 'eng.sam@company.com', company: 'Acme Solutions', message: 'Reminder: student visit tomorrow' },
      { id: 'N1002', ts: new Date(now.getTime()-3600000).toISOString(), type: 'Portal', recipient: 'I300', company: 'Global Manufacturing', message: 'Please complete evaluation forms' }
    ]);
  }

  function renderTable(){
    const items = read().slice().sort((a,b)=> new Date(b.ts)-new Date(a.ts));
    const q = (inSearch.value||'').toLowerCase();
    const typeFilter = inType.value;
    inTableBody.innerHTML = '';
    items.forEach(i=>{
      if (typeFilter && i.type !== typeFilter) return;
      if (q) {
        const hay = `${i.recipient} ${i.company} ${i.message}`.toLowerCase();
        if (!hay.includes(q)) return;
      }
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${i.ts ? new Date(i.ts).toLocaleString() : '-'}</td>
        <td>${i.type}</td>
        <td>${escapeHtml(i.recipient)}</td>
        <td>${escapeHtml(i.company||'')}</td>
        <td>${escapeHtml(i.message||'')}</td>
        <td>
          <div class="btn-group" role="group">
            <button class="btn btn-sm btn-outline-primary btn-edit" data-id="${i.id}"><i class="bi bi-pencil"></i></button>
            <button class="btn btn-sm btn-outline-danger btn-delete" data-id="${i.id}"><i class="bi bi-trash"></i></button>
          </div>
        </td>
      `;
      inTableBody.appendChild(tr);
    });
  }

  function escapeHtml(s){ return (s||'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'); }

  inForm.addEventListener('submit', (e)=>{
    e.preventDefault();
    const obj = {
      id: inId.value || 'N'+Math.floor(Math.random()*9000+1000),
      ts: inSchedule.value ? new Date(inSchedule.value).toISOString() : new Date().toISOString(),
      type: inTypeSelect.value,
      recipient: inRecipient.value.trim(),
      company: inCompany.value.trim(),
      message: inMessage.value.trim()
    };
    const data = read();
    const idx = data.findIndex(x=>x.id===obj.id);
    if (idx>=0) data.splice(idx,1,obj); else data.push(obj);
    write(data); inModal.hide(); inForm.reset(); renderTable();
  });

  document.addEventListener('click', (e)=>{
    if (e.target.closest('.btn-edit')){
      const id = e.target.closest('.btn-edit').dataset.id; const entry = read().find(x=>x.id===id); if (!entry) return;
      inId.value = entry.id; inTypeSelect.value = entry.type; inSchedule.value = entry.ts ? new Date(entry.ts).toISOString().slice(0,16) : ''; inRecipient.value = entry.recipient; inCompany.value = entry.company; inMessage.value = entry.message; inModal.show();
    }
    if (e.target.closest('.btn-delete')){
      const id = e.target.closest('.btn-delete').dataset.id; if (!confirm('Delete notification '+id+'?')) return; write(read().filter(x=>x.id!==id)); renderTable();
    }
  });

  inImportBtn.addEventListener('click', ()=> inImportFile.click());
  inImportFile.addEventListener('change', (e)=>{
    const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = ()=>{
      const lines = r.result.split(/\r?\n/).map(l=>l.trim()).filter(l=>l);
      if (lines.length<=1) return alert('No data'); const data = read();
      for (let i=1;i<lines.length;i++){ const cols = parseCsvLine(lines[i]); if (!cols[0]) continue; data.push({ id: cols[0], ts: cols[1]||new Date().toISOString(), type: cols[2]||'Email', recipient: cols[3]||'', company: cols[4]||'', message: cols[5]||'' }); }
      write(data); inImportFile.value=''; renderTable(); alert('Import complete');
    }; r.readAsText(f);
  });

  inExport.addEventListener('click', ()=>{
    const rows = ['ID,Timestamp,Type,Recipient,Company,Message'];
    read().forEach(r=> rows.push([`"${r.id}"`,`"${r.ts}"`,`"${r.type}"`,`"${r.recipient.replace(/"/g,'""')}"`,`"${(r.company||'').replace(/"/g,'""')}"`,`"${(r.message||'').replace(/"/g,'""')}"`].join(',')));
    const blob = new Blob([rows.join('\n')], { type: 'text/csv' }); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = 'industry-notifications.csv'; a.click(); URL.revokeObjectURL(url);
  });

  function parseCsvLine(line){ const res=[]; let cur=''; let inQ=false; for(let i=0;i<line.length;i++){ const ch=line[i]; if(ch==='"'){ if(inQ && line[i+1]==='"'){ cur+='"'; i++; } else inQ=!inQ; continue; } if(ch===',' && !inQ){ res.push(cur); cur=''; continue; } cur+=ch; } res.push(cur); return res.map(s=>s.trim().replace(/^"|"$/g,'')); }

  inSearch.addEventListener('input', renderTable); inType.addEventListener('change', renderTable);

  renderTable();
});
