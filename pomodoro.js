initSidebar('pomodoro');

const user = JSON.parse(localStorage.getItem('sf_currentUser'));
const pomoKey = `sf_pomo_${user.email}_${new Date().toISOString().split('T')[0]}`;

let timer = null;
let secondsLeft = 0;
let mode = 'focus'; // focus | short | long
let sessionCount = parseInt(localStorage.getItem(pomoKey) || '0');

const display  = document.getElementById('timerDisplay');
const modeEl   = document.getElementById('timerMode');
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const resetBtn = document.getElementById('resetBtn');

function getFocus() { return parseInt(document.getElementById('focusMin').value) * 60; }
function getShort() { return parseInt(document.getElementById('shortMin').value) * 60; }
function getLong()  { return parseInt(document.getElementById('longMin').value)  * 60; }

function fmt(s) {
  const m = Math.floor(s / 60).toString().padStart(2,'0');
  const sec = (s % 60).toString().padStart(2,'0');
  return `${m}:${sec}`;
}

function setMode(m) {
  mode = m;
  if (m === 'focus') { secondsLeft = getFocus(); modeEl.textContent = 'Focus Time'; }
  else if (m === 'short') { secondsLeft = getShort(); modeEl.textContent = 'Short Break'; }
  else { secondsLeft = getLong(); modeEl.textContent = 'Long Break'; }
  display.textContent = fmt(secondsLeft);
}

function renderDots() {
  const dots = document.getElementById('pomoDots');
  dots.innerHTML = '';
  for (let i = 0; i < Math.max(sessionCount, 4); i++) {
    const d = document.createElement('span');
    d.className = 'pomo-dot' + (i < sessionCount ? ' done' : '');
    dots.appendChild(d);
  }
}

startBtn.addEventListener('click', () => {
  if (!secondsLeft) setMode('focus');
  startBtn.disabled = true;
  pauseBtn.disabled = false;
  timer = setInterval(() => {
    secondsLeft--;
    display.textContent = fmt(secondsLeft);
    document.title = `${fmt(secondsLeft)} - ${modeEl.textContent}`;
    if (secondsLeft <= 0) {
      clearInterval(timer);
      startBtn.disabled = false;
      pauseBtn.disabled = true;
      if (mode === 'focus') {
        sessionCount++;
        localStorage.setItem(pomoKey, sessionCount);
        renderDots();
        const next = sessionCount % 4 === 0 ? 'long' : 'short';
        alert(`Focus session done! Time for a ${next === 'long' ? 'long' : 'short'} break.`);
        setMode(next);
      } else {
        alert('Break over! Time to focus.');
        setMode('focus');
      }
      document.title = 'StudyFlow - Pomodoro';
    }
  }, 1000);
});

pauseBtn.addEventListener('click', () => {
  clearInterval(timer);
  startBtn.disabled = false;
  pauseBtn.disabled = true;
});

resetBtn.addEventListener('click', () => {
  clearInterval(timer);
  startBtn.disabled = false;
  pauseBtn.disabled = true;
  setMode('focus');
  document.title = 'StudyFlow - Pomodoro';
});

// Init
setMode('focus');
renderDots();