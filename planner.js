initSidebar('planner');

const user    = JSON.parse(localStorage.getItem('sf_currentUser'));
const taskKey = `sf_tasks_${user.email}`;

function getTasks() { return JSON.parse(localStorage.getItem(taskKey) || '[]'); }
function saveTasks(t) { localStorage.setItem(taskKey, JSON.stringify(t)); }
function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2); }

// Set default date to today
document.getElementById('taskDate').value = new Date().toISOString().split('T')[0];

// Add task
document.getElementById('taskForm').addEventListener('submit', function(e) {
  e.preventDefault();
  const task = {
    id:       uid(),
    subject:  document.getElementById('taskSubject').value.trim(),
    date:     document.getElementById('taskDate').value,
    time:     document.getElementById('taskTime').value,
    priority: document.getElementById('taskPriority').value,
    category: document.getElementById('taskCategory').value,
    done:     false,
    subtasks: []
  };
  const tasks = getTasks();
  tasks.push(task);
  saveTasks(tasks);
  render();
  this.reset();
  document.getElementById('taskDate').value = new Date().toISOString().split('T')[0];
});

// Filters
['searchInput','filterDate','filterPriority','filterCategory','filterStatus'].forEach(id => {
  document.getElementById(id).addEventListener('input', render);
});

function getFiltered() {
  let tasks    = getTasks();
  const search = document.getElementById('searchInput').value.toLowerCase();
  const date   = document.getElementById('filterDate').value;
  const pri    = document.getElementById('filterPriority').value;
  const cat    = document.getElementById('filterCategory').value;
  const status = document.getElementById('filterStatus').value;

  if (search) tasks = tasks.filter(t => t.subject.toLowerCase().includes(search));
  if (date)   tasks = tasks.filter(t => t.date === date);
  if (pri)    tasks = tasks.filter(t => t.priority === pri);
  if (cat)    tasks = tasks.filter(t => t.category === cat);
  if (status === 'done')    tasks = tasks.filter(t => t.done);
  if (status === 'pending') tasks = tasks.filter(t => !t.done);

  return tasks.sort((a,b) => (a.date+a.time).localeCompare(b.date+b.time));
}

function render() {
  const filtered = getFiltered();
  const list     = document.getElementById('taskList');
  list.innerHTML = '';

  if (!filtered.length) { list.innerHTML = '<p class="empty-msg">No tasks found.</p>'; return; }

  filtered.forEach(task => {
    const div = document.createElement('div');
    div.className = `task-item ${task.done ? 'done' : ''}`;
    div.dataset.id = task.id;

    const subtaskHTML = (task.subtasks || []).map((st, si) => `
      <div class="subtask-item ${st.done ? 'done' : ''}" data-si="${si}">
        <input type="checkbox" ${st.done ? 'checked' : ''} class="st-check" data-id="${task.id}" data-si="${si}" aria-label="Complete subtask"/>
        <span>${st.text}</span>
        <button class="btn-icon del st-del" data-id="${task.id}" data-si="${si}" aria-label="Delete subtask">✕</button>
      </div>`).join('');

    div.innerHTML = `
      <div class="task-top">
        <input type="checkbox" ${task.done ? 'checked' : ''} class="task-check" data-id="${task.id}" aria-label="Complete task"/>
        <div class="task-info">
          <div class="task-subject">${task.subject}</div>
          <div class="task-meta">📅 ${task.date} &nbsp;⏰ ${task.time}</div>
        </div>
        <span class="cat-badge">${task.category}</span>
        <span class="priority-badge priority-${task.priority}">${task.priority}</span>
        <div class="task-actions">
          <button class="btn-icon edit-btn" data-id="${task.id}" aria-label="Edit task">✏️</button>
          <button class="btn-icon del del-btn" data-id="${task.id}" aria-label="Delete task">🗑️</button>
        </div>
      </div>
      <div class="subtask-list">${subtaskHTML}</div>
      <div class="subtask-add">
        <input type="text" class="st-input" placeholder="Add subtask..." data-id="${task.id}"/>
        <button class="st-add-btn" data-id="${task.id}">+ Add</button>
      </div>`;
    list.appendChild(div);
  });
}

// Event delegation
document.getElementById('taskList').addEventListener('click', function(e) {
  const tasks = getTasks();

  // Toggle task done
  if (e.target.classList.contains('task-check')) {
    const t = tasks.find(t => t.id === e.target.dataset.id);
    if (t) { t.done = e.target.checked; saveTasks(tasks); render(); }
  }

  // Delete task
  if (e.target.classList.contains('del-btn')) {
    const idx = tasks.findIndex(t => t.id === e.target.dataset.id);
    if (idx > -1) { tasks.splice(idx, 1); saveTasks(tasks); render(); }
  }

  // Edit task
  if (e.target.classList.contains('edit-btn')) {
    const t = tasks.find(t => t.id === e.target.dataset.id);
    if (t) openEdit(t);
  }

  // Toggle subtask
  if (e.target.classList.contains('st-check')) {
    const t = tasks.find(t => t.id === e.target.dataset.id);
    if (t) { t.subtasks[e.target.dataset.si].done = e.target.checked; saveTasks(tasks); render(); }
  }

  // Delete subtask
  if (e.target.classList.contains('st-del')) {
    const t = tasks.find(t => t.id === e.target.dataset.id);
    if (t) { t.subtasks.splice(parseInt(e.target.dataset.si), 1); saveTasks(tasks); render(); }
  }

  // Add subtask button
  if (e.target.classList.contains('st-add-btn')) {
    const input = document.querySelector(`.st-input[data-id="${e.target.dataset.id}"]`);
    const text  = input.value.trim();
    if (!text) return;
    const t = tasks.find(t => t.id === e.target.dataset.id);
    if (t) { t.subtasks.push({ text, done: false }); saveTasks(tasks); render(); }
  }
});

// Edit modal
let editingId = null;
function openEdit(task) {
  editingId = task.id;
  document.getElementById('editSubject').value  = task.subject;
  document.getElementById('editDate').value     = task.date;
  document.getElementById('editTime').value     = task.time;
  document.getElementById('editPriority').value = task.priority;
  document.getElementById('editCategory').value = task.category;
  document.getElementById('editModal').classList.add('open');
}
document.getElementById('cancelEdit').addEventListener('click', () => {
  document.getElementById('editModal').classList.remove('open');
});
document.getElementById('saveEdit').addEventListener('click', () => {
  const tasks = getTasks();
  const t = tasks.find(t => t.id === editingId);
  if (t) {
    t.subject  = document.getElementById('editSubject').value.trim();
    t.date     = document.getElementById('editDate').value;
    t.time     = document.getElementById('editTime').value;
    t.priority = document.getElementById('editPriority').value;
    t.category = document.getElementById('editCategory').value;
    saveTasks(tasks);
  }
  document.getElementById('editModal').classList.remove('open');
  render();
});

render();