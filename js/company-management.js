document.addEventListener('DOMContentLoaded', () => {
  const STORAGE_KEY = 'cm.companies.v1';
  const cmTableBody = document.querySelector('#cmTable tbody');
  const cmSearch = document.getElementById('cmSearch');
  const cmIndustryFilter = document.getElementById('cmIndustryFilter');
  const cmExport = document.getElementById('cmExport');
  const cmImportBtn = document.getElementById('cmImportBtn');
  const cmImportFile = document.getElementById('cmImportFile');
  const cmBulkDelete = document.getElementById('cmBulkDelete');
  const cmSelectAll = document.getElementById('cmSelectAll');

  const companyModalEl = document.getElementById('companyModal');
  const companyModal = new bootstrap.Modal(companyModalEl);
  const companyForm = document.getElementById('companyForm');
  const cmId = document.getElementById('cmId');
  const cmCompanyId = document.getElementById('cmCompanyId');
  const cmName = document.getElementById('cmName');
  const cmIndustry = document.getElementById('cmIndustry');
  const cmContact = document.getElementById('cmContact');
  const cmPhone = document.getElementById('cmPhone');
  const cmEmail = document.getElementById('cmEmail');

  function read(){ return JSON.parse(localStorage.getItem(STORAGE_KEY)||'[]'); }
  function write(v){ localStorage.setItem(STORAGE_KEY, JSON.stringify(v)); }

  // Seed demo data
  if (!localStorage.getItem(STORAGE_KEY)) {
    write([
      { id: 'C001', name: 'Acme Solutions', industry: 'Technology', contact: 'Jane Doe', phone: '555-1234', email: 'jane@acme.com', placements: 5 },
      { id: 'C002', name: 'Global Manufacturing', industry: 'Manufacturing', contact: 'John Roe', phone: '555-5678', email: 'john@global.com', placements: 2 }
    ]);
  }

  function renderTable(){
    const rows = read();
    const q = (cmSearch.value||'').toLowerCase();
    const ind = cmIndustryFilter.value;
    cmTableBody.innerHTML = '';
    rows.forEach(r => {
      if (ind && r.industry !== ind) return;
      if (q) {
        const hay = `${r.id} ${r.name} ${r.industry} ${r.contact} ${r.email}`.toLowerCase();
        if (!hay.includes(q)) return;
      }
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><input class="cm-row-check" data-id="${r.id}" type="checkbox"></td>
        <td>${r.id}</td>
        <td>${r.name}</td>
        <td>${r.industry || ''}</td>
        <td>${r.contact || ''}</td>
        <td>${r.phone || ''}</td>
        <td>${r.email || ''}</td>
        <td>${r.placements||0}</td>
        <td>
          <div class="btn-group" role="group">
            <button class="btn btn-sm btn-outline-primary btn-edit" data-id="${r.id}"><i class="bi bi-pencil"></i></button>
            <button class="btn btn-sm btn-outline-danger btn-delete" data-id="${r.id}"><i class="bi bi-trash"></i></button>
          </div>
        </td>
      `;
      cmTableBody.appendChild(tr);
    });
  }

  // Helpers
  function getById(id){ return read().find(x=>x.id===id); }
  function saveCompany(obj){
    const data = read();
    const idx = data.findIndex(x=>x.id===obj.id);
    if (idx>=0) data.splice(idx,1,obj); else data.push(obj);
    write(data);
    renderTable();
  }
  function deleteCompany(id){ write(read().filter(x=>x.id!==id)); renderTable(); }

  // Form submit
  companyForm.addEventListener('submit', (e)=>{
    e.preventDefault();
    const obj = {
      id: cmCompanyId.value.trim(),
      name: cmName.value.trim(),
      industry: cmIndustry.value.trim(),
      contact: cmContact.value.trim(),
      phone: cmPhone.value.trim(),
      email: cmEmail.value.trim(),
      placements: Number(getById(cmCompanyId.value)?.placements || 0)
    };
    if (!obj.id || !obj.name) return alert('Company ID and Name are required');
    saveCompany(obj);
    companyModal.hide();
    companyForm.reset();
  });

  // Row actions
  document.addEventListener('click', (e)=>{
    if (e.target.closest('.btn-edit')){
      const id = e.target.closest('.btn-edit').dataset.id;
      const r = getById(id);
      if (!r) return;
      cmCompanyId.value = r.id; cmCompanyId.disabled = true;
      cmName.value = r.name; cmIndustry.value = r.industry; cmContact.value = r.contact; cmPhone.value = r.phone; cmEmail.value = r.email;
      companyModal.show();
    }
    if (e.target.closest('.btn-delete')){
      const id = e.target.closest('.btn-delete').dataset.id;
      if (!confirm('Delete company '+id+'?')) return;
      deleteCompany(id);
    }
  });

  // Select all
  cmSelectAll.addEventListener('change', (e)=> document.querySelectorAll('.cm-row-check').forEach(c=>c.checked = e.target.checked));

  // Bulk delete
  cmBulkDelete.addEventListener('click', ()=>{
    const checked = Array.from(document.querySelectorAll('.cm-row-check:checked')).map(i=>i.dataset.id);
    if (!checked.length) return alert('No companies selected');
    if (!confirm(`Delete ${checked.length} companies?`)) return;
    let data = read();
    data = data.filter(d=>!checked.includes(d.id));
    write(data);
    renderTable();
  });

  // Export CSV
  cmExport.addEventListener('click', ()=>{
    const rows = ['Company ID,Name,Industry,Contact,Phone,Email,Placements'];
    read().forEach(r=> rows.push([`"${r.id}"`,`"${r.name.replace(/"/g,'""')}"`,`"${r.industry||''}"`,`"${r.contact||''}"`,`"${r.phone||''}"`,`"${r.email||''}"`,`${r.placements||0}`].join(',')));
    const blob = new Blob([rows.join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = 'companies.csv'; a.click(); URL.revokeObjectURL(url);
  });

  // Import CSV (very simple parser, expects header)
  cmImportBtn.addEventListener('click', ()=> cmImportFile.click());
  cmImportFile.addEventListener('change', (e)=>{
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
        data.push({ id: cols[0], name: cols[1]||'', industry: cols[2]||'', contact: cols[3]||'', phone: cols[4]||'', email: cols[5]||'', placements: Number(cols[6]||0) });
      }
      write(data);
      cmImportFile.value = '';
      renderTable();
      alert('Import complete');
    };
    reader.readAsText(f);
  });

  function parseCsvLine(line){
    // naive CSV parse supporting quoted fields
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

  // Search/filter
  cmSearch.addEventListener('input', renderTable);
  cmIndustryFilter.addEventListener('change', renderTable);

  // When modal hides, ensure companyId is enabled and form reset
  companyModalEl.addEventListener('hidden.bs.modal', ()=>{ cmCompanyId.disabled = false; companyForm.reset(); });

  renderTable();
});
