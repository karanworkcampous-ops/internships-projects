/* ============================================================
   Calculator — Logic, Keyboard Support & Dark/Light Toggle
   ============================================================ */

/* ── State ── */
const state = {
  current:     '0',
  previous:    '',
  operator:    null,
  waitingNext: false,
  justEvaled:  false,
  expression:  '',
};

/* ── DOM refs ── */
const displayEl    = document.getElementById('display');
const expressionEl = document.getElementById('expression');
const currentEl    = document.getElementById('current');
const themeToggle  = document.getElementById('themeToggle');
const themeLabel   = document.getElementById('themeLabel');

/* ──────────────────────────────────────────────
   DARK / LIGHT THEME TOGGLE
─────────────────────────────────────────────── */
let isDark = true;

function applyTheme(dark) {
  isDark = dark;
  document.body.classList.toggle('light', !dark);
  themeLabel.textContent = dark ? '🌙 Dark' : '☀️ Light';
  localStorage.setItem('calcTheme', dark ? 'dark' : 'light');
}

themeToggle.addEventListener('click', () => applyTheme(!isDark));

// Keyboard shortcut: T key toggles theme
document.addEventListener('keydown', e => {
  if (e.key === 't' || e.key === 'T') {
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    applyTheme(!isDark);
    flashChip('T');
  }
});

// Restore saved theme on load
const saved = localStorage.getItem('calcTheme');
applyTheme(saved !== 'light');   // default = dark

/* ──────────────────────────────────────────────
   RENDER
─────────────────────────────────────────────── */
function render() {
  currentEl.textContent    = formatNumber(state.current);
  expressionEl.textContent = state.expression || '\u00a0';

  // Responsive font size
  const len = state.current.length;
  currentEl.className = 'current';
  if (len > 12)     currentEl.classList.add('xsmall');
  else if (len > 8) currentEl.classList.add('small');

  // Active operator ring
  document.querySelectorAll('.btn-op').forEach(btn => {
    btn.classList.toggle(
      'active-op',
      btn.dataset.op === state.operator && state.waitingNext
    );
  });
}

function formatNumber(val) {
  if (val === 'Error') return 'Error';
  const hasTrailingDot = val.endsWith('.');
  const num = parseFloat(val);
  if (isNaN(num)) return val;
  let formatted = parseFloat(num.toPrecision(10)).toString();
  if (hasTrailingDot) formatted += '.';
  return formatted;
}

/* ──────────────────────────────────────────────
   INPUT HANDLERS
─────────────────────────────────────────────── */
function inputDigit(digit) {
  if (state.waitingNext || state.justEvaled) {
    state.current    = digit;
    state.waitingNext = false;
    state.justEvaled  = false;
  } else {
    state.current = state.current === '0' ? digit : state.current + digit;
  }
}

function inputDecimal() {
  if (state.waitingNext || state.justEvaled) {
    state.current    = '0.';
    state.waitingNext = false;
    state.justEvaled  = false;
    return;
  }
  if (!state.current.includes('.')) state.current += '.';
}

function inputOperator(op) {
  const cur = parseFloat(state.current);

  if (state.operator && state.waitingNext) {
    state.operator = op;
    updateExpression(op);
    return;
  }

  if (state.previous !== '' && !state.waitingNext) {
    const result    = calculate(parseFloat(state.previous), cur, state.operator);
    state.current   = String(result);
    state.previous  = String(result);
  } else {
    state.previous = state.current;
  }

  state.operator    = op;
  state.waitingNext = true;
  state.justEvaled  = false;
  updateExpression(op);
}

function updateExpression(op) {
  const symbols = { '+': '+', '-': '−', '*': '×', '/': '÷' };
  state.expression = `${formatNumber(state.previous)} ${symbols[op]}`;
}

function inputEquals() {
  if (!state.operator || state.justEvaled) return;
  const a      = parseFloat(state.previous);
  const b      = parseFloat(state.current);
  const result = calculate(a, b, state.operator);
  const symbols = { '+': '+', '-': '−', '*': '×', '/': '÷' };
  state.expression = `${formatNumber(state.previous)} ${symbols[state.operator]} ${formatNumber(state.current)} =`;
  state.current    = String(result);
  state.previous   = '';
  state.operator   = null;
  state.waitingNext = false;
  state.justEvaled  = true;
  if (result === 'Error') flashError();
}

function inputClear() {
  state.current    = '0';
  state.previous   = '';
  state.operator   = null;
  state.waitingNext = false;
  state.justEvaled  = false;
  state.expression  = '';
}

function inputSign() {
  if (state.current !== '0' && state.current !== 'Error') {
    state.current = state.current.startsWith('-')
      ? state.current.slice(1)
      : '-' + state.current;
  }
}

function inputPercent() {
  const n = parseFloat(state.current);
  if (!isNaN(n)) state.current = String(roundResult(n / 100));
}

function inputBackspace() {
  if (state.justEvaled || state.waitingNext) return;
  if (
    state.current.length === 1 ||
    (state.current.length === 2 && state.current.startsWith('-'))
  ) {
    state.current = '0';
  } else {
    state.current = state.current.slice(0, -1);
  }
}

/* ──────────────────────────────────────────────
   ARITHMETIC
─────────────────────────────────────────────── */
function calculate(a, b, op) {
  switch (op) {
    case '+': return roundResult(a + b);
    case '-': return roundResult(a - b);
    case '*': return roundResult(a * b);
    case '/': return b === 0 ? 'Error' : roundResult(a / b);
    default:  return b;
  }
}

function roundResult(n) {
  return parseFloat(n.toPrecision(12));
}

/* ──────────────────────────────────────────────
   VISUAL HELPERS
─────────────────────────────────────────────── */
function flashError() {
  displayEl.classList.add('error');
  setTimeout(() => displayEl.classList.remove('error'), 1200);
}

function flashBtn(selector) {
  const btn = document.querySelector(selector);
  if (!btn) return;
  btn.classList.add('kb-flash');
  setTimeout(() => btn.classList.remove('kb-flash'), 130);
}

/* Flash the keyboard hint chip */
function flashChip(label) {
  const chips = document.querySelectorAll('.key-hint span');
  chips.forEach(chip => {
    if (chip.dataset.key && chip.dataset.key.includes(label)) {
      chip.classList.add('chip-active');
      setTimeout(() => chip.classList.remove('chip-active'), 300);
    }
  });
}

/* ──────────────────────────────────────────────
   ACTION DISPATCHER
─────────────────────────────────────────────── */
function handleAction(action, extra) {
  switch (action) {
    case 'digit':    inputDigit(extra);    break;
    case 'decimal':  inputDecimal();       break;
    case 'operator': inputOperator(extra); break;
    case 'equals':   inputEquals();        break;
    case 'clear':    inputClear();         break;
    case 'sign':     inputSign();          break;
    case 'percent':  inputPercent();       break;
  }
  render();
}

/* ──────────────────────────────────────────────
   BUTTON CLICK EVENTS
─────────────────────────────────────────────── */
document.querySelector('.buttons').addEventListener('click', e => {
  const btn = e.target.closest('button');
  if (!btn) return;
  const { action, op, digit } = btn.dataset;
  if (!action) return;
  handleAction(action, op || digit);
  btn.classList.add('kb-flash');
  setTimeout(() => btn.classList.remove('kb-flash'), 100);
});

/* ──────────────────────────────────────────────
   KEYBOARD SUPPORT (full)
─────────────────────────────────────────────── */
const KEY_MAP = {
  '0':'digit:0', '1':'digit:1', '2':'digit:2', '3':'digit:3',
  '4':'digit:4', '5':'digit:5', '6':'digit:6', '7':'digit:7',
  '8':'digit:8', '9':'digit:9',
  '.':         'decimal',
  ',':         'decimal',      // numpad comma → decimal
  'Enter':     'equals',
  '=':         'equals',
  '+':         'operator:+',
  '-':         'operator:-',
  '*':         'operator:*',
  'x':         'operator:*',
  'X':         'operator:*',
  '/':         'operator:/',
  'Backspace': 'backspace',
  'Delete':    'clear',
  'Escape':    'clear',
  'c':         'clear',
  'C':         'clear',
  '%':         'percent',
  'p':         'percent',
  'P':         'percent',
  'n':         'sign',         // N = negate
  'N':         'sign',
};

/* Map keys to chip data-key labels for visual feedback */
const KEY_CHIP = {
  'Enter':'Enter','=':'Enter',
  'Backspace':'Backspace','Delete':'Backspace',
  'Escape':'Esc','c':'Esc','C':'Esc',
  '+':'+ – * /','−':'+ – * /','-':'+ – * /','*':'+ – * /','x':'+ – * /','X':'+ – * /','X':'+ – * /','/'  :'+ – * /',
  '.':'.',',':'.',
  '%':'%','p':'%','P':'%',
};

document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.altKey || e.metaKey) return;
  if (e.key === 't' || e.key === 'T') return; // handled above

  const mapped = KEY_MAP[e.key];
  if (!mapped) {
    // Digit chips
    if (e.key >= '0' && e.key <= '9') flashChip('0–9');
    return;
  }
  e.preventDefault();

  const [action, extra] = mapped.split(':');

  if (action === 'backspace') {
    inputBackspace();
    render();
    flashBtn('[data-action="clear"]');
    flashChip('Backspace');
    return;
  }

  handleAction(action, extra);

  // Flash matching button
  if (extra) {
    flashBtn(`[data-op="${extra}"]`);
    flashBtn(`[data-digit="${extra}"]`);
  } else {
    flashBtn(`[data-action="${action}"]`);
  }

  // Flash hint chip
  const chipKey = KEY_CHIP[e.key];
  if (chipKey) flashChip(chipKey);
  if (e.key >= '0' && e.key <= '9') flashChip('0–9');
});

/* ── Init ── */
render();
