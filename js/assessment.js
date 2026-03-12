// Assessment rubrics management (localStorage demo)
(function(){
  const KEY = 'ipt_assessment_v1';

  function uid(){ return 'r_' + Math.random().toString(36).slice(2,9); }
  function sample(){
    return [
      { id: uid(), name: 'Report Quality', program: 'Computer Science', weight: 40, max: 100, active: true },
      { id: uid(), name: 'Presentation', program: 'Computer Science', weight: 20, max: 50, active: true },
      { id: uid(), name: 'Supervisor Assessment', program: 'Computer Science', weight: 40, max: 100, active: true }
    ];
  }

  function load(){ try{ const r=localStorage.getItem(KEY); return r?JSON.parse(r):sample(); }catch{return sample();} }
  function save(list){ localStorage.setItem(KEY, JSON.stringify(list)); }

  function formatPct(v){ return (Number(v)||0).toFixed(1); }

  function render(list, q='', programFilter=''){
    const tbody = document.querySelector('#assessTable tbody'); tbody.innerHTML='';
    const ql = (q||'').toLowerCase();
    list.filter(r=>{
      if(programFilter && r.program !== programFilter) return false;
      if(!ql) return true;
      return r.name.toLowerCase().includes(ql) || r.program.toLowerCase().includes(ql) || r.id.toLowerCase().includes(ql);
    }).forEach(r=>{
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><input type="checkbox" class="row-select" data-id="${r.id}"></td>
        <td><small class="text-muted">${r.id}</small></td>
        <td>${escapeHtml(r.name)}</td>
        <td>${escapeHtml(r.program)}</td>
        <td>${formatPct(r.weight)}</td>
        <td>${r.max}</td>
        <td>${r.active?'<span class="badge bg-success">Active</span>':'<span class="badge bg-secondary">Inactive</span>'}</td>
        <td>
          <button class="btn btn-sm btn-outline-primary me-1" data-action="edit" data-id="${r.id}"><i class="bi bi-pencil"></i></button>
          <button class="btn btn-sm btn-outline-danger" data-action="delete" data-id="${r.id}"><i class="bi bi-trash"></i></button>
        </td>
      `;
      tbody.appendChild(tr);
    });
    const sa = document.getElementById('assessSelectAll'); if(sa) sa.checked=false;
  }

  function escapeHtml(s){ return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

  function exportCsv(list){
    const cols=['id','name','program','weight','max','active'];
    const rows = [cols.join(',')].concat(list.map(r => cols.map(c=> '"'+String(r[c]||'')+'"').join(',')));
    const blob = new Blob([rows.join('\n')], {type:'text/csv'}); const url=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download='rubrics.csv'; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
  }

  document.addEventListener('DOMContentLoaded', ()=>{
    let data = load();
    const search = document.getElementById('assessSearch');
    const programFilter = document.getElementById('assessProgramFilter');
    const exportBtn = document.getElementById('assessExport');
    const importFile = document.getElementById('assessImportFile');
    const selectAll = document.getElementById('assessSelectAll');
    const bulkDelete = document.getElementById('assessBulkDelete');
    const validateBtn = document.getElementById('assessValidateWeights');

    const modalEl = document.getElementById('rubricModal'); const modal = modalEl?new bootstrap.Modal(modalEl):null;
    const form = document.getElementById('rubricForm');

    function refresh(){ render(data, search.value||'', programFilter.value||''); }
    refresh();

    // add button clears form
    document.getElementById('addRubricBtn').addEventListener('click', ()=>{ document.getElementById('rubricForm').reset(); document.getElementById('rubricId').value=''; document.getElementById('rubricModalTitle').textContent='Add Assessment Rubric'; });

    // table actions
    document.querySelector('#assessTable tbody').addEventListener('click', (e)=>{
      const btn = e.target.closest('button'); if(!btn) return; const action=btn.getAttribute('data-action'); const id=btn.getAttribute('data-id'); const idx = data.findIndex(x=>x.id===id); if(idx<0) return;
      if(action==='edit'){
        const r = data[idx]; document.getElementById('rubricId').value=r.id; document.getElementById('rubricName').value=r.name; document.getElementById('rubricProgram').value=r.program; document.getElementById('rubricWeight').value=r.weight; document.getElementById('rubricMax').value=r.max; document.getElementById('rubricActive').checked=!!r.active; document.getElementById('rubricModalTitle').textContent='Edit Assessment Rubric'; modal.show();
      } else if(action==='delete'){
        if(!confirm('Delete rubric?')) return; data.splice(idx,1); save(data); refresh();
      }
    });

    // form submit
    form.addEventListener('submit', (e)=>{
      e.preventDefault();
      const id = document.getElementById('rubricId').value || uid();
      const rec = { id, name: document.getElementById('rubricName').value.trim(), program: document.getElementById('rubricProgram').value, weight: Number(document.getElementById('rubricWeight').value)||0, max: Number(document.getElementById('rubricMax').value)||100, active: !!document.getElementById('rubricActive').checked };
      if(!rec.name){ alert('Enter rubric name'); return; }
      const idx = data.findIndex(x=>x.id===id);
      if(idx>=0) data[idx]=rec; else data.unshift(rec);
      save(data); modal.hide(); refresh();
    });

    // search/filter/export/import
    search.addEventListener('input', refresh); programFilter.addEventListener('change', refresh);
    exportBtn.addEventListener('click', ()=> exportCsv(data));

    if(importFile){ importFile.addEventListener('change', (e)=>{
      const f = e.target.files[0]; if(!f) return; const reader = new FileReader(); reader.onload=()=>{ try{ const text=reader.result; const lines=text.split(/\r?\n/).filter(Boolean); const header=lines.shift().split(',').map(h=>h.trim().replace(/"/g,'')); const imported=lines.map(line=>{ const cols=line.split(',').map(c=>c.trim().replace(/^"|"$/g,'')); const obj={}; header.forEach((h,i)=>obj[h]=cols[i]||''); return obj; }); imported.forEach(r=>{ const id = r.id && r.id!==''? r.id: uid(); const rec = { id, name: r.name||r.Name||'', program: r.program||'Computer Science', weight: Number(r.weight)||0, max: Number(r.max)||100, active: String(r.active).toLowerCase()==='true' }; const idx=data.findIndex(x=>x.id===id); if(idx>=0) data[idx]=rec; else data.unshift(rec); }); save(data); refresh(); alert(`Imported ${imported.length} rubrics`); }catch(err){console.error(err);alert('Import failed');} }; reader.readAsText(f); e.target.value=''; }); }

    if(selectAll){ selectAll.addEventListener('change',(e)=>{ const c=e.target.checked; document.querySelectorAll('#assessTable tbody .row-select').forEach(cb=>cb.checked=c); }); }

    if(bulkDelete){ bulkDelete.addEventListener('click', ()=>{ const ids=Array.from(document.querySelectorAll('#assessTable tbody .row-select:checked')).map(cb=>cb.getAttribute('data-id')); if(!ids.length){ alert('No rubrics selected'); return; } if(!confirm(`Delete ${ids.length} rubrics?`)) return; data=data.filter(d=>!ids.includes(d.id)); save(data); refresh(); }); }

    if(validateBtn){ validateBtn.addEventListener('click', ()=>{
      // compute weights per program
      const groups = {};
      data.forEach(r => { groups[r.program]=(groups[r.program]||0)+Number(r.weight||0); });
      const messages = Object.keys(groups).map(p=>`${p}: ${groups[p].toFixed(1)}%`);
      const invalid = Object.keys(groups).filter(p=>Math.abs(groups[p]-100) > 0.1);
      alert('Weights by program:\n' + messages.join('\n') + (invalid.length? '\n\nWarning: some programs do not sum to 100%':'\n\nAll programs valid.'));
    }); }

  });

})();
