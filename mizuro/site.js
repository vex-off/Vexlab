'use strict';
const $ = selector => document.querySelector(selector);
const $$ = selector => document.querySelectorAll(selector);

const landscape = $('.landscape');
let inView = true;
function pauseFlight() {
  landscape.classList.toggle('paused', !inView || document.hidden);
}
document.addEventListener('visibilitychange', pauseFlight);
new IntersectionObserver(([entry]) => {
  inView = entry.isIntersecting;
  pauseFlight();
}).observe(landscape);

const theme = $('.theme');
theme.onclick = () => {
  const night = document.documentElement.classList.toggle('night');
  theme.setAttribute('aria-pressed', night);
  theme.title = night ? 'Mode jour' : 'Mode nuit';
  theme.querySelector('use').setAttribute('href', night ? '#sun' : '#moon');
  $('meta[name="theme-color"]').content = night ? '#213561' : '#82c6fc';
};

for (const button of $$('[data-view]')) {
  button.onclick = () => {
    $('.projects').dataset.mode = button.dataset.view;
    for (const item of $$('[data-view]')) item.setAttribute('aria-pressed', item === button);
  };
}

let copyTimeout;
$('#copy-mail').onclick = async () => {
  const status = $('.address [role="status"]');
  const link = $('.address a');
  try {
    await navigator.clipboard.writeText(link.textContent);
    status.textContent = 'Adresse copiée';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(link);
    const selection = getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    status.textContent = 'Adresse sélectionnée. Copie manuelle.';
  }
  clearTimeout(copyTimeout);
  copyTimeout = setTimeout(() => status.textContent = '', 3500);
};

// Les trois ateliers restent en mémoire uniquement le temps de la visite.
const dialog = $('dialog');
const demo = $('.demo');
const workshops = { pixel: drawPixels, beat: makeBeat, focus: startTimer };
let onClose;
for (const button of $$('.project')) {
  button.onclick = () => {
    const name = button.dataset.demo;
    $('#demo-title').textContent = button.querySelector('strong').textContent;
    demo.replaceChildren($('#' + name).content.cloneNode(true));
    dialog.dataset.name = name;
    onClose = workshops[name]();
    dialog.showModal();
  };
}
$('#close-demo').onclick = () => dialog.close();
dialog.onclick = event => {
  if (event.target !== dialog) return;
  const r = dialog.getBoundingClientRect();
  if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
};
dialog.onclose = () => {
  onClose?.();
  demo.replaceChildren();
};

const colors = ['#17243d','#fffdf3','#ff585f','#ffb43e','#ffe17b','#42ba8d','#438fff','#ff9fb7',''];
const names = ['Encre','Blanc','Rouge','Orange','Jaune','Vert','Bleu','Rose','Gomme'];
let drawing = Array(256).fill(8);
const historyStack = [];
let color = 6;
[
  '  000   000  ',
  ' 02220 02220 ',
  '0221120222220',
  '0212222222220',
  '0222222222220',
  ' 02222222220 ',
  '  022222220  ',
  '   0222220   ',
  '    02220    ',
  '     020     ',
  '      0      '
].forEach((row, y) => [...row].forEach((dot, x) => {
  if (dot !== ' ') drawing[(y + 3) * 16 + x + 2] = Number(dot);
}));

function drawPixels() {
  const canvas = $('canvas');
  const context = canvas.getContext('2d');
  const undo = $('#undo');
  function render() {
    context.clearRect(0, 0, 16, 16);
    drawing.forEach((value, i) => {
      if (!colors[value]) return;
      context.fillStyle = colors[value];
      context.fillRect(i % 16, Math.floor(i / 16), 1, 1);
    });
    undo.disabled = !historyStack.length;
    $('#clear').disabled = drawing.every(value => value === 8);
    $('#export').href = canvas.toDataURL();
  }
  function remember() {
    if (historyStack.length >= 50) historyStack.shift();
    historyStack.push([...drawing]);
  }
  names.forEach((name, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.title = name;
    b.setAttribute('aria-label', name);
    b.setAttribute('aria-pressed', i === color);
    b.style.backgroundColor = colors[i];
    b.onclick = () => {
      color = i;
      for (const swatch of $$('.palette button')) swatch.setAttribute('aria-pressed', b === swatch);
    };
    $('.palette').append(b);
  });
  undo.onclick = () => { drawing = historyStack.pop(); render(); };
  $('#clear').onclick = () => { remember(); drawing.fill(8); render(); };
  let x = 0, y = 0;
  let previous;
  function paint(e) {
    const bounds = canvas.getBoundingClientRect();
    const clamp = n => Math.max(0, Math.min(15, Math.floor(n)));
    x = clamp((e.clientX - bounds.left) * 16 / bounds.width);
    y = clamp((e.clientY - bounds.top) * 16 / bounds.height);
    const [a, b] = previous || [x, y];
    const distance = Math.max(1, Math.abs(x - a), Math.abs(y - b));
    for (let i = 0; i <= distance; i++) {
      drawing[Math.round(b + (y - b) * i / distance) * 16 + Math.round(a + (x - a) * i / distance)] = color;
    }
    previous = [x, y];
    render();
  }
  canvas.onpointerdown = e => {
    if (!e.isPrimary || e.button !== 0) return;
    canvas.setPointerCapture(e.pointerId);
    previous = null;
    remember();
    paint(e);
  };
  canvas.onpointermove = e => { if (canvas.hasPointerCapture(e.pointerId)) paint(e); };
  canvas.onkeydown = e => {
    if (!['ArrowLeft','ArrowUp','ArrowDown','ArrowRight',' ','Enter'].includes(e.key)) return;
    e.preventDefault();
    if (e.key === ' ' || e.key === 'Enter') {
      remember(); drawing[y * 16 + x] = color; render();
    }
    x = (x + (e.key === 'ArrowRight') - (e.key === 'ArrowLeft') + 16) % 16;
    y = (y + (e.key === 'ArrowDown') - (e.key === 'ArrowUp') + 16) % 16;
    position();
  };
  function position() { $('.cell').style.transform = 'translate(' + 100*x + '%, ' + 100*y + '%)'; }
  canvas.onfocus = position;
  render();
}

const patterns = [0b00010001, 0b01000100, 0b10101010, 0b00011001];
let bpm = 108;
function makeBeat() {
  const rows = ['Kick', 'Clap', 'Hi-hat', 'Basse'];
  const play = $('#play');
  const input = $('.tempo input');
  let context, tick, step = 0;
  const buttons = [];
  rows.forEach((name, track) => {
    const label = document.createElement('span');
    label.textContent = name;
    $('.sequencer').append(label);
    for (let i = 0; i < 8; i++) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'track-' + track;
      button.setAttribute('aria-label', name + ', pas ' + (i + 1));
      button.setAttribute('aria-pressed', Boolean(patterns[track] & (1 << i)));
      button.onclick = () => {
        patterns[track] ^= 1 << i;
        button.setAttribute('aria-pressed', Boolean(patterns[track] & (1 << i)));
      };
      buttons.push(button);
      $('.sequencer').append(button);
    }
  });
  input.value = bpm;
  input.oninput = () => { bpm = Number(input.value); $('.tempo output').value = bpm + ' BPM'; };
  input.oninput();
  function hit(track) {
    const now = context.currentTime;
    const gain = context.createGain();
    let source;
    const length = [.22,.11,.055,.21][track];
    if (track === 1 || track === 2) {
      const noise = context.createBuffer(1, Math.ceil(length * context.sampleRate), context.sampleRate);
      const data = noise.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      source = context.createBufferSource();
      source.buffer = noise;
      const filter = context.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.value = track === 1 ? 900 : 6500;
      source.connect(filter).connect(gain);
    } else {
      source = context.createOscillator();
      if (track === 0) {
        source.frequency.setValueAtTime(150, now);
        source.frequency.exponentialRampToValueAtTime(45, now + .11);
      } else {
        source.type = 'triangle';
        source.frequency.value = [110,110,130.81,164.81,146.83,110,98,82.41][step];
      }
      source.connect(gain);
    }
    gain.gain.setValueAtTime([.4,.22,.13,.25][track], now);
    gain.gain.exponentialRampToValueAtTime(.0001, now + length);
    gain.connect(context.destination);
    source.start(now);
    source.stop(now + length);
  }
  function advance() {
    buttons.forEach((button, i) => button.classList.toggle('playing', i % 8 === step));
    patterns.forEach((bits, track) => { if (bits & (1 << step)) hit(track); });
    step = (step + 1) % 8;
    tick = setTimeout(advance, 30000 / bpm);
  }
  function stop() {
    clearTimeout(tick);
    context?.close();
    context = null;
    step = 0;
    play.textContent = 'Lecture';
    buttons.forEach(b => b.classList.remove('playing'));
  }
  play.onclick = async () => {
    if (context) return stop();
    try {
      context = new AudioContext();
      const session = context;
      await session.resume();
      if (session !== context) return;
      play.textContent = 'Stop';
      $('.demo [role=status]').textContent = '';
      advance();
    } catch {
      stop();
      if (play.isConnected) $('.demo [role=status]').textContent = 'Audio indisponible dans ce navigateur.';
    }
  };
  $('#reset-beat').onclick = () => {
    patterns.fill(0);
    buttons.forEach(b => b.setAttribute('aria-pressed', 'false'));
  };
  return stop;
}

const timer = { minutes:25, remaining:1500000, until:0 };
const timerTitle = $('[data-demo="focus"] small');
function updateClock() {
  if (timer.until) {
    timer.remaining = Math.max(0, timer.until - Date.now());
    if (!timer.remaining) {
      timer.until = 0;
      clearInterval(timer.ticker);
    }
  }
  const time = Math.ceil(timer.remaining / 1000);
  const label = String(Math.floor(time / 60)).padStart(2, '0') + ':' + String(time % 60).padStart(2, '0');
  timerTitle.textContent = !time ? 'Terminé' : timer.until ? label : 'Démo · Minuteur';
  if (!$('.clock')) return;
  $('.clock').textContent = label;
  $('.demo [role=status]').textContent = !time ? 'Terminé' : '';
  $('#start').textContent = timer.until ? 'Pause' : timer.remaining < timer.minutes * 60000 && time ? 'Reprendre' : 'Démarrer';
  for (const b of $$('[data-duration]')) b.setAttribute('aria-pressed', Number(b.dataset.duration) === timer.minutes);
}
function startTimer() {
  function reset() {
    clearInterval(timer.ticker);
    timer.until = 0;
    timer.remaining = timer.minutes * 60000;
    updateClock();
  }
  $('#start').onclick = () => {
    if (timer.until) {
      updateClock();
      timer.until = 0;
      clearInterval(timer.ticker);
    } else {
      if (!timer.remaining) reset();
      timer.until = Date.now() + timer.remaining;
      timer.ticker = setInterval(updateClock, 250);
    }
    updateClock();
  };
  $('#reset').onclick = reset;
  for (const b of $$('[data-duration]')) b.onclick = () => { timer.minutes = Number(b.dataset.duration); reset(); };
  updateClock();
}

const demoFromStudio = new URLSearchParams(location.search).get('demo');
if (['pixel','beat','focus'].includes(demoFromStudio)) {
  document.querySelector('[data-demo="' + demoFromStudio + '"]').click();
}
