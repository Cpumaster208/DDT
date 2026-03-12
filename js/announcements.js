// Announcements management (localStorage-backed demo)
(function(){
  const KEY = 'ipt_announcements_v1';

  function uid(){ return 'ann_' + Math.random().toString(36).slice(2,9); }

  function sample(){
    return [
      { id: uid(), title: 'Welcome back to campus', body: 'Semester begins next Monday. Please check your schedules.', target: 'All', priority: 'Info', scheduledAt: '', status: 'Published', createdAt: new Date().toISOString() },
      { id: uid(), title: 'IPT Deadline Reminder', body: 'Final project submission deadline approaching.', target: 'Students', priority: 'Urgent', scheduledAt: '', status: 'Draft', createdAt: new Date().toISOString() }
    ];
  }

  function load(){ try{ const r=localStorage.getItem(KEY); return r?JSON.parse(r):sample(); }catch{return sample();} }
  function save(data){ localStorage.setItem(KEY, JSON.stringify(data)); }

  function render(list, filterText='', targetFilter='', statusFilter=''){
    const tbody = document.querySelector('#annTable tbody'); tbody.innerHTML = '';
    const t = filterText.trim().toLowerCase();
    list.filter(a => {
      if (targetFilter && a.target !== targetFilter) return false;
      if (statusFilter && a.status !== statusFilter) return false;
      if (!t) return true;
      return a.title.toLowerCase().includes(t) || a.body.toLowerCase().includes(t) || a.target.toLowerCase().includes(t);
    }).forEach(a => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><input type="checkbox" class="row-select" data-id="${a.id}"></td>
        <td><strong>${escapeHtml(a.title)}</strong><br><small class="text-muted">${a.body.slice(0,120)}${a.body.length>120?'...':''}</small></td>
        <td>${a.target}</td>
        <td>${a.scheduledAt?new Date(a.scheduledAt).toLocaleString():'—'}</td>
        <td>${statusBadge(a.status,a.priority)}</td>
        <td>
          <button class="btn btn-sm btn-outline-primary me-1" data-action="edit" data-id="${a.id}"><i class="bi bi-pencil"></i></button>
          <button class="btn btn-sm btn-outline-success me-1" data-action="publish" data-id="${a.id}"><i class="bi bi-send"></i></button>
          <button class="btn btn-sm btn-outline-danger" data-action="delete" data-id="${a.id}"><i class="bi bi-trash"></i></button>
        </td>
      `;
      tbody.appendChild(tr);
    });
    const all = document.getElementById('annSelectAll'); if(all) all.checked = false;
  }

  function statusBadge(status, priority){
    const map = { 'Published':'bg-success', 'Draft':'bg-secondary', 'Scheduled':'bg-warning' };
    const p = priority === 'Urgent' ? 'text-danger' : 'text-muted';
    return `<span class="badge ${map[status]||'bg-secondary'}">${status}</span>`;
  }

  function escapeHtml(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

  function exportCsv(list){
    const cols = ['id','title','body','target','priority','scheduledAt','status','createdAt'];
    const rows = [cols.join(',')].concat(list.map(r => cols.map(c => '"'+((r[c]||'')+'').replace(/"/g,'""')+'"').join(',')));
    const blob = new Blob([rows.join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href=url; a.download='announcements.csv'; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
  }

  document.addEventListener('DOMContentLoaded', ()=>{
    let data = load();
    const search = document.getElementById('annSearch');
    const targetFilter = document.getElementById('annTargetFilter');
    const statusFilter = document.getElementById('annStatusFilter');
    const exportBtn = document.getElementById('annExport');
    const importFile = document.getElementById('annImportFile');
    const selectAll = document.getElementById('annSelectAll');
    const bulkDelete = document.getElementById('annBulkDelete');
    const bulkPublish = document.getElementById('annBulkPublish');

    const modalEl = document.getElementById('announcementModal'); const modal = modalEl?new bootstrap.Modal(modalEl):null;
    const form = document.getElementById('announcementForm');

    function refresh(){ render(data, search.value||'', targetFilter.value||'', statusFilter.value||''); }
    refresh();

    // create new
    document.getElementById('createAnnouncementBtn').addEventListener('click', ()=>{
      document.getElementById('announcementModalTitle').textContent='New Announcement';
      form.reset(); document.getElementById('annId').value=''; document.getElementById('scheduleRow').style.display='none';
    });

    // publish mode toggle
    document.getElementById('annPublishMode').addEventListener('change', (e)=>{
      document.getElementById('scheduleRow').style.display = e.target.value === 'schedule' ? 'block' : 'none';
    });

    // table actions
    document.querySelector('#annTable tbody').addEventListener('click', (e)=>{
      const btn = e.target.closest('button'); if(!btn) return; const action = btn.getAttribute('data-action'); const id = btn.getAttribute('data-id'); const idx = data.findIndex(x=>x.id===id); if(idx<0) return;
      if(action==='edit'){
        const a = data[idx]; document.getElementById('annId').value=a.id; document.getElementById('annTitle').value=a.title; document.getElementById('annBody').value=a.body; document.getElementById('annTarget').value=a.target||'All'; document.getElementById('annPriority').value=a.priority||'Info';
        if(a.scheduledAt){ document.getElementById('annPublishMode').value='schedule'; document.getElementById('scheduleRow').style.display='block'; document.getElementById('annPublishAt').value = a.scheduledAt.replace(':00.000Z',''); }
        else{ document.getElementById('annPublishMode').value='now'; document.getElementById('scheduleRow').style.display='none'; }
        document.getElementById('announcementModalTitle').textContent='Edit Announcement'; modal.show();
      } else if(action==='publish'){
        data[idx].status = 'Published'; save(data); refresh(); alert('Announcement published (demo)');
      } else if(action==='delete'){
        if(!confirm('Delete announcement?')) return; data.splice(idx,1); save(data); refresh();
      }
    });

    // form submit
    form.addEventListener('submit', (e)=>{
      e.preventDefault();
      const id = document.getElementById('annId').value || uid();
      const title = document.getElementById('annTitle').value.trim();
      const body = document.getElementById('annBody').value.trim();
      const target = document.getElementById('annTarget').value;
      const priority = document.getElementById('annPriority').value;
      const mode = document.getElementById('annPublishMode').value;
      const scheduledAt = mode==='schedule' ? document.getElementById('annPublishAt').value : '';
      const existing = data.findIndex(x=>x.id===id);
      const rec = { id, title, body, target, priority, scheduledAt, status: mode==='now'? 'Published' : (scheduledAt? 'Scheduled':'Draft'), createdAt: new Date().toISOString() };
      if(existing>=0) data[existing]=rec; else data.unshift(rec);
      save(data); modal.hide(); refresh();
    });

    // search/filter/export/import
    search.addEventListener('input', refresh); targetFilter.addEventListener('change', refresh); statusFilter.addEventListener('change', refresh);
    exportBtn.addEventListener('click', ()=> exportCsv());

    function exportCsv(){ exportCsvData(); }
    function exportCsvData(){ exportCsv(data); }

    if(importFile){ importFile.addEventListener('change', (e)=>{
      const f = e.target.files[0]; if(!f) return; const reader = new FileReader(); reader.onload = ()=>{
        const text = reader.result; const lines = text.split(/\r?\n/).filter(Boolean); const header = lines.shift().split(',').map(h=>h.trim().replace(/"/g,'')); const imported = lines.map(line=>{ const cols=line.split(',').map(c=>c.trim().replace(/^"|"$/g,'')); const obj={}; header.forEach((h,i)=>obj[h]=cols[i]||''); return obj; });
        imported.forEach(r=>{ const id = r.id&&r.id!==''?r.id:uid(); const rec = { id, title: r.title||r.Title||'', body:r.body||'', target:r.target||'All', priority:r.priority||'Info', scheduledAt:r.scheduledAt||'', status:r.status||'Draft', createdAt: r.createdAt||new Date().toISOString() }; const idx = data.findIndex(x=>x.id===rec.id); if(idx>=0) data[idx]=rec; else data.unshift(rec); }); save(data); refresh(); alert(`Imported ${imported.length} rows`);
      }; reader.readAsText(f); e.target.value=''; }); }

    if(selectAll){ selectAll.addEventListener('change', (e)=>{ document.querySelectorAll('#annTable tbody .row-select').forEach(cb=>cb.checked=e.target.checked); }); }
    if(bulkDelete){ bulkDelete.addEventListener('click', ()=>{ const ids=Array.from(document.querySelectorAll('#annTable tbody .row-select:checked')).map(cb=>cb.getAttribute('data-id')); if(!ids.length){ alert('No items selected'); return; } if(!confirm(`Delete ${ids.length} announcements?`)) return; data = data.filter(d=>!ids.includes(d.id)); save(data); refresh(); }); }
    if(bulkPublish){ bulkPublish.addEventListener('click', ()=>{ const ids=Array.from(document.querySelectorAll('#annTable tbody .row-select:checked')).map(cb=>cb.getAttribute('data-id')); if(!ids.length){ alert('No items selected'); return; } if(!confirm(`Publish ${ids.length} announcements?`)) return; data = data.map(d=> ids.includes(d.id)? {...d, status:'Published'}:d); save(data); refresh(); }); }

  });

})();
