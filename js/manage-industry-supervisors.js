document.addEventListener('DOMContentLoaded', () => {
  const STORAGE_KEY = 'mis.supervisors.v1';
  const misTableBody = document.querySelector('#misTable tbody');
  const misSearch = document.getElementById('misSearch');
  const misStatusFilter = document.getElementById('misStatusFilter');
  const misExport = document.getElementById('misExport');
  const misImportBtn = document.getElementById('misImportBtn');
  const misImportFile = document.getElementById('misImportFile');
  const misBulkDelete = document.getElementById('misBulkDelete');
  const misSelectAll = document.getElementById('misSelectAll');

  const misModalEl = document.getElementById('misModal');
  const misModal = new bootstrap.Modal(misModalEl);
  const misForm = document.getElementById('misForm');
  const misId = document.getElementById('misId');
  const misSupervisorId = document.getElementById('misSupervisorId');
  const misName = document.getElementById('misName');
  const misEmail = document.getElementById('misEmail');
  const misPhone = document.getElementById('misPhone');
  const misCompany = document.getElementById('misCompany');
  const misStatus = document.getElementById('misStatus');

  function read(){ return JSON.parse(localStorage.getItem(STORAGE_KEY)||'[]'); }
  function write(v){ localStorage.setItem(STORAGE_KEY, JSON.stringify(v)); }

  if (!localStorage.getItem(STORAGE_KEY)) {
    write([
      { id: 'I001', name: 'Eng. Sam Lee', email: 'sam@acme.com', phone: '555-1001', company: 'Acme Solutions', status: 'Active' },
      { id: 'I002', name: 'Eng. Maria Garcia', email: 'maria@global.com', phone: '555-2002', company: 'Global Manufacturing', status: 'Active' },
      { id: 'I003', name: 'Dr. Alex Chen', email: 'alex@techcorp.com', phone: '555-3003', company: 'TechCorp', status: 'Inactive' }
    ]);
  }

  function renderTable(){
    const rows = read();
    const q = (misSearch.value||'').toLowerCase();
    const status = misStatusFilter.value;
    misTableBody.innerHTML = '';
    rows.forEach(r => {
      if (status && r.status !== status) return;
      if (q) {
        const hay = `${r.id} ${r.name} ${r.email} ${r.company}`.toLowerCase();
        if (!hay.includes(q)) return;
      }
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><input class="mis-row-check" data-id="${r.id}" type="checkbox"></td>
        <td>${r.id}</td>
        <td>${r.name}</td>
        <td>${r.email || ''}</td>
        <td>${r.phone || ''}</td>
        <td>${r.company || ''}</td>
        <td><span class="badge ${r.status==='Active' ? 'bg-success' : 'bg-secondary'}">${r.status}</span></td>
        <td>
          <div class="btn-group" role="group">
            <button class="btn btn-sm btn-outline-primary btn-edit" data-id="${r.id}"><i class="bi bi-pencil"></i></button>
            <button class="btn btn-sm btn-outline-danger btn-delete" data-id="${r.id}"><i class="bi bi-trash"></i></button>
          </div>
        </td>
      `;
      misTableBody.appendChild(tr);
    });
  }

  function getById(id){ return read().find(x=>x.id===id); }
  function saveSupervisor(obj){
    const data = read();
    const idx = data.findIndex(x=>x.id===obj.id);
    if (idx>=0) data.splice(idx,1,obj); else data.push(obj);
    write(data);
    renderTable();
  }
  function deleteSupervisor(id){ write(read().filter(x=>x.id!==id)); renderTable(); }

  misForm.addEventListener('submit', (e)=>{
    e.preventDefault();
    const obj = {
      id: misSupervisorId.value.trim(),
      name: misName.value.trim(),
      email: misEmail.value.trim(),
      phone: misPhone.value.trim(),
      company: misCompany.value.trim(),
      status: misStatus.value
    };
    if (!obj.id || !obj.name) return alert('ID and Name are required');
    saveSupervisor(obj);
    misModal.hide();
    misForm.reset();
  });

  document.addEventListener('click', (e)=>{
    if (e.target.closest('.btn-edit')){
      const id = e.target.closest('.btn-edit').dataset.id;
      const r = getById(id);
      if (!r) return;
      misId.value = id; misSupervisorId.value = r.id; misSupervisorId.disabled = true;
      misName.value = r.name; misEmail.value = r.email; misPhone.value = r.phone; misCompany.value = r.company; misStatus.value = r.status;
      misModal.show();
    }
    if (e.target.closest('.btn-delete')){
      const id = e.target.closest('.btn-delete').dataset.id;
      if (!confirm('Delete supervisor '+id+'?')) return;
      deleteSupervisor(id);
    }
  });

  misSelectAll.addEventListener('change', (e)=> document.querySelectorAll('.mis-row-check').forEach(c=>c.checked = e.target.checked));

  misBulkDelete.addEventListener('click', ()=>{
    const checked = Array.from(document.querySelectorAll('.mis-row-check:checked')).map(i=>i.dataset.id);
    if (!checked.length) return alert('No supervisors selected');
    if (!confirm(`Delete ${checked.length} supervisors?`)) return;
    let data = read();
    data = data.filter(d=>!checked.includes(d.id));
    write(data);
    renderTable();
  });

  misExport.addEventListener('click', ()=>{
    const rows = ['ID,Name,Email,Phone,Company,Status'];
    read().forEach(r=> rows.push([`"${r.id}"`,`"${r.name.replace(/"/g,'""')}"`,`"${r.email||''}"`,`"${r.phone||''}"`,`"${r.company||''}"`,`"${r.status}"`].join(',')));
    const blob = new Blob([rows.join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = 'industry-supervisors.csv'; a.click(); URL.revokeObjectURL(url);
  });

  misImportBtn.addEventListener('click', ()=> misImportFile.click());
  misImportFile.addEventListener('change', (e)=>{
    const f = e.target.files[0]; if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = reader.result;
      const lines = text.split(/\r?\n/).map(l=>l.trim()).filter(l=>l);
      if (lines.length<=1) return alert('CSV contains no data');
      const data = read();
      for (let i=1;i<lines.length;i++){
        const cols = parseCsvLine(lines[i]);
        if (!cols[0]) continue;
        data.push({ id: cols[0], name: cols[1]||'', email: cols[2]||'', phone: cols[3]||'', company: cols[4]||'', status: cols[5]||'Active' });
      }
      write(data);
      misImportFile.value = '';
      renderTable();
      alert('Import complete');
    };
    reader.readAsText(f);
  });

  function parseCsvLine(line){
    const res = []; let cur=''; let inQ=false;
    for (let i=0;i<line.length;i++){
      const ch = line[i];
      if (ch==='"') { if (inQ && line[i+1]==='"') { cur += '"'; i++; } else inQ = !inQ; continue; }
      if (ch===',' && !inQ) { res.push(cur); cur=''; continue; }
      cur += ch;
    }
    res.push(cur);
    return res.map(s=>s.trim().replace(/^"|"$/g,''));
  }

  misModalEl.addEventListener('hidden.bs.modal', ()=>{ misSupervisorId.disabled = false; misForm.reset(); });

  misSearch.addEventListener('input', renderTable);
  misStatusFilter.addEventListener('change', renderTable);

  renderTable();
});
