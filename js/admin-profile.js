// Admin Profile interactions: localStorage-backed demo, avatar preview, password change, sessions
(function(){
  const KEY = 'ipt_admin_profile_v1';

  function defaultProfile(){
    return {
      id: 'admin_1',
      name: 'John Anderson Administrator',
      email: 'admin@ipt.edu',
      phone: '+1-555-0123',
      department: 'Academic Affairs & Administration',
      role: 'System Administrator',
      active: true,
      avatar: 'https://via.placeholder.com/120',
      lastLogin: new Date().toLocaleString(),
      createdAt: '2025-01-15'
    };
  }

  function load(){
    try{ const raw = localStorage.getItem(KEY); return raw?JSON.parse(raw):defaultProfile(); }catch{return defaultProfile();}
  }
  function save(profile){ localStorage.setItem(KEY, JSON.stringify(profile)); }

  function updateUI(profile){
    document.querySelector('.card img.rounded-circle').src = profile.avatar;
    document.querySelector('.card .card-title').textContent = profile.name;
    document.querySelector('.card .text-muted').textContent = profile.role;
    document.querySelectorAll('.table-sm td').forEach(td=>td.removeAttribute('data-key'));
    const rows = document.querySelectorAll('.table-sm tr');
    if(rows.length>=8){
      rows[0].cells[1].textContent = profile.name;
      rows[1].cells[1].textContent = profile.email;
      rows[2].cells[1].textContent = profile.phone;
      rows[3].cells[1].textContent = profile.department;
      rows[4].cells[1].innerHTML = `<span class="badge bg-primary">${profile.role}</span>`;
      rows[5].cells[1].innerHTML = profile.active?'<span class="badge bg-success">Active</span>':'<span class="badge bg-secondary">Inactive</span>';
      rows[6].cells[1].textContent = profile.lastLogin;
      rows[7].cells[1].textContent = profile.createdAt;
    }
  }

  document.addEventListener('DOMContentLoaded', ()=>{
    let profile = load();
    updateUI(profile);

    // Avatar preview
    const avatarInput = document.createElement('input'); avatarInput.type='file'; avatarInput.accept='image/*'; avatarInput.className='d-none'; document.body.appendChild(avatarInput);
    document.querySelector('.card img.rounded-circle').addEventListener('click', ()=> avatarInput.click());
    avatarInput.addEventListener('change', (e)=>{
      const f = e.target.files[0]; if(!f) return;
      const reader = new FileReader(); reader.onload = ()=>{ profile.avatar = reader.result; save(profile); updateUI(profile); }; reader.readAsDataURL(f);
      e.target.value='';
    });

    // Edit profile modal handling
    const editModalEl = document.getElementById('editProfileModal');
    const editModal = editModalEl?new bootstrap.Modal(editModalEl):null;
    if(editModal){
      editModalEl.addEventListener('show.bs.modal', ()=>{
        document.getElementById('inputName').value = profile.name;
        document.getElementById('inputEmail').value = profile.email;
        document.getElementById('inputPhone').value = profile.phone;
        document.getElementById('inputDept').value = profile.department;
      });
      document.getElementById('editProfileForm').addEventListener('submit', (e)=>{
        e.preventDefault();
        profile.name = document.getElementById('inputName').value.trim();
        profile.email = document.getElementById('inputEmail').value.trim();
        profile.phone = document.getElementById('inputPhone').value.trim();
        profile.department = document.getElementById('inputDept').value.trim();
        save(profile); updateUI(profile); editModal.hide();
      });
    }

    // Change password modal (client-side validation only)
    const pwModalEl = document.getElementById('changePasswordModal');
    const pwModal = pwModalEl?new bootstrap.Modal(pwModalEl):null;
    if(pwModal){
      document.getElementById('changePasswordForm').addEventListener('submit', (e)=>{
        e.preventDefault();
        const curr = document.getElementById('currentPassword').value;
        const npw = document.getElementById('newPassword').value;
        const npw2 = document.getElementById('confirmPassword').value;
        if(npw.length < 8){ alert('New password must be at least 8 characters'); return; }
        if(npw !== npw2){ alert('Passwords do not match'); return; }
        // in demo we don't store password; just show success
        alert('Password changed successfully (demo)'); pwModal.hide();
      });
    }

    // 2FA toggle
    const tfToggle = document.getElementById('twoFaToggle');
    if(tfToggle){ tfToggle.checked = true; tfToggle.addEventListener('change', ()=>{ alert('Two-factor settings saved (demo)'); }); }

    // Export profile
    const exportBtn = document.getElementById('exportProfile');
    if(exportBtn){ exportBtn.addEventListener('click', ()=>{
      const blob = new Blob([JSON.stringify(profile, null, 2)], {type:'application/json'});
      const url = URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download='admin-profile.json'; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
    }); }

    // Sessions demo
    const sessions = [
      {id:'s1', device:'Chrome on Windows', ip:'192.168.1.20', when:new Date().toLocaleString()},
      {id:'s2', device:'Firefox on Mac', ip:'192.168.1.21', when:new Date(Date.now()-86400000).toLocaleString()}
    ];
    const sessTbody = document.getElementById('sessionsBody');
    if(sessTbody){
      sessions.forEach(s=>{
        const tr = document.createElement('tr'); tr.innerHTML = `<td>${s.device}<br><small class="text-muted">${s.ip}</small></td><td>${s.when}</td><td><button class="btn btn-sm btn-outline-danger" data-id="${s.id}">Revoke</button></td>`; sessTbody.appendChild(tr);
      });
      sessTbody.addEventListener('click',(e)=>{ const b=e.target.closest('button'); if(!b) return; if(confirm('Revoke session?')){ b.closest('tr').remove(); alert('Session revoked (demo)'); } });
    }

    // Delete account (demo)
    const delBtn = document.getElementById('deleteAccount');
    if(delBtn){ delBtn.addEventListener('click', ()=>{ if(confirm('Delete your account? This cannot be undone (demo).')){ localStorage.removeItem(KEY); alert('Account deleted (demo)'); location.reload(); } }); }
  });
})();
