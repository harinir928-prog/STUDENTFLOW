initSidebar('timetable');

const user  = JSON.parse(localStorage.getItem('sf_currentUser'));
const ttKey = `sf_tt_${user.email}`;
const days  = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const hours = [];
for (let h = 6; h <= 22; h++) hours.push(`${h.toString().padStart(2,'0')}:00`);

function getData() { return JSON.parse(localStorage.getItem(ttKey) || '{}'); }
function saveData(d) { localStorage.setItem(ttKey, JSON.stringify(d)); }

function buildTable() {
  const data  = getData();
  const table = document.getElementById('ttTable');
  table.innerHTML = '';

  // Header
  const thead = document.createElement('thead');
  const hr    = document.createElement('tr');
  hr.innerHTML = '<th>Time</th>' + days.map(d => `<th>${d}</th>`).join('');
  thead.appendChild(hr);
  table.appendChild(thead);

  // Body
  const tbody = document.createElement('tbody');
  hours.forEach(hour => {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${hour}</td>`;
    days.forEach(day => {
      const td      = document.createElement('td');
      const cellKey = `${day}_${hour}`;
      const entries = data[cellKey] || [];
      entries.forEach((entry, i) => {
        const el = document.createElement('div');
        el.className = 'tt-cell-content';
        el.innerHTML = `${entry} <span class="tt-del" data-key="${cellKey}" data-i="${i}">✕</span>`;
        td.appendChild(el);
      });
      td.addEventListener('click', e => {
        if (e.target.classList.contains('tt-del')) return;
        openCellModal(cellKey);
      });
      tr.appendChild(td);
    });
    tbody.appendChild(tr);
  });
  table.appendChild(tbody);
}

let activeCellKey = null;
function openCellModal(key) {
  activeCellKey = key;
  document.getElementById('cellSubject').value = '';
  document.getElementById('cellModal').classList.add('open');
  document.getElementById('cellSubject').focus();
}

document.getElementById('cancelCell').addEventListener('click', () => {
  document.getElementById('cellModal').classList.remove('open');
});

document.getElementById('saveCell').addEventListener('click', () => {
  const text = document.getElementById('cellSubject').value.trim();
  if (!text) return;
  const data = getData();
  if (!data[activeCellKey]) data[activeCellKey] = [];
  data[activeCellKey].push(text);
  saveData(data);
  document.getElementById('cellModal').classList.remove('open');
  buildTable();
});

// Delete entry
document.getElementById('ttTable').addEventListener('click', e => {
  if (e.target.classList.contains('tt-del')) {
    e.stopPropagation();
    const key  = e.target.dataset.key;
    const i    = parseInt(e.target.dataset.i);
    const data = getData();
    data[key].splice(i, 1);
    saveData(data);
    buildTable();
  }
});

buildTable();