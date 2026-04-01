// Apply saved theme on every page
(function() {
  const themes = {
    purple: { p: '#667eea', p2: '#764ba2' },
    blue:   { p: '#2193b0', p2: '#6dd5ed' },
    green:  { p: '#11998e', p2: '#38ef7d' },
    orange: { p: '#f7971e', p2: '#ffd200' },
    pink:   { p: '#f953c6', p2: '#b91d73' },
    red:    { p: '#cb2d3e', p2: '#ef473a' },
  };
  const t = themes[localStorage.getItem('sf_theme') || 'purple'];
  if (t) {
    document.documentElement.style.setProperty('--primary',  t.p);
    document.documentElement.style.setProperty('--primary2', t.p2);
  }
  if (localStorage.getItem('sf_dark') === '1') document.body.classList.add('dark');
})();

// Inject sidebar into any .app-layout page
function initSidebar(activePage) {
  const user = JSON.parse(localStorage.getItem('sf_currentUser'));
  if (!user) { window.location.href = 'login.html'; return; }

  const sidebar = document.getElementById('sidebar');
  sidebar.innerHTML = `
    <div class="sidebar-logo">📚 StudyFlow</div>
    <nav class="sidebar-nav">
      <a href="dashboard.html" class="${activePage==='dashboard'?'active':''}" ><span class="nav-icon">🏠</span> Dashboard</a>
      <a href="planner.html"   class="${activePage==='planner'  ?'active':''}" ><span class="nav-icon">📋</span> Planner</a>
      <a href="pomodoro.html"  class="${activePage==='pomodoro' ?'active':''}" ><span class="nav-icon">⏱️</span> Pomodoro</a>
      <a href="timetable.html" class="${activePage==='timetable'?'active':''}" ><span class="nav-icon">🗓️</span> Timetable</a>
      <a href="notes.html"     class="${activePage==='notes'    ?'active':''}" ><span class="nav-icon">📝</span> Notes</a>
      <a href="weekly.html"    class="${activePage==='weekly'   ?'active':''}" ><span class="nav-icon">📊</span> Weekly</a>
      <a href="profile.html"   class="${activePage==='profile'  ?'active':''}" ><span class="nav-icon">👤</span> Profile</a>
    </nav>
    <div class="sidebar-bottom">
      <label class="dark-toggle" id="darkToggle">
        <span>🌙 Dark Mode</span>
        <div class="toggle-switch" id="toggleSwitch"><div class="toggle-knob"></div></div>
      </label>
      <div class="sidebar-user">👋 ${user.name}</div>
      <button class="btn-logout" id="logoutBtn">Logout</button>
    </div>
  `;

  // Dark mode
  const ts = document.getElementById('toggleSwitch');
  if (localStorage.getItem('sf_dark') === '1') {
    document.body.classList.add('dark'); ts.classList.add('on');
  }
  document.getElementById('darkToggle').addEventListener('click', () => {
    document.body.classList.toggle('dark');
    const on = document.body.classList.contains('dark');
    ts.classList.toggle('on', on);
    localStorage.setItem('sf_dark', on ? '1' : '0');
  });

  document.getElementById('logoutBtn').addEventListener('click', () => {
    localStorage.removeItem('sf_currentUser');
    window.location.href = 'login.html';
  });
}