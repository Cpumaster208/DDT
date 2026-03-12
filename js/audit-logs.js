document.addEventListener('DOMContentLoaded', () => {
  const STORAGE_KEY = 'al.logs.v1';
  const alTableBody = document.querySelector('#alTable tbody');
  const alSearch = document.getElementById('alSearch');
  const alUserFilter = document.getElementById('alUserFilter');
  const alActionFilter = document.getElementById('alActionFilter');
  const alExport = document.getElementById('alExport');
  const alClear = document.getElementById('alClear');
  const alDetailModalEl = document.getElementById('alDetailModal');
  const alDetailModal = new bootstrap.Modal(alDetailModalEl);
  const alDetailBody = document.getElementById('alDetailBody');

  function read() { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); }
  function write(v) { localStorage.setItem(STORAGE_KEY, JSON.stringify(v)); }

  // Seed demo logs if empty
  if (!localStorage.getItem(STORAGE_KEY)) {
    const now = new Date();
    const seed = [
      { ts: new Date(now.getTime()-3600*1000).toISOString(), user: 'admin', action: 'Login', details: 'Admin portal login', ip: '192.168.1.10', agent: 'Chrome' },
      { ts: new Date(now.getTime()-1800*1000).toISOString(), user: 'jdoe', action: 'Create', details: 'Created student S1001', ip: '192.168.1.25', agent: 'Edge' },
      { ts: new Date(now.getTime()-600*1000).toISOString(), user: 'admin', action: 'Delete', details: 'Removed test record', ip: '192.168.1.10', agent: 'Chrome' }
    ];
    write(seed);
  }

  function distinctUsers() { return Array.from(new Set(read().map(l => l.user))).sort(); }
  function renderFilters() {
    const users = distinctUsers();
    alUserFilter.innerHTML = '<option value="">All Users</option>' + users.map(u => `<option>${u}</option>`).join('');
  }

  function renderTable() {
    const logs = read().slice().sort((a,b)=> new Date(b.ts)-new Date(a.ts));
    const q = (alSearch.value||'').toLowerCase();
    const user = alUserFilter.value;
    const action = alActionFilter.value;
    alTableBody.innerHTML = '';

    logs.forEach(l => {
      if (user && l.user !== user) return;
      if (action && l.action !== action) return;
      if (q) {
        const hay = `${l.ts} ${l.user} ${l.action} ${l.details} ${l.ip} ${l.agent}`.toLowerCase();
        if (!hay.includes(q)) return;
      }

      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${new Date(l.ts).toLocaleString()}</td>
        <td>${l.user}</td>
        <td>${l.action}</td>
        <td><a href="#" class="al-detail-link" data-ts="${l.ts}">${escapeHtml(l.details).slice(0,60)}${l.details.length>60?'...':''}</a></td>
        <td>${l.ip || ''}</td>
        <td>${l.agent || ''}</td>
      `;
      alTableBody.appendChild(tr);
    });
  }

  function escapeHtml(s){ return (s||'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'); }

  // Export CSV
  alExport.addEventListener('click', () => {
    const rows = ['Timestamp,User,Action,Details,IP,Agent'];
    read().forEach(l => rows.push([`"${l.ts}"`, `"${l.user}"`, `"${l.action}"`, `"${(l.details||'').replace(/"/g,'""')}"`, `"${l.ip||''}"`, `"${l.agent||''}"`].join(',')));
    const blob = new Blob([rows.join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'audit-logs.csv'; a.click(); URL.revokeObjectURL(url);
  });

  // Clear logs (destructive)
  alClear.addEventListener('click', () => {
    if (!confirm('Clear all audit logs? This cannot be undone.')) return;
    write([]);
    renderFilters();
    renderTable();
  });

  // Detail view
  document.addEventListener('click', (e)=>{
    const a = e.target.closest('.al-detail-link');
    if (!a) return;
    e.preventDefault();
    const ts = a.dataset.ts;
    const entry = read().find(l=>l.ts===ts);
    if (!entry) return;
    alDetailBody.innerHTML = `
      <dl class="row">
        <dt class="col-sm-3">Timestamp</dt><dd class="col-sm-9">${new Date(entry.ts).toLocaleString()}</dd>
        <dt class="col-sm-3">User</dt><dd class="col-sm-9">${escapeHtml(entry.user)}</dd>
        <dt class="col-sm-3">Action</dt><dd class="col-sm-9">${escapeHtml(entry.action)}</dd>
        <dt class="col-sm-3">Details</dt><dd class="col-sm-9"><pre class="mb-0">${escapeHtml(entry.details)}</pre></dd>
        <dt class="col-sm-3">IP</dt><dd class="col-sm-9">${escapeHtml(entry.ip)}</dd>
        <dt class="col-sm-3">Agent</dt><dd class="col-sm-9">${escapeHtml(entry.agent)}</dd>
      </dl>
    `;
    alDetailModal.show();
  });

  // Search + filters
  alSearch.addEventListener('input', renderTable);
  alUserFilter.addEventListener('change', renderTable);
  alActionFilter.addEventListener('change', renderTable);

  // Init
  renderFilters();
  renderTable();
});
