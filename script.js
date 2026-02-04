// Basic cricket scorer
// Runs, wickets, ball counting, wides/no-balls handling, ball-by-ball log

// State
let runs = 0;
let wickets = 0;
let legalBalls = 0; // counts only legal deliveries
let log = []; // array of {type, runs, legal, desc}
const MAX_WICKETS = 10;

const scoreDisplay = document.getElementById('scoreDisplay');
const oversDisplay = document.getElementById('oversDisplay');
const ballsDisplay = document.getElementById('ballsDisplay');
const logList = document.getElementById('logList');
const teamNameInput = document.getElementById('teamName');

function oversTextFromBalls(balls) {
  const overs = Math.floor(balls / 6);
  const ballsInOver = balls % 6;
  return `${overs}.${ballsInOver}`;
}

function updateUI() {
  scoreDisplay.textContent = `${runs} / ${wickets}`;
  oversDisplay.textContent = oversTextFromBalls(legalBalls);
  ballsDisplay.textContent = legalBalls;
  renderLog();
  // disable actions if innings over
  const disabled = wickets >= MAX_WICKETS;
  document.querySelectorAll('.action').forEach(btn => {
    if (btn.id === 'resetBtn' || btn.id === 'undoBtn') return;
    btn.disabled = disabled;
    btn.style.opacity = disabled ? 0.6 : 1;
    btn.style.pointerEvents = disabled ? 'none' : 'auto';
  });
}

function addLogEntry(entry) {
  // entry: {type: 'RUN'|'WICKET'|'WIDE'|'NOBALL'|'DOT', runs: number, legal: bool, note: string}
  log.unshift(entry);
  updateUI();
}

function renderLog() {
  logList.innerHTML = '';
  if (log.length === 0) {
    logList.innerHTML = '<div class="log-item">No balls yet</div>';
    return;
  }
  for (const item of log) {
    const el = document.createElement('div');
    el.className = 'log-item';
    let text = '';
    const t = item.type;
    const tn = teamNameInput.value || 'Team';
    if (t === 'RUN') {
      text = `${item.runs} run${item.runs !== 1 ? 's' : ''} (${item.legal ? 'legal' : 'extra'})`;
    } else if (t === 'DOT') {
      text = `Dot ball (${item.legal ? 'legal' : 'extra'})`;
    } else if (t === 'WICKET') {
      text = `Wicket! (${item.note || 'out'})`;
    } else if (t === 'WIDE') {
      text = `Wide +${item.runs}`;
    } else if (t === 'NOBALL') {
      text = `No-ball +${item.runs}`;
    } else {
      text = `${t} ${item.runs || ''}`;
    }
    const time = item.time ? ` - ${new Date(item.time).toLocaleTimeString()}` : '';
    el.textContent = `${tn} — ${text}${time}`;
    logList.appendChild(el);
  }
}

function recordBall(type, runDelta = 0, legal = true, note = '') {
  if (wickets >= MAX_WICKETS) {
    alert('Innings over: all out');
    return;
  }

  runs += runDelta;

  if (type === 'WICKET') {
    wickets += 1;
  }

  if (legal) {
    legalBalls += 1;
  }

  addLogEntry({
    type,
    runs: runDelta,
    legal,
    note,
    time: Date.now()
  });
}

function addRunButtonHandler(e) {
  const run = parseInt(e.target.dataset.run, 10);
  if (Number.isNaN(run)) return;
  const legal = true;
  recordBall('RUN', run, legal);
  updateUI();
}

function wicketHandler() {
  // wicket is a legal ball by default
  const note = prompt('Wicket note (optional):', 'bowled') || '';
  recordBall('WICKET', 0, true, note);
  updateUI();
}

function wideHandler() {
  // wide: +1 run and does NOT count as legal ball
  recordBall('WIDE', 1, false);
  updateUI();
}

function noBallHandler() {
  // no-ball: +1 run and does NOT count as legal ball
  // (we don't implement the free-hit batter runs separately here — if batter scores off the free-hit, that should be added separately)
  recordBall('NOBALL', 1, false);
  updateUI();
}

function dotHandler() {
  // dot ball: 0 runs and is legal
  recordBall('DOT', 0, true);
  updateUI();
}

function undoHandler() {
  if (log.length === 0) return;
  const last = log.shift(); // newest is at index 0
  // reverse its effect
  runs -= last.runs || 0;
  if (last.type === 'WICKET') {
    wickets = Math.max(0, wickets - 1);
  }
  if (last.legal) {
    legalBalls = Math.max(0, legalBalls - 1);
  }
  updateUI();
}

function resetHandler() {
  if (!confirm('Reset score and log?')) return;
  runs = 0;
  wickets = 0;
  legalBalls = 0;
  log = [];
  updateUI();
}


// Attach handlers
document.querySelectorAll('.action[data-run]').forEach(btn => {
  btn.addEventListener('click', addRunButtonHandler);
});

// special action buttons
document.getElementById('wicketBtn').addEventListener('click', wicketHandler);
document.getElementById('wideBtn').addEventListener('click', wideHandler);
document.getElementById('noBallBtn').addEventListener('click', noBallHandler);
document.getElementById('resetBtn').addEventListener('click', resetHandler);
document.getElementById('undoBtn').addEventListener('click', undoHandler);

// initialize UI
updateUI();