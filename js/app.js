document.addEventListener('DOMContentLoaded', function () {
  // Sample dynamic counts (would come from API in real app)
  const state = {
    students: 1234,
    placements: 42,
    companies: 128,
    notifications: 7
  };

  // Update counts in the UI
  document.getElementById('studentsCount').textContent = state.students.toLocaleString();
  document.getElementById('placementsCount').textContent = state.placements;
  document.getElementById('companiesCount').textContent = state.companies;
  document.getElementById('notificationsCount').textContent = state.notifications;

  // Card click handlers to show modal details
  document.querySelectorAll('.dashboard-card').forEach(card => {
    card.addEventListener('click', () => {
      const key = card.getAttribute('data-key');
      const modalBody = document.getElementById('detailModalBody');
      const modalLabel = document.getElementById('detailModalLabel');
      modalLabel.textContent = card.querySelector('.card-subtitle').textContent;

      // Simple mocked content per card
      if (key === 'students') {
        modalBody.innerHTML = `<p>Total students: <strong>${state.students.toLocaleString()}</strong></p><p>Active this semester: <strong>1,110</strong></p>`;
      } else if (key === 'placements') {
        modalBody.innerHTML = `<p>Pending placements: <strong>${state.placements}</strong></p><p>Requires approval: <strong>12</strong></p>`;
      } else if (key === 'companies') {
        modalBody.innerHTML = `<p>Registered companies: <strong>${state.companies}</strong></p><p>New this month: <strong>6</strong></p>`;
      } else if (key === 'notifications') {
        modalBody.innerHTML = `<p>Unread notifications: <strong>${state.notifications}</strong></p><p>Last notification: <em>Reminder to review placement</em></p>`;
      } else {
        modalBody.textContent = 'No details available.';
      }

      const modal = new bootstrap.Modal(document.getElementById('detailModal'));
      modal.show();
    });
  });

  // Initialize recommendation chart - only render when section is visible
  let recChart = null;
  function initRecChart() {
    const ctx = document.getElementById('recChart');
    if (ctx && !recChart) {
      recChart = new Chart(ctx, {
        type: 'line',
        data: {
          labels: ['Week 1','Week 2','Week 3','Week 4','Week 5','Week 6'],
          datasets: [{
            label: 'Recommendations Generated',
            data: [2,3,4,6,5,7],
            borderColor: '#0d6efd',
            backgroundColor: 'rgba(13,110,253,0.1)',
            tension: 0.3,
            fill: true
          }]
        },
        options: {
          responsive: true,
          plugins: { legend: { display: false } },
          scales: { y: { beginAtZero: true } }
        }
      });
    }
  }

  // Theme toggle
  const themeToggle = document.getElementById('themeToggle');
  themeToggle.addEventListener('change', (e) => {
    document.documentElement.classList.toggle('dark-theme', e.target.checked);
  });

  // SPA routing: show/hide sections based on hash and nav clicks
  const sections = document.querySelectorAll('.app-section');
  
  function showSection(id){
    sections.forEach(s => s.classList.add('d-none'));
    const target = document.getElementById(id);
    if (target) {
      target.classList.remove('d-none');
      target.scrollIntoView({behavior:'smooth', block:'start'});
      
      // Initialize chart if we're showing final-recommendation
      if (id === 'final-recommendation') {
        setTimeout(initRecChart, 100);
      }
    }
    document.querySelectorAll('#sidebar .nav-link').forEach(a=>{
      const href = a.getAttribute('href') || '';
      a.classList.toggle('active', href === ('#'+id));
    });
    const header = target ? (target.querySelector('h3') ? target.querySelector('h3').textContent : '') : '';
    if (header) document.title = 'IPT Admin — ' + header;
  }

  // Dashboard special case
  const dashboardLink = document.querySelector('a[href="#"][aria-current="page"]');
  if (dashboardLink) {
    dashboardLink.addEventListener('click', (e) => {
      e.preventDefault();
      showDashboard();
    });
  }

  function showDashboard() {
    sections.forEach(s => s.classList.add('d-none'));
    document.querySelectorAll('#sidebar .nav-link').forEach(a => a.classList.remove('active'));
    dashboardLink.classList.add('active');
    document.title = 'IPT Admin Dashboard';
  }

  document.querySelectorAll('#sidebar .nav-link').forEach(a=>{
    a.addEventListener('click', (e)=>{
      const href = a.getAttribute('href') || '';
      if (href.startsWith('#')) {
        e.preventDefault();
        const id = href.slice(1) || 'final-recommendation';
        history.pushState({page:id}, '', '#'+id);
        showSection(id);
      }
    });
  });

  window.addEventListener('popstate', () => {
    const id = location.hash.replace('#','') || 'final-recommendation';
    showSection(id);
  });

  // Initialize view
  const initial = location.hash.replace('#','');
  if (initial) {
    showSection(initial);
  } else {
    showDashboard();
  }

  // Add event handlers for action buttons
  document.querySelectorAll('button[title="Edit"], button[title="Delete"]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const action = btn.getAttribute('title');
      if (action === 'Delete') {
        if (confirm('Are you sure you want to delete this item?')) {
          btn.closest('tr').style.opacity = '0.5';
          setTimeout(() => btn.closest('tr').remove(), 300);
        }
      }
    });
  });

  // Approval button handlers
  document.querySelectorAll('button[title="Approve"], button[title="Reject"]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const action = btn.getAttribute('title').toLowerCase();
      const row = btn.closest('tr');
      if (row) {
        const student = row.cells[0].textContent;
        alert(`Placement for ${student} has been ${action}ed.`);
        btn.closest('td').innerHTML = `<span class="badge bg-${action === 'approve' ? 'success' : 'danger'}">${action.charAt(0).toUpperCase() + action.slice(1)}ed</span>`;
      }
    });
  });

  // Form submission handlers
  document.querySelectorAll('form').forEach(form => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      alert('Data saved successfully!');
      const modal = bootstrap.Modal.getInstance(form.closest('.modal'));
      if (modal) modal.hide();
    });
  });

  // Modal close handlers
  document.querySelectorAll('.btn-close').forEach(btn => {
    btn.addEventListener('click', () => {
      const form = btn.closest('form');
      if (form) form.reset();
    });
  });

  // end DOMContentLoaded
});
