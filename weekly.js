initSidebar('weekly');

const user    = JSON.parse(localStorage.getItem('sf_currentUser'));
const taskKey = `sf_tasks_${user.email}`;
const dayNames = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const fullDays = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];

function getTasks() { return JSON.parse(localStorage.getItem(taskKey) || '[]'); }

let weekOffset = 0;

function getWeekDates(offset) {
  const now  = new Date();
  const day  = now.getDay(); // 0=Sun
  const monday = new Date(now);
  monday.setDate(now.getDate() - ((day + 6) % 7) + offset * 7);
  const dates = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    dates.push(d);
  }
  return dates;
}

function fmt(d) { return d.toISOString().split('T')[0]; }

function render() {
  const dates  = getWeekDates(weekOffset);
  const tasks  = getTasks();
  const today  = fmt(new Date());

  // Week label
  document.getElementById('weekLabel').textContent =
    `${dates[0].toDateString()} – ${dates[6].toDateString()}`;

  // Stats
  const weekTasks = tasks.filter(t => dates.some(d => fmt(d) === t.date));
  const done      = weekTasks.filter(t => t.done).length;
  document.getElementById('weekStats').innerHTML = `
    <div class="stat-card"><span class="stat-num">${weekTasks.length}</span><span class="stat-label">Total This Week</span></div>
    <div class="stat-card"><span class="stat-num">${done}</span><span class="stat-label">Completed</span></div>
    <div class="stat-card"><span class="stat-num">${weekTasks.length - done}</span><span class="stat-label">Pending</span></div>
    <div class="stat-card"><span class="stat-num">${weekTasks.length ? Math.round(done/weekTasks.length*100) : 0}%</span><span class="stat-label">Completion Rate</span></div>
  `;

  // Grid
  const grid = document.getElementById('weekGrid');
  grid.innerHTML = '';
  dates.forEach(date => {
    const dateStr  = fmt(date);
    const dayTasks = tasks.filter(t => t.date === dateStr);
    const div      = document.createElement('div');
    div.className  = `week-day ${dateStr === today ? 'today' : ''}`;
    div.innerHTML  = `
      <div class="week-day-header">${fullDays[date.getDay()]}</div>
      <div class="week-day-date">${date.getDate()}/${date.getMonth()+1}</div>
      ${dayTasks.length
        ? dayTasks.map(t => `<div class="week-task ${t.done?'done':''}">${t.subject}</div>`).join('')
        : '<div style="font-size:0.75rem;color:var(--subtext)">No tasks</div>'}
    `;
    grid.appendChild(div);
  });
}

document.getElementById('prevWeek').addEventListener('click', () => { weekOffset--; render(); });
document.getElementById('nextWeek').addEventListener('click', () => { weekOffset++; render(); });

render();