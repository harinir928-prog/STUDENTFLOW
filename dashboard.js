initSidebar('dashboard');

const quotes = [
  '"The secret of getting ahead is getting started." – Mark Twain',
  '"Push yourself, because no one else is going to do it for you."',
  '"Great things never come from comfort zones."',
  '"Success doesn\'t just find you. You have to go out and get it."',
  '"The harder you work, the greater you\'ll feel when you achieve it."',
  '"Believe you can and you\'re halfway there." – T. Roosevelt',
  '"It always seems impossible until it\'s done." – Nelson Mandela',
];

const user = JSON.parse(localStorage.getItem('sf_currentUser'));
const taskKey = `sf_tasks_${user.email}`;
const today = new Date().toISOString().split('T')[0];

document.getElementById('quoteBox').textContent = quotes[Math.floor(Math.random() * quotes.length)];
document.getElementById('todayDate').textContent = new Date().toDateString();

function getTasks() { return JSON.parse(localStorage.getItem(taskKey) || '[]'); }
function saveTasks(t) { localStorage.setItem(taskKey, JSON.stringify(t)); }

function updateStreak() {
  const streakKey = `sf_streak_${user.email}`;
  let streak = JSON.parse(localStorage.getItem(streakKey) || '{"count":0,"lastDate":""}');
  const tasks = getTasks().filter(t => t.date === today);
  const allDone = tasks.length > 0 && tasks.every(t => t.done);

  if (allDone) {
    const yesterday = new Date(); yesterday.setDate(yesterday.getDate() - 1);
    const yStr = yesterday.toISOString().split('T')[0];
    if (streak.lastDate === yStr || streak.lastDate === today) {
      if (streak.lastDate !== today) { streak.count++; streak.lastDate = today; }
    } else {
      streak.count = 1; streak.lastDate = today;
    }
    localStorage.setItem(streakKey, JSON.stringify(streak));
    if (tasks.length > 0) launchConfetti();
  }

  document.getElementById('streakCount').textContent = streak.count;
  document.getElementById('streakBadge').textContent = `🔥 ${streak.count} Day Streak`;
}

function launchConfetti() {
  const container = document.getElementById('confettiContainer');
  const colors = ['#667eea','#764ba2','#f39c12','#e74c3c','#27ae60','#3498db'];
  for (let i = 0; i < 60; i++) {
    const el = document.createElement('div');
    el.className = 'confetti-piece';
    el.style.cssText = `left:${Math.random()*100}vw;background:${colors[Math.floor(Math.random()*colors.length)]};
      animation-delay:${Math.random()*1}s;animation-duration:${1.5+Math.random()}s;
      width:${6+Math.random()*8}px;height:${6+Math.random()*8}px;`;
    container.appendChild(el);
    setTimeout(() => el.remove(), 3000);
  }
}

function render() {
  const tasks = getTasks().filter(t => t.date === today);
  const done  = tasks.filter(t => t.done).length;
  const pct   = tasks.length ? Math.round((done / tasks.length) * 100) : 0;

  document.getElementById('totalTasks').textContent     = tasks.length;
  document.getElementById('completedTasks').textContent = done;
  document.getElementById('pendingTasks').textContent   = tasks.length - done;
  document.getElementById('progressFill').style.width   = pct + '%';
  document.getElementById('progressLabel').textContent  = `Today's Progress: ${pct}%`;

  const list = document.getElementById('dashTaskList');
  list.innerHTML = '';
  if (!tasks.length) { list.innerHTML = '<p class="empty-msg">No tasks for today. Go to Planner to add some!</p>'; updateStreak(); return; }

  tasks.forEach((task, idx) => {
    const allTasks = getTasks();
    const realIdx  = allTasks.findIndex(t => t.id === task.id);
    const div = document.createElement('div');
    div.className = `task-item ${task.done ? 'done' : ''}`;
    div.innerHTML = `
      <div class="task-top">
        <input type="checkbox" ${task.done ? 'checked' : ''} data-id="${task.id}" aria-label="Complete task"/>
        <div class="task-info">
          <div class="task-subject">${task.subject}</div>
          <div class="task-meta">⏰ ${task.time} &nbsp;|&nbsp; 📁 ${task.category}</div>
        </div>
        <span class="priority-badge priority-${task.priority}">${task.priority}</span>
      </div>`;
    list.appendChild(div);
  });

  updateStreak();
}

document.getElementById('dashTaskList').addEventListener('change', e => {
  if (e.target.type === 'checkbox') {
    const tasks = getTasks();
    const t = tasks.find(t => t.id === e.target.dataset.id);
    if (t) { t.done = e.target.checked; saveTasks(tasks); render(); }
  }
});

render();