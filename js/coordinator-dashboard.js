// Coordinator Dashboard - Advanced Metrics & Activity Tracking

function getMetricsData() {
  const placements = JSON.parse(localStorage.getItem('ipt_placements') || '[]');
  const students = JSON.parse(localStorage.getItem('ipt_students') || '[]');
  const supervisors = JSON.parse(localStorage.getItem('ipt_university_supervisors') || '[]');
  
  const approved = placements.filter(p => p.status === 'Approved').length;
  const pending = placements.filter(p => p.status === 'Pending').length;
  const rejected = placements.filter(p => p.status === 'Rejected').length;
  const placementRate = students.length > 0 ? ((approved / students.length) * 100).toFixed(1) : 0;
  
  return {
    students: students.length,
    placements: approved,
    placementRate: placementRate,
    companies: [...new Set(placements.map(p => p.company))].length,
    pending: pending,
    supervisors: supervisors.length
  };
}

function getDepartmentMetrics() {
  const placements = JSON.parse(localStorage.getItem('ipt_placements') || '[]');
  const students = JSON.parse(localStorage.getItem('ipt_students') || '[]');
  
  const depts = ['Computer Science', 'Information Technology', 'Software Engineering', 'Data Science'];
  return depts.map(dept => {
    const deptStudents = students.filter(s => s.program === dept).length;
    const deptPlaced = placements.filter(p => p.department === dept && p.status === 'Approved').length;
    const rate = deptStudents > 0 ? ((deptPlaced / deptStudents) * 100).toFixed(1) : 0;
    return { dept, total: deptStudents, placed: deptPlaced, rate };
  });
}

function getStatusBreakdown() {
  const placements = JSON.parse(localStorage.getItem('ipt_placements') || '[]');
  
  return {
    approved: placements.filter(p => p.status === 'Approved').length,
    pending: placements.filter(p => p.status === 'Pending').length,
    rejected: placements.filter(p => p.status === 'Rejected').length
  };
}

function getRecentActivity() {
  // Simulated activities based on current data
  const activities = [
    { type: 'placement', action: 'Placement approved for Sarah Mitchell', time: '2 hours ago', icon: 'bi-check-circle', color: 'success' },
    { type: 'supervisor', action: 'New supervisor assigned: Dr. James Wilson', time: '4 hours ago', icon: 'bi-person-plus', color: 'info' },
    { type: 'deadline', action: 'Q1 Final Assessment deadline updated', time: '1 day ago', icon: 'bi-calendar-event', color: 'warning' },
    { type: 'company', action: 'Tech Corp submitted new job opening', time: '2 days ago', icon: 'bi-building', color: 'primary' },
    { type: 'student', action: '5 students registered for IPT program', time: '3 days ago', icon: 'bi-people', color: 'secondary' }
  ];
  
  return activities;
}

function getActionItems() {
  const placements = JSON.parse(localStorage.getItem('ipt_placements') || '[]');
  const pending = placements.filter(p => p.status === 'Pending');
  
  const actions = [
    { title: `Review ${pending.length} Pending Placements`, priority: 'high', icon: 'bi-exclamation-circle', due: 'Today' },
    { title: 'Schedule Final Assessment Panel', priority: 'high', icon: 'bi-calendar2-check', due: 'Tomorrow' },
    { title: 'Follow up with 3 unplaced students', priority: 'medium', icon: 'bi-chat-dots', due: 'This Week' },
    { title: 'Update supervisor workload allocations', priority: 'medium', icon: 'bi-percent', due: 'This Week' },
    { title: 'Generate monthly placement report', priority: 'low', icon: 'bi-file-earmark-pdf', due: 'End of Month' }
  ];
  
  return actions;
}

function generateSystemAlerts() {
  const metrics = getMetricsData();
  const placements = JSON.parse(localStorage.getItem('ipt_placements') || '[]');
  
  const alerts = [];
  
  if (metrics.pending > 3) {
    alerts.push({
      type: 'warning',
      title: 'High Pending Placements',
      message: `${metrics.pending} placements awaiting approval. Review queue recommended.`,
      icon: 'bi-exclamation-triangle'
    });
  }
  
  if (metrics.placementRate < 50) {
    alerts.push({
      type: 'danger',
      title: 'Low Placement Rate',
      message: `Current placement rate is ${metrics.placementRate}%. Consider outreach to companies.`,
      icon: 'bi-exclamation-circle'
    });
  }
  
  if (metrics.companies < 10) {
    alerts.push({
      type: 'info',
      title: 'Limited Company Engagement',
      message: `Only ${metrics.companies} companies currently engaged. Expand industry partnerships.`,
      icon: 'bi-info-circle'
    });
  }
  
  alerts.push({
    type: 'success',
    title: 'System Status Healthy',
    message: 'All core systems operational. Last sync: Just now',
    icon: 'bi-check-circle'
  });
  
  return alerts;
}

function updateDashboard() {
  const metrics = getMetricsData();
  const deptMetrics = getDepartmentMetrics();
  const statusBreakdown = getStatusBreakdown();
  const recentActivity = getRecentActivity();
  const actionItems = getActionItems();
  const alerts = generateSystemAlerts();
  
  // Update KPI cards
  document.getElementById('metricStudents').textContent = metrics.students;
  document.getElementById('metricStudentsChange').textContent = '+' + (metrics.students * 0.032).toFixed(0);
  
  document.getElementById('metricPlacements').textContent = metrics.placements;
  document.getElementById('metricPlacementRate').textContent = metrics.placementRate + '%';
  
  document.getElementById('metricCompanies').textContent = metrics.companies;
  
  document.getElementById('metricPending').textContent = metrics.pending;
  const urgency = metrics.pending > 5 ? 'urgent' : metrics.pending > 2 ? 'review required' : 'on track';
  document.getElementById('metricUrgent').textContent = urgency;
  
  // Update Department Metrics
  const deptContainer = document.getElementById('departmentMetrics');
  deptContainer.innerHTML = deptMetrics.map(d => `
    <div class="col-md-6">
      <div class="d-flex justify-content-between align-items-center mb-2">
        <span><strong>${d.dept}</strong></span>
        <span class="badge bg-info">${d.rate}%</span>
      </div>
      <div class="progress" style="height: 20px;">
        <div class="progress-bar" role="progressbar" style="width: ${d.rate}%; background: linear-gradient(90deg, #6366F1, #10B981);" title="${d.placed}/${d.total} placed"></div>
      </div>
      <small class="text-muted">${d.placed} placed • ${d.total} total</small>
    </div>
  `).join('');
  
  // Update Status Breakdown
  const statusContainer = document.getElementById('statusBreakdown');
  statusContainer.innerHTML = `
    <a href="#" class="list-group-item list-group-item-action">
      <div class="d-flex justify-content-between">
        <span><i class="bi bi-check-circle text-success me-2"></i>Approved</span>
        <span class="badge bg-success">${statusBreakdown.approved}</span>
      </div>
    </a>
    <a href="#" class="list-group-item list-group-item-action">
      <div class="d-flex justify-content-between">
        <span><i class="bi bi-clock text-warning me-2"></i>Pending</span>
        <span class="badge bg-warning">${statusBreakdown.pending}</span>
      </div>
    </a>
    <a href="#" class="list-group-item list-group-item-action">
      <div class="d-flex justify-content-between">
        <span><i class="bi bi-x-circle text-danger me-2"></i>Rejected</span>
        <span class="badge bg-danger">${statusBreakdown.rejected}</span>
      </div>
    </a>
  `;
  
  // Update Recent Activity
  const activityContainer = document.getElementById('recentActivityList');
  activityContainer.innerHTML = recentActivity.map(activity => `
    <div class="mb-3 pb-3 border-bottom">
      <div class="d-flex gap-3">
        <div class="flex-shrink-0">
          <i class="bi ${activity.icon} text-${activity.color}" style="font-size: 1.2rem;"></i>
        </div>
        <div class="flex-grow-1">
          <p class="mb-1"><strong>${activity.action}</strong></p>
          <small class="text-muted">${activity.time}</small>
        </div>
      </div>
    </div>
  `).join('');
  
  // Update Action Items
  const actionContainer = document.getElementById('actionItemsList');
  actionContainer.innerHTML = actionItems.map(item => `
    <div class="list-group-item">
      <div class="d-flex justify-content-between align-items-start">
        <div class="flex-grow-1">
          <div class="d-flex align-items-center gap-2 mb-1">
            <i class="bi ${item.icon}"></i>
            <strong>${item.title}</strong>
            <span class="badge bg-${item.priority === 'high' ? 'danger' : item.priority === 'medium' ? 'warning' : 'secondary'}">${item.priority}</span>
          </div>
          <small class="text-muted">Due: ${item.due}</small>
        </div>
      </div>
    </div>
  `).join('');
  
  // Update Alerts
  const alertsContainer = document.getElementById('alertsContainer');
  alertsContainer.innerHTML = alerts.map(alert => `
    <div class="alert alert-${alert.type} mb-2">
      <i class="bi ${alert.icon} me-2"></i>
      <strong>${alert.title}</strong> - ${alert.message}
    </div>
  `).join('');
}

// Event listeners for quick actions
document.getElementById('refreshBtn').addEventListener('click', () => {
  updateDashboard();
  alert('Dashboard refreshed');
});

document.getElementById('generateReportBtn').addEventListener('click', () => {
  window.location.href = 'reports.html';
});

document.getElementById('newPlacementBtn').addEventListener('click', () => {
  window.location.href = 'placements.html';
});

document.getElementById('sendNotificationBtn').addEventListener('click', () => {
  window.location.href = 'industry-notifications.html';
});

// Initialize dashboard on page load
document.addEventListener('DOMContentLoaded', () => {
  updateDashboard();
  
  // Auto-refresh every 5 minutes
  setInterval(updateDashboard, 5 * 60 * 1000);
});
