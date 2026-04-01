initSidebar('notes');

const user     = JSON.parse(localStorage.getItem('sf_currentUser'));
const notesKey = `sf_notes_${user.email}`;

function getNotes() { return JSON.parse(localStorage.getItem(notesKey) || '[]'); }
function saveNotes(n) { localStorage.setItem(notesKey, JSON.stringify(n)); }
function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2); }

let activeId = null;

function renderList() {
  const notes = getNotes();
  const list  = document.getElementById('notesList');
  list.innerHTML = '';
  if (!notes.length) { list.innerHTML = '<p style="color:var(--subtext);font-size:0.85rem">No notes yet.</p>'; return; }
  notes.forEach(note => {
    const div = document.createElement('div');
    div.className = `note-item ${note.id === activeId ? 'active' : ''}`;
    div.dataset.id = note.id;
    div.innerHTML = `<div>${note.title || 'Untitled'}</div>
      <div class="note-date">${note.subject} &middot; ${note.date}</div>`;
    div.addEventListener('click', () => loadNote(note.id));
    list.appendChild(div);
  });
}

function loadNote(id) {
  activeId = id;
  const note = getNotes().find(n => n.id === id);
  if (!note) return;
  document.getElementById('noteTitle').value   = note.title;
  document.getElementById('noteSubject').value = note.subject;
  document.getElementById('noteContent').value = note.content;
  renderList();
}

document.getElementById('newNoteBtn').addEventListener('click', () => {
  const notes = getNotes();
  const note  = { id: uid(), title: 'Untitled', subject: 'General', content: '', date: new Date().toLocaleDateString() };
  notes.unshift(note);
  saveNotes(notes);
  loadNote(note.id);
  renderList();
});

document.getElementById('saveNoteBtn').addEventListener('click', () => {
  if (!activeId) return;
  const notes = getNotes();
  const note  = notes.find(n => n.id === activeId);
  if (note) {
    note.title   = document.getElementById('noteTitle').value.trim() || 'Untitled';
    note.subject = document.getElementById('noteSubject').value;
    note.content = document.getElementById('noteContent').value;
    saveNotes(notes);
    renderList();
  }
});

document.getElementById('delNoteBtn').addEventListener('click', () => {
  if (!activeId) return;
  const notes = getNotes().filter(n => n.id !== activeId);
  saveNotes(notes);
  activeId = null;
  document.getElementById('noteTitle').value   = '';
  document.getElementById('noteContent').value = '';
  renderList();
});

// Auto-save on typing
document.getElementById('noteContent').addEventListener('input', () => {
  if (!activeId) return;
  const notes = getNotes();
  const note  = notes.find(n => n.id === activeId);
  if (note) { note.content = document.getElementById('noteContent').value; saveNotes(notes); }
});

renderList();