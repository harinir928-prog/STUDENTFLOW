initSidebar('profile');

const user    = JSON.parse(localStorage.getItem('sf_currentUser'));
const taskKey = `sf_tasks_${user.email}`;

// Fill profile
document.getElementById('profileName').textContent  = user.name;
document.getElementById('profileEmail').textContent = user.email;
document.getElementById('pName').value  = user.name;
document.getElementById('pEmail').value = user.email;
document.getElementById('profileAvatar').textContent = user.name.charAt(0).toUpperCase();

// Stats
function loadStats() {
  const tasks     = JSON.parse(localStorage.getItem(taskKey) || '[]');
  const done      = tasks.filter(t => t.done).length;
  const streakKey = `sf_streak_${user.email}`;
  const streak    = JSON.parse(localStorage.getItem(streakKey) || '{"count":0}');
  document.getElementById('profileStats').innerHTML = `
    <div class="stat-card"><span class="stat-num">${tasks.length}</span><span class="stat-label">Total Tasks</span></div>
    <div class="stat-card"><span class="stat-num">${done}</span><span class="stat-label">Completed</span></div>
    <div class="stat-card"><span class="stat-num">${streak.count}</span><span class="stat-label">🔥 Streak</span></div>
  `;
}
loadStats();

// Save profile
document.getElementById('profileForm').addEventListener('submit', function(e) {
  e.preventDefault();
  const name     = document.getElementById('pName').value.trim();
  const email    = document.getElementById('pEmail').value.trim();
  const password = document.getElementById('pPassword').value;
  const errEl    = document.getElementById('profileError');
  const sucEl    = document.getElementById('profileSuccess');
  errEl.textContent = '';
  sucEl.textContent = '';

  const users = JSON.parse(localStorage.getItem('sf_users') || '[]');
  const idx   = users.findIndex(u => u.email === user.email);
  if (idx === -1) { errEl.textContent = 'User not found.'; return; }

  // Check email conflict
  if (email !== user.email && users.find(u => u.email === email)) {
    errEl.textContent = 'Email already in use.'; return;
  }

  users[idx].name  = name;
  users[idx].email = email;
  if (password.length >= 6) users[idx].password = password;
  else if (password.length > 0 && password.length < 6) {
    errEl.textContent = 'Password must be at least 6 characters.'; return;
  }

  localStorage.setItem('sf_users', JSON.stringify(users));
  localStorage.setItem('sf_currentUser', JSON.stringify(users[idx]));
  sucEl.textContent = 'Profile updated successfully!';
  document.getElementById('profileName').textContent  = name;
  document.getElementById('profileEmail').textContent = email;
  document.getElementById('profileAvatar').textContent = name.charAt(0).toUpperCase();
});

// Theme
const themes = {
  purple: { p: '#667eea', p2: '#764ba2' },
  blue:   { p: '#2193b0', p2: '#6dd5ed' },
  green:  { p: '#11998e', p2: '#38ef7d' },
  orange: { p: '#f7971e', p2: '#ffd200' },
  pink:   { p: '#f953c6', p2: '#b91d73' },
  red:    { p: '#cb2d3e', p2: '#ef473a' },
};

function applyTheme(color) {
  const t = themes[color];
  if (!t) return;
  document.documentElement.style.setProperty('--primary',  t.p);
  document.documentElement.style.setProperty('--primary2', t.p2);
  localStorage.setItem('sf_theme', color);
  document.querySelectorAll('.theme-btn').forEach(b => b.classList.toggle('active', b.dataset.color === color));
}

const savedTheme = localStorage.getItem('sf_theme') || 'purple';
applyTheme(savedTheme);

document.getElementById('themeOptions').addEventListener('click', e => {
  const btn = e.target.closest('.theme-btn');
  if (btn) applyTheme(btn.dataset.color);
});