// Simple include loader: replaces elements with [data-include] by fetching the file path
async function loadIncludes() {
  const nodes = document.querySelectorAll('[data-include]');
  for (const node of nodes) {
    const path = node.getAttribute('data-include');
    try {
      const res = await fetch(path);
      if (!res.ok) throw new Error('Failed to load ' + path);
      const html = await res.text();
      node.innerHTML = html;
    } catch (err) {
      console.error(err);
      node.innerHTML = `<!-- Include failed: ${err.message} -->`;
    }
  }

  // Set active nav-link based on current filename
  try {
    const current = window.location.pathname.split('/').pop() || 'index.html';
    const links = document.querySelectorAll('.nav-link');
    links.forEach(a => a.classList.remove('active'));
    for (const a of links) {
      const href = a.getAttribute('href');
      if (!href) continue;
      // compare only the filename portion
      const file = href.split('/').pop();
      if (file === current) {
        a.classList.add('active');
        a.setAttribute('aria-current', 'page');
        break;
      }
    }
  } catch (err) {
    console.error('Active nav highlighting failed', err);
  }

  // Attach theme toggle if present
  const toggle = document.getElementById('themeToggle');
  if (toggle) {
    // initialize from document state (preserve if dark-theme class exists)
    toggle.checked = document.documentElement.classList.contains('dark-theme');
    toggle.addEventListener('change', (e) => {
      document.documentElement.classList.toggle('dark-theme', e.target.checked);
    });
  }
}

document.addEventListener('DOMContentLoaded', loadIncludes);
