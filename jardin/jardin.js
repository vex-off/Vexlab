'use strict';
const $ = selector => document.querySelector(selector);
const scene = $('#scene');
const pool = $('#pool');
const cat = $('#cat');
const keys = $('#keys');
const intro = $('.intro');
const portrait = matchMedia('(max-aspect-ratio: 9/10)');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let messageTimer, petTimer;

function notify(message) {
  $('#message').textContent = message;
  clearTimeout(messageTimer);
  messageTimer = setTimeout(() => { $('#message').textContent = ''; }, 2500);
}

function show(view) {
  const previous = scene.dataset.view;
  scene.dataset.view = view;
  intro.hidden = view !== 'home';
  $('#play').hidden = keys.hidden = view !== 'play';
  $('#plant').hidden = view !== 'plant';
  $('#garden').hidden = view === 'play';
  pool.setAttribute('aria-label', view === 'plant' ? 'Bassin de plantation, position réglable avec les flèches' : 'Faire des ronds dans l’eau');
  $('#message').textContent = '';
  stopGame();
  choosePlant(selection);
  if (view === 'home') {
    $('[data-go="' + previous + '"]').focus({preventScroll:true});
  } else {
    $('#' + view + ' h2').focus({preventScroll:true});
  }
}

$('[data-go="plant"]').onclick = () => show('plant');
$('[data-go="play"]').onclick = () => show('play');
document.querySelectorAll('.back').forEach(button => button.onclick = () => show('home'));
$('#help').onclick = () => {
  if (phase === 'listen') pauseSequence();
  $('#guide').showModal();
};

document.querySelectorAll('dialog').forEach(dialog => {
  dialog.querySelector('.dismiss').onclick = () => dialog.close();
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
});

const ambient = $('#ambient');
let ambienceOn = false;
ambient.onclick = () => {
  const requested = !ambienceOn;
  ambienceOn = soundscape.ambience(requested);
  ambient.setAttribute('aria-pressed', ambienceOn);
  ambient.querySelector('use').setAttribute('href', ambienceOn ? '#sound' : '#mute');
  ambient.title = ambienceOn ? 'Couper l’ambiance sonore' : 'Activer l’ambiance sonore';
  if (requested && !ambienceOn) notify('Le son est indisponible sur ce navigateur.');
};

const full = $('#full');
full.hidden = !document.fullscreenEnabled;
full.onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    notify('Plein écran indisponible.');
  }
};
document.addEventListener('fullscreenchange', () => {
  full.title = document.fullscreenElement ? 'Quitter le plein écran' : 'Plein écran';
  full.setAttribute('aria-label', full.title);
  full.querySelector('use').setAttribute('href', document.fullscreenElement ? '#shrink' : '#expand');
});

cat.onclick = () => {
  clearTimeout(petTimer);
  cat.classList.remove('petted');
  void cat.offsetWidth;
  cat.classList.add('petted');
  cat.setAttribute('aria-label', 'Mousse ferme les yeux. Le caresser encore');
  petTimer = setTimeout(() => {
    cat.classList.remove('petted');
    cat.setAttribute('aria-label', 'Caresser Mousse, le chat');
  }, 1550);
};

window.addEventListener('resize', () => $('#ripples').replaceChildren());
function ripple(x, y, rings = 3) {
  for (let i = 0; i < (reduced.matches ? 1 : rings); i++) {
    const ring = document.createElement('i');
    ring.style.left = x + 'px';
    ring.style.top = y + 'px';
    ring.style.animationDelay = i * .29 + 's';
    $('#ripples').append(ring);
    setTimeout(() => ring.remove(), reduced.matches ? 450 : 2700 + i * 300);
  }
}

// Still, separate layers of light leave the painted background intact.
for (let i = 0; i < 48; i++) {
  const dot = document.createElement('i');
  const onWater = i < 22;
  if (onWater) dot.className = 'glint';
  else dot.style.width = dot.style.height = (1 + Math.random() * 2.8) + 'px';
  dot.style.left = (onWater ? 8 + Math.random() * 46 : 35 + Math.random() * 62) + '%';
  dot.style.top = (onWater ? 71.5 + Math.random() * 25 : 41 + Math.random() * 30) + '%';
  dot.style.animationDuration = (5 + Math.random() * 8) + 's';
  dot.style.animationDelay = -Math.random() * 12 + 's';
  $('#light').append(dot);
}
setInterval(() => {
  if (reduced.matches || document.hidden || scene.dataset.view !== 'home' || $('dialog[open]')) return;
  ripple(innerWidth * (.23 + Math.random() * .28), innerHeight * (.75 + Math.random() * .18), 2);
}, 5600);

// Water plants share the same illustrations in the picker and in the pond.
const leaf = '<path fill="#355331" d="M7 68C-5 59 20 53 39 56S66 65 56 70Q39 78 7 68Z"/><path fill="#879443" d="M5 65C-2 57 21 52 39 54S65 63 55 68Q47 72 33 72L30 62L27 71Q11 70 5 65Z"/><path fill="#a3ac55" d="M5 65C-2 57 21 52 39 54Q19 55 5 65Z"/><path fill="#425e35" d="M47 61C66 51 98 57 97 64Q94 72 66 70L69 63L61 70Q39 68 47 61Z"/><path fill="#80964a" d="M45 60Q66 50 89 57Q103 61 91 65Q79 70 65 68L72 61L60 68Q39 66 45 60Z"/><path stroke="#d4d981" stroke-width=".8" fill="none" d="M10 60L30 62L24 55M13 68L30 62L37 54M59 56L72 61L88 58M72 61L91 65"/>';
function blossom(pink) {
  const [base, mid, light, edge] = pink ? ['#a34348','#de7978','#ffccc0','#fff0d6'] : ['#a8a974','#e4dda9','#fff8db','#fffef2'];
  let petals = '';
  for (const [angle, size, color] of [
    [-65,1,base],[62,1,base],[-31,1,mid],[27,1,mid],[0,1.05,light],
    [-76,.97,mid],[75,.97,light],[-43,.89,light],[42,.89,edge],[-18,.73,edge],[15,.69,light]
  ]) {
    petals += '<g transform="rotate(' + angle + ') scale(' + size + ')"><path d="M0 0Q-13-7 0-28Q11-13 0 0" fill="' + color + '"/><path d="M0 0Q4-8 0-24Q8-9 0 0" fill="' + base + '" opacity=".23"/></g>';
  }
  return '<g transform="translate(49 ' + (pink ? 40 : 61) + ')">' + petals +
    '<ellipse cy="-6" rx="8" ry="3.8" fill="#c88928"/><ellipse cy="-7.5" rx="6" ry="2.7" fill="#ffda59"/><path d="M0 0Q-12 3-21-9Q-9-10 0-4Q8-12 21-10Q13 1 0 0" fill="' + light + '"/><path d="M0 1Q-7-2 0-10Q7-6 0 1" fill="' + edge + '"/></g>';
}

const plants = [
  ['Nénuphar', leaf + blossom(false)],
  ['Lotus', leaf + '<path d="M48 62Q52 42 48 34M63 61Q72 45 79 42" stroke="#517838" stroke-width="2.2" fill="none"/><path d="M65 47Q64 36 83 36Q101 35 92 44L82 43Q77 50 65 47Z" fill="#698c47"/><path d="M64 46Q75 40 95 39Q75 31 64 46Z" fill="#9eac57"/>' + blossom(true)],
  ['Roseaux', '<ellipse cx="50" cy="66" rx="36" ry="3.6" fill="#345139" opacity=".53"/><path d="M38 66Q30 39 11 28Q24 31 40 59Q36 34 27 9Q41 29 43 59Q44 39 58 22Q47 46 48 62Q55 31 84 23Q63 34 55 61Q71 46 90 44Q68 51 63 66Z" fill="#465f31"/><path d="M26 66Q21 55 9 44Q24 50 31 62Q31 51 24 36Q38 49 37 63Q44 44 43 23Q49 39 44 62Q55 36 75 28Q55 45 52 66Q72 37 93 37Q64 51 62 66Z" fill="#8a9b45"/><path d="M48 66L41 18M52 67L62 13M62 65L74 33" stroke="#726532" stroke-width="1.7"/><path d="M40 23L38 8M60 19L63 4M73 36L78 23" stroke="#804724" stroke-width="5.6" stroke-linecap="round"/><path d="M39 22L37 8M59 18L62 4M72 35L77 23" stroke="#cb8540" stroke-width="1.5"/><path fill="#b3bf62" d="M21 66Q54 62 76 66L60 68Z"/>']
];
function specimen(kind) {
  return '<svg class="botanical" aria-hidden="true" viewBox="0 0 100 80">' + plants[kind][1] + '</svg>';
}

const storageKey = 'saule.plantes.v1';
const undo = $('#undoPlant');
const erase = $('#erase');
const garden = $('#garden');
const tip = $('#gardenTip');
const maxPlants = 36;
let collection = [];
let previousBeds = [];
let selection = 0;
let removing = false;

try {
  const saved = JSON.parse(localStorage.getItem(storageKey));
  if (Array.isArray(saved)) {
    collection = saved.slice(0, maxPlants).filter(p => p &&
      Number.isInteger(p.kind) && p.kind >= 0 && p.kind < plants.length &&
      Number.isFinite(p.x) && p.x >= 0 && p.x <= 1 &&
      Number.isFinite(p.y) && p.y >= 0 && p.y <= 1);
  }
} catch { /* Storage is optional when opened from a file or in private mode. */ }

function choosePlant(i, remove = false) {
  selection = i;
  removing = remove && collection.length > 0;
  erase.setAttribute('aria-pressed', removing);
  garden.dataset.removing = removing;
  document.querySelectorAll('.seeds button').forEach((button, idx) =>
    button.setAttribute('aria-pressed', !removing && idx === i));
  tip.textContent = removing ? 'Touche une plante pour la retirer.' : '';
}

plants.forEach(([name], i) => {
  const button = document.createElement('button');
  button.innerHTML = specimen(i) + name;
  button.onclick = () => choosePlant(i);
  $('.seeds').append(button);
});
erase.onclick = () => choosePlant(selection, !removing);
undo.onclick = () => {
  collection = previousBeds.pop();
  refresh();
  choosePlant(selection);
  tip.textContent = 'Dernier geste annulé.';
};

// The two paintings have different shorelines. Keep everything on water on rotation.
function position(x, y) {
  if (portrait.matches) {
    if (x > .525) y = Math.max(y, .37 + (x - .525) * .46);
    if (y > .7) x = Math.min(1.37 - y * .74, Math.max(x, .12 + (y - .7) * .55));
  }
  if (!portrait.matches && y > .48) x = Math.max(x, .12 + (y - .48) * .29);
  return {x, y};
}
function drawPlants(fresh = false) {
  garden.replaceChildren();
  collection.forEach((p, index) => {
    const item = document.createElement('div');
    item.className = 'plant' + (fresh && index === collection.length - 1 ? ' new' : '');
    const {x, y} = position(p.x, p.y);
    item.style.left = x * 100 + '%';
    item.style.top = y * 100 + '%';
    item.style.setProperty('--size', .69 + .52 * y);
    item.style.zIndex = Math.round(100 * y);
    item.innerHTML = specimen(p.kind);
    item.onclick = event => {
      if (!removing) return;
      ripple(event.clientX, event.clientY);
      plantAt(x, y, index);
    };
    garden.append(item);
  });
  undo.disabled = !previousBeds.length;
  erase.disabled = !collection.length;
}
function refresh(fresh) {
  drawPlants(fresh);
  try { localStorage.setItem(storageKey, JSON.stringify(collection)); }
  catch { notify('Stockage indisponible. Ce jardin reste visible jusqu’à la fermeture.'); }
}
portrait.addEventListener('change', () => { drawPlants(); moveTarget(); });
drawPlants();
choosePlant(0);

function plantAt(x, y, hit) {
  const next = collection.slice();
  if (removing) {
    const rect = pool.getBoundingClientRect();
    let closest = hit ?? -1;
    let distance = hit === undefined ? Math.max(34, innerWidth * .046) : -1;
    collection.forEach((p, i) => {
      const anchor = position(p.x, p.y);
      const dx = (anchor.x - x) * rect.width;
      const dy = (anchor.y - y) * rect.height;
      const measured = Math.hypot(dx, dy * .77);
      if (measured <= distance) { distance = measured; closest = i; }
    });
    if (closest === -1) { tip.textContent = 'Vise le pied de la plante.'; return; }
    next.splice(closest, 1);
    tip.textContent = 'Plante retirée.';
  } else {
    if (collection.length >= maxPlants) {
      tip.textContent = 'Le bassin est plein. Retire une plante pour faire de la place.';
      return;
    }
    next.push({kind:selection, ...position(Math.min(.94, Math.max(.065, x)), Math.min(.925, Math.max(.08, y)))});
    tip.textContent = plants[selection][0] + (selection === 2 ? ' plantés.' : ' planté.');
  }
  previousBeds.push(collection);
  if (previousBeds.length > 60) previousBeds.shift();
  collection = next;
  refresh(!removing);
  if (collection.length === 0) choosePlant(selection);
}

const cursor = {x:.5, y:.45};
function moveTarget() {
  const {x, y} = position(cursor.x, cursor.y);
  $('#target').style.left = x * 100 + '%';
  $('#target').style.top = y * 100 + '%';
}
pool.onkeydown = event => {
  const arrows = { ArrowLeft:[-.05,0], ArrowRight:[.05,0], ArrowUp:[0,-.08], ArrowDown:[0,.08] };
  const change = arrows[event.key];
  if (!change) return;
  event.preventDefault();
  cursor.x = Math.min(.94, Math.max(.07, cursor.x + change[0]));
  cursor.y = Math.min(.92, Math.max(.08, cursor.y + change[1]));
  moveTarget();
};
pool.onclick = event => {
  const rect = pool.getBoundingClientRect();
  const point = event.detail ? {x:(event.clientX - rect.x)/rect.width, y:(event.clientY - rect.y)/rect.height} :
    position(cursor.x, cursor.y);
  ripple(rect.x + rect.width * point.x, rect.y + rect.height * point.y);
  if (scene.dataset.view === 'plant') plantAt(point.x, point.y);
  if (ambienceOn && scene.dataset.view !== 'play') soundscape.note(Math.min(4, Math.floor(point.x * 5)), .42);
};


// Memory and free play use the same five notes and the same visual feedback.
const challenge = $('#challenge');
const replay = $('#repeat');
const free = $('#free');
const cue = $('#cue');
const welcome = cue.textContent;
const notes = ['Do', 'Ré', 'Mi', 'Sol', 'La'];
const locations = [
  [14, 80, 11, 80], [26, 86, 28, 87], [38, 78, 44, 80],
  [50, 86, 61, 89], [62, 79, 81, 89.5]
];
const pad = '<svg class="pad" aria-hidden="true" viewBox="0 0 152 85"><path fill="#263e2b" d="M75 41L105 7C147 14 164 44 139 62C102 89 17 80 6 49C-7 17 48-1 94 6Z"/><path fill="#4a693c" d="M75 39L105 5C147 11 163 39 139 57C103 85 15 74 5 45C-6 14 48-3 94 4Z"/><path fill="#81924a" d="M93 4Q14-5 4 35Q13 10 69 6Z M105 5Q154 14 149 42Q148 17 101 10Z"/><path d="M16 21L52 33M9 49L45 44M31 62L51 52M129 18L100 30M140 47L107 43M110 65L95 54M64 70L70 56" stroke="#adbd6b" stroke-width="1.25" opacity=".58" fill="none"/></svg>';
const buttons = notes.map((name, i) => {
  const button = document.createElement('button');
  const [x,y,mx,my] = locations[i];
  button.style.cssText = '--x:' + x + '%;--y:' + y + '%;--mx:' + mx + '%;--my:' + my + '%';
  button.className = 'key';
  button.setAttribute('aria-label', name + ', touche ' + (i + 1));
  button.setAttribute('aria-keyshortcuts', i + 1);
  button.innerHTML = pad + name;
  button.onclick = () => playNote(i);
  keys.append(button);
  return button;
});

let phase = 'free';
let sequence = [];
let step = 0;
let sequenceTimer;
const lights = new Map();

function strike(i) {
  const key = buttons[i];
  const rect = key.getBoundingClientRect();
  ripple(rect.x + rect.width * .5, rect.y + rect.height * .5, 2);
  soundscape.note(i);
  clearTimeout(lights.get(key));
  key.classList.add('shine');
  lights.set(key, setTimeout(() => key.classList.remove('shine'), 470));
}
function cancelSequence() {
  clearTimeout(sequenceTimer);
  for (const [key, timer] of lights) {
    clearTimeout(timer);
    key.classList.remove('shine');
  }
  lights.clear();
}
function stopGame() {
  cancelSequence();
  phase = 'free';
  sequence = [];
  challenge.hidden = false;
  replay.hidden = free.hidden = true;
  challenge.textContent = 'Jouer de mémoire';
  cue.textContent = welcome;
}
function pauseSequence() {
  cancelSequence();
  phase = 'paused';
  cue.textContent = 'Mélodie en pause. Réécoute-la pour reprendre.';
  replay.hidden = false;
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden && phase === 'listen') pauseSequence();
});

function listen() {
  cancelSequence();
  if (!soundscape.enable()) notify('Suis les lumières, le son est indisponible.');
  phase = 'listen';
  challenge.hidden = replay.hidden = true;
  free.hidden = false;
  step = 0;
  let index = 0;
  cue.textContent = 'Observe les nénuphars et écoute la mélodie.';
  function next() {
    if (index === sequence.length) {
      phase = 'answer';
      cue.textContent = 'À toi de rejouer les ' + sequence.length + ' notes dans l’ordre.';
      replay.hidden = false;
      return;
    }
    const i = sequence[index++];
    strike(i);
    cue.textContent = 'Écoute · ' + index + ' / ' + sequence.length + ' · ' + notes[i];
    sequenceTimer = setTimeout(next, 810);
  }
  sequenceTimer = setTimeout(next, 520);
}
function playNote(i) {
  if (phase !== 'free' && phase !== 'answer') return;
  strike(i);
  if (phase === 'free') return;
  if (sequence[step] !== i) {
    phase = 'mistake';
    cue.textContent = 'Tu as joué ' + notes[i].toLowerCase() + '. Il fallait ' + notes[sequence[step]].toLowerCase() + '. Réécoute la mélodie pour réessayer.';
    return;
  }
  step++;
  cue.textContent = 'À toi · ' + step + ' / ' + sequence.length + ' · ' + notes[i];
  if (step < sequence.length) return;
  const finished = step === 7;
  phase = finished ? 'won' : 'next';
  cue.textContent = finished ? 'Sept notes dans l’ordre. Tu as réussi les cinq mélodies !' :
    'Bien joué ! La prochaine mélodie aura ' + (step + 1) + ' notes.';
  challenge.textContent = finished ? 'Rejouer' : 'Note suivante';
  challenge.hidden = false;
  replay.hidden = true;
}
challenge.onclick = () => {
  if (phase !== 'next') sequence = [];
  const length = Math.max(3, sequence.length + 1);
  while (sequence.length < length) {
    const next = Math.floor(Math.random() * notes.length);
    if (next !== sequence.at(-1)) sequence.push(next);
  }
  listen();
};
replay.onclick = listen;
free.onclick = stopGame;

document.addEventListener('keydown', event => {
  if (event.altKey || event.metaKey || event.ctrlKey || $('dialog[open]')) return;
  const view = scene.dataset.view;
  if (event.key === 'Escape' && view !== 'home') {
    show('home');
    return;
  }
  if (view === 'play' && /^(Digit|Numpad)[1-5]$/.test(event.code)) {
    event.preventDefault();
    if (!event.repeat) playNote(Number(event.code.at(-1)) - 1);
  }
});
