#!/usr/bin/env python3
"""
Script to generate all IPT page HTML files with proper navigation and styling
"""

import os

# Define all pages with their icons, titles, and descriptions
PAGES = {
    "index.html": {
        "title": "Dashboard",
        "icon": "speedometer2",
        "desc": "System overview and key metrics",
        "is_dashboard": True
    },
    "final-recommendation.html": {
        "title": "Final Recommendation",
        "icon": "star-fill",
        "desc": "System recommendations and action items"
    },
    "industry-notifications.html": {
        "title": "Industry Supervisor Notifications",
        "icon": "chat-dots",
        "desc": "Manage notifications to industry supervisors"
    },
    "manage-university-supervisors.html": {
        "title": "Manage University Supervisors",
        "icon": "mortarboard",
        "desc": "Add, edit or remove university supervisors"
    },
    "manage-industry-supervisors.html": {
        "title": "Manage Industry Supervisors",
        "icon": "briefcase",
        "desc": "Add, edit or remove industry supervisors"
    },
    "company-management.html": {
        "title": "Company Management",
        "icon": "building",
        "desc": "Register and manage host companies"
    },
    "placements.html": {
        "title": "Approve / Reject IPT Placements",
        "icon": "check-circle",
        "desc": "Review and approve placement requests"
    },
    "assign-supervisors.html": {
        "title": "Assign Supervisors",
        "icon": "link",
        "desc": "Assign university and industry supervisors to students"
    },
    "deadlines.html": {
        "title": "Set IPT Deadlines",
        "icon": "calendar-event",
        "desc": "Configure important deadlines and dates"
    },
    "academic-years.html": {
        "title": "Manage Academic Years / Semesters",
        "icon": "calendar3",
        "desc": "Manage academic calendar and semesters"
    },
    "assessment.html": {
        "title": "Assessment Configuration",
        "icon": "graph-up",
        "desc": "Configure assessment criteria and rubrics"
    },
    "reports.html": {
        "title": "Generate Reports",
        "icon": "file-earmark-pdf",
        "desc": "Create and export system reports"
    },
    "audit-logs.html": {
        "title": "System Audit Logs",
        "icon": "shield-check",
        "desc": "View system activity and audit trail"
    },
    "announcements.html": {
        "title": "Send Announcements",
        "icon": "megaphone",
        "desc": "Post announcements to users"
    }
}

# Navigation template
NAV_LINKS = """            <li class="nav-item"><a class="nav-link{active}" href="{href}"><i class="bi bi-{icon}"></i> {label}</a></li>"""

def generate_nav_links(current_page):
    """Generate navigation links with active status"""
    links = []
    nav_order = [
        ("index.html", "Dashboard", "speedometer2"),
        ("final-recommendation.html", "Final Recommendation", "star-fill"),
        ("industry-notifications.html", "Notifications", "chat-dots"),
        None,  # divider
        ("manage-students.html", "Manage Students", "people"),
        ("manage-university-supervisors.html", "University Supervisors", "mortarboard"),
        ("manage-industry-supervisors.html", "Industry Supervisors", "briefcase"),
        ("company-management.html", "Companies", "building"),
        None,  # divider
        ("placements.html", "Placements", "check-circle"),
        ("assign-supervisors.html", "Assign Supervisors", "link"),
        ("deadlines.html", "Deadlines", "calendar-event"),
        None,  # divider
        ("academic-years.html", "Academic Setup", "calendar3"),
        ("assessment.html", "Assessment", "graph-up"),
        ("reports.html", "Reports", "file-earmark-pdf"),
        ("audit-logs.html", "Audit Logs", "shield-check"),
        ("announcements.html", "Announcements", "megaphone"),
    ]
    
    for item in nav_order:
        if item is None:
            links.append('            <li class="nav-divider"></li>')
        else:
            href, label, icon = item
            active = " active" if href == current_page else ""
            links.append(f'            <li class="nav-item"><a class="nav-link{active}" href="{href}"><i class="bi bi-{icon}"></i> {label}</a></li>')
    
    # Add profile and logout
    active_profile = " active" if current_page == "admin-profile.html" else ""
    links.append(f'            <li class="nav-item mt-3"><a class="nav-link{active_profile}" href="admin-profile.html"><i class="bi bi-person-circle"></i> Admin Profile</a></li>')
    links.append('            <li class="nav-item"><a class="nav-link text-danger" href="#"><i class="bi bi-box-arrow-right"></i> Sign out</a></li>')
    
    return "\n".join(links)

def generate_html(page_name, title, icon, desc, is_dashboard=False):
    """Generate HTML for a page"""
    
    page_title_with_icon = f"<i class='bi bi-{icon}'></i> {title}" if not is_dashboard else f"<i class='bi bi-{icon}'></i> Dashboard"
    
    # Simple content for each page
    content = ""
    if is_dashboard:
        content = """        <div class="row g-3 mb-4">
          <div class="col-12 col-sm-6 col-md-3">
            <div class="card dashboard-card">
              <div class="card-body d-flex align-items-center">
                <div class="me-3 icon-wrap bg-primary text-white rounded" style="background: linear-gradient(135deg, #6366F1 0%, #4F46E5 100%);">
                  <i class="bi bi-people-fill"></i>
                </div>
                <div><h6 class="card-subtitle mb-1" style="color: #9CA3AF;">Total Students</h6>
                  <h3 class="mb-0">1,234</h3>
                  <small class="text-success">+3.2%</small></div>
              </div>
            </div>
          </div>
          <div class="col-12 col-sm-6 col-md-3">
            <div class="card dashboard-card">
              <div class="card-body d-flex align-items-center">
                <div class="me-3 icon-wrap text-white rounded" style="background: linear-gradient(135deg, #10B981 0%, #059669 100%);">
                  <i class="bi bi-briefcase-fill"></i>
                </div>
                <div><h6 class="card-subtitle mb-1" style="color: #9CA3AF;">Placements</h6>
                  <h3 class="mb-0">820</h3>
                  <small class="text-success">66.4%</small></div>
              </div>
            </div>
          </div>
          <div class="col-12 col-sm-6 col-md-3">
            <div class="card dashboard-card">
              <div class="card-body d-flex align-items-center">
                <div class="me-3 icon-wrap text-white rounded" style="background: linear-gradient(135deg, #F59E0B 0%, #D97706 100%);">
                  <i class="bi bi-building"></i>
                </div>
                <div><h6 class="card-subtitle mb-1" style="color: #9CA3AF;">Companies</h6>
                  <h3 class="mb-0">128</h3></div>
              </div>
            </div>
          </div>
          <div class="col-12 col-sm-6 col-md-3">
            <div class="card dashboard-card">
              <div class="card-body d-flex align-items-center">
                <div class="me-3 icon-wrap text-white rounded" style="background: linear-gradient(135deg, #06B6D4 0%, #0891B2 100%);">
                  <i class="bi bi-bell-fill"></i>
                </div>
                <div><h6 class="card-subtitle mb-1" style="color: #9CA3AF;">Notifications</h6>
                  <h3 class="mb-0">7</h3></div>
              </div>
            </div>
          </div>
        </div>
        <div class="row g-3 mb-4">
          <div class="col-md-12">
            <div class="card">
              <div class="card-header"><h5 class="mb-0">Welcome to IPT Admin Dashboard</h5></div>
              <div class="card-body">
                <p>This is your central hub for managing the Industrial Placement Training program. Navigate through the sidebar to access all features.</p>
                <div class="alert alert-primary mb-0"><i class="bi bi-info-circle me-2"></i><strong>Tip:</strong> Toggle dark mode using the moon icon in the navbar for better visibility.</div>
              </div>
            </div>
          </div>
        </div>"""
    else:
        content = f"""        <div class="row">
          <div class="col-md-12">
            <div class="card">
              <div class="card-header">
                <h5 class="mb-0">Content Area</h5>
              </div>
              <div class="card-body">
                <p>This page is for managing {title.lower()}.</p>
                <div class="alert alert-info">
                  <i class="bi bi-info-circle"></i> This section is ready for implementation of {title.lower()} management features.
                </div>
              </div>
            </div>
          </div>
        </div>"""
    
    nav_links = generate_nav_links(page_name)
    
    html = f"""<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{title} - IPT Dashboard</title>
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" rel="stylesheet">
  <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.10.5/font/bootstrap-icons.css" rel="stylesheet">
  <link rel="stylesheet" href="css/styles.css">
</head>
<body>
  <!-- Navbar -->
  <nav class="navbar navbar-dark navbar-custom sticky-top">
    <div class="container-fluid">
      <a class="navbar-brand" href="index.html"><i class="bi bi-mortarboard-fill"></i> IPT Admin System</a>
      <div class="d-flex align-items-center gap-3">
        <form class="d-flex" role="search">
          <input class="form-control form-control-sm" type="search" placeholder="Search..." style="border-radius: 0.5rem;">
          <button class="btn btn-light btn-sm ms-2" type="submit"><i class="bi bi-search"></i></button>
        </form>
        <div class="form-check form-switch" style="margin-right: 1rem;">
          <input class="form-check-input" type="checkbox" id="themeToggle">
          <label class="form-check-label text-white" for="themeToggle" style="font-size: 0.9rem;"><i class="bi bi-moon"></i></label>
        </div>
        <a href="#" class="text-white text-decoration-none"><i class="bi bi-person-circle"></i></a>
      </div>
    </div>
  </nav>

  <div class="container-fluid">
    <div class="row g-0">
      <!-- Sidebar Navigation -->
      <nav id="sidebar" class="col-md-3 col-lg-2 d-md-block bg-light">
        <div class="position-sticky pt-3">
          <ul class="nav flex-column">
{nav_links}
          </ul>
        </div>
      </nav>

      <!-- Main Content -->
      <main class="col-md-9 ms-sm-auto col-lg-10 px-md-4">
        <div class="page-header">
          <h1>{page_title_with_icon}</h1>
          <p>{desc}</p>
        </div>

{content}

        <footer>
          <p class="mb-1"><strong>IPT Admin System</strong></p>
          <small>&copy; 2026 University Education System.</small>
        </footer>
      </main>
    </div>
  </div>

  <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/js/bootstrap.bundle.min.js"></script>
  <script>
    document.getElementById('themeToggle').addEventListener('change', (e) => {{
      document.documentElement.classList.toggle('dark-theme', e.target.checked);
    }});
  </script>
</body>
</html>"""
    return html

# Generate all pages
output_dir = r"c:\Users\kinde\OneDrive\Documents\Desktop\Final MS"

pages_to_generate = [
    ("index.html", "Dashboard", "speedometer2", "System overview and key metrics", True),
    ("final-recommendation.html", "Final Recommendation", "star-fill", "System recommendations and action items"),
    ("industry-notifications.html", "Industry Supervisor Notifications", "chat-dots", "Manage notifications to supervisors"),
    ("manage-university-supervisors.html", "Manage University Supervisors", "mortarboard", "Add, edit or remove university supervisors"),
    ("manage-industry-supervisors.html", "Manage Industry Supervisors", "briefcase", "Add, edit or remove industry supervisors"),
    ("company-management.html", "Company Management", "building", "Register and manage host companies"),
    ("placements.html", "Approve / Reject IPT Placements", "check-circle", "Review and approve placement requests"),
    ("assign-supervisors.html", "Assign Supervisors", "link", "Assign supervisors to students"),
    ("deadlines.html", "Set IPT Deadlines", "calendar-event", "Configure important deadlines"),
    ("academic-years.html", "Manage Academic Years / Semesters", "calendar3", "Manage academic calendar"),
    ("assessment.html", "Assessment Configuration", "graph-up", "Configure assessment criteria"),
    ("reports.html", "Generate Reports", "file-earmark-pdf", "Create and export reports"),
    ("audit-logs.html", "System Audit Logs", "shield-check", "View system activity logs"),
    ("announcements.html", "Send Announcements", "megaphone", "Post announcements")
]

for page_name, title, icon, desc, *is_dash in pages_to_generate:
    is_dashboard = is_dash[0] if is_dash else False
    if os.path.exists(os.path.join(output_dir, page_name)) and page_name not in ["index.html"]:
        print(f"⏭️  Skipping {page_name} (already exists)")
    else:
        html_content = generate_html(page_name, title, icon, desc, is_dashboard)
        filepath = os.path.join(output_dir, page_name)
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(html_content)
        print(f"✅ Generated {page_name}")

print("\n✨ All pages generated successfully!")
