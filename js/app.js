// Ekranlar, boshqaruv, ovoz va o'yin sikli.
import { Game } from './game.js';
import { LEVELS, SPEEDS, freeSpeed } from './levels.js';
import { load, save, mode, record } from './store.js';
import { prepare, draw, SIZE } from './draw.js';
import { share, shareText } from './share.js';

const $ = (id) => document.getElementById(id);
const canvas = $('board');
canvas.width = canvas.height = SIZE;
const ctx = canvas.getContext('2d');
const data = load();

let game = null;
let level = null; // null — erkin o'yin, aks holda daraja tartibi (0 dan)
let paused = false;
let last = 0, acc = 0, frame = 0;

// ---------- menyu ----------

function menu() {
  cancelAnimationFrame(frame);
  game = null;
  $('play').hidden = true;
  $('menu').hidden = false;
  const next = Math.min(data.passed, LEVELS.length - 1);
  $('levels').replaceChildren(...LEVELS.map((l, i) => {
    const b = document.createElement('button');
    const open = i <= data.passed;
    b.className = 'level' + (i < data.passed ? ' done' : i === next ? ' next' : '');
    b.disabled = !open;
    b.innerHTML = `<b>${i + 1}</b><span>${l.name}</span>`;
    b.setAttribute('aria-label', `${i + 1}-daraja, ${l.name}, ${i < data.passed ? "o'tilgan" : open ? 'ochiq' : 'yopiq'}`);
    b.onclick = () => start(i);
    return b;
  }));
  $('continue').textContent = data.passed === 0 ? "O'yinni boshlash" : data.passed < LEVELS.length ? `${next + 1}-darajani davom ettirish` : 'Oxirgi darajani qayta o\'ynash';
  $('continue').onclick = () => start(next);
  $('speed').value = data.speed;
  $('edges').value = data.edges ? '1' : '0';
  showBest();
  showSound();
}

function showBest() { $('freeBest').textContent = data.best[mode(data)] ?? 0; }

for (const id of ['speed', 'edges']) {
  $(id).onchange = () => {
    data.speed = $('speed').value;
    data.edges = $('edges').value === '1';
    save(data);
    showBest();
  };
}
$('free').onclick = () => start(null);

// ---------- o'yin ----------

function start(n) {
  level = n;
  const l = n === null ? { edges: data.edges } : LEVELS[n];
  game = new Game(l);
  prepare(game);
  paused = false;
  acc = 0;
  $('menu').hidden = true;
  $('play').hidden = false;
  $('over').hidden = true;
  $('frame').classList.toggle('open', !l.edges);
  $('title').textContent = n === null ? "Erkin o'yin" : `${n + 1}. ${l.name}`;
  $('pause').textContent = 'Pauza';
  stats();
  scrollTo(0, 0);
  canvas.focus({ preventScroll: true });
  cancelAnimationFrame(frame);
  last = performance.now();
  frame = requestAnimationFrame(loop);
}

const interval = () => (level === null ? freeSpeed(SPEEDS[data.speed], game.score) : LEVELS[level].speed);

function loop(now) {
  acc += Math.min(now - last, 250); // sahifa qotib qolsa ilon birdan uzoqqa sakramaydi
  last = now;
  while (game.state === 'playing' && acc >= interval()) {
    acc -= interval();
    react(game.step());
  }
  draw(ctx, game, game.state === 'playing' ? acc / interval() : 1, now);
  if (game.state === 'playing' && !paused) frame = requestAnimationFrame(loop);
}

function react(event) {
  if (event === 'move') return;
  stats();
  beep(event);
  if (event === 'dead' || event === 'won') finish(event === 'won');
}

function stats() {
  $('score').textContent = game.target ? `${Math.min(game.score, game.target)} / ${game.target}` : game.score;
  $('bestBox').hidden = level !== null;
  $('best').textContent = Math.max(data.best[mode(data)] ?? 0, game.score);
}

function finish(won) {
  const actions = [];
  let title, text;
  if (level === null) {
    const fresh = record(data, game.score);
    title = won ? 'Maydon to\'ldi!' : fresh ? '🏆 Yangi rekord!' : 'O\'yin tugadi';
    text = `Hisob: ${game.score}. Rekord: ${data.best[mode(data)] ?? 0}.`;
    actions.push(['Yana o\'ynash', () => start(null)]);
  } else if (won) {
    data.passed = Math.max(data.passed, level + 1);
    const more = level + 1 < LEVELS.length;
    title = more ? '🎉 Daraja o\'tildi!' : '👑 Hamma daraja o\'tildi!';
    text = more ? `Keyingisi: ${LEVELS[level + 1].name}.` : 'Endi erkin o\'yinda rekord qo\'ying.';
    const n = level;
    actions.push(more ? ['Keyingi daraja', () => start(n + 1)] : ['Erkin o\'yin', () => start(null)]);
  } else {
    title = 'Urilib ketdingiz';
    text = `Yana ${game.target - game.score} ball kerak edi.`;
    const n = level;
    actions.push(['Qayta urinish', () => start(n)]);
  }
  if (won || game.score > 0) {
    const result = shareText({ score: game.score, level: level === null ? null : LEVELS[level].name, won });
    actions.push(['Ulashish', (e) => sendResult(e.currentTarget, result)]);
  }
  save(data);
  if (!won) navigator.vibrate?.(120);
  overlay(title, text, actions);
}

async function sendResult(button, text) {
  const label = { copied: 'Nusxalandi ✓', failed: 'Bo\'lmadi' }[await share(text)];
  if (!label) return;
  button.textContent = label;
  setTimeout(() => { button.textContent = 'Ulashish'; }, 2000);
}

function overlay(title, text, actions) {
  $('overTitle').textContent = title;
  $('overText').textContent = text;
  $('overActions').replaceChildren(...[...actions, ['Menyu', menu]].map(([label, fn], i) => {
    const b = document.createElement('button');
    b.className = i ? 'ghost' : 'big';
    b.textContent = label;
    b.onclick = fn;
    return b;
  }));
  $('over').hidden = false;
  $('overActions').firstChild.focus({ preventScroll: true });
}

function pause(on = !paused) {
  if (!game || game.state !== 'playing' || on === paused) return;
  paused = on;
  $('pause').textContent = on ? 'Davom etish' : 'Pauza';
  if (on) {
    cancelAnimationFrame(frame);
    overlay('Pauza', 'Ilon kutib turibdi.', [['Davom etish', () => pause(false)]]);
  } else {
    $('over').hidden = true;
    canvas.focus({ preventScroll: true });
    last = performance.now();
    frame = requestAnimationFrame(loop);
  }
}
$('pause').onclick = () => pause();
$('back').onclick = menu;
// Qo'ng'iroq kelsa yoki boshqa oynaga o'tilsa, ilon o'zi yurib o'lib qolmaydi
document.addEventListener('visibilitychange', () => document.hidden && pause(true));
addEventListener('blur', () => pause(true));

// ---------- boshqaruv ----------

const turn = (x, y) => { if (game && !paused) game.turn(x, y); };

// e.code — tugmaning o'rni: kirill yoki boshqa klaviatura tilida ham ishlaydi
const KEYS = {
  ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0],
  KeyW: [0, -1], KeyS: [0, 1], KeyA: [-1, 0], KeyD: [1, 0],
};
document.addEventListener('keydown', (e) => {
  if (!game || game.state !== 'playing' || e.ctrlKey || e.metaKey || e.altKey) return;
  if (KEYS[e.code]) {
    e.preventDefault();
    turn(...KEYS[e.code]);
  } else if ((e.code === 'Space' || e.code === 'Escape' || e.code === 'KeyP') && !e.repeat) {
    e.preventDefault();
    pause();
  }
});

// Barmoqni ko'tarish shart emas: yo'nalish surish paytidayoq o'zgaradi
let touch = null;
$('frame').addEventListener('pointerdown', (e) => { touch = { x: e.clientX, y: e.clientY }; });
addEventListener('pointermove', (e) => {
  if (!touch) return;
  const dx = e.clientX - touch.x, dy = e.clientY - touch.y;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 22) return;
  Math.abs(dx) > Math.abs(dy) ? turn(Math.sign(dx), 0) : turn(0, Math.sign(dy));
  touch = { x: e.clientX, y: e.clientY };
});
for (const type of ['pointerup', 'pointercancel']) addEventListener(type, () => { touch = null; });

for (const b of document.querySelectorAll('.pad button')) {
  const go = () => turn(...b.dataset.d.split(',').map(Number));
  b.addEventListener('pointerdown', go); // click'dan tezroq
  b.addEventListener('click', (e) => e.detail === 0 && go()); // klaviatura va ekran o'quvchi uchun
}

// ---------- ovoz ----------

let audio = null;
const TONES = { eat: [[520, 0], [780, 0.06]], gold: [[660, 0], [880, 0.07], [1320, 0.14]], won: [[523, 0], [659, 0.12], [784, 0.24], [1047, 0.36]], dead: [[220, 0], [140, 0.14]] };
function beep(name) {
  if (!data.sound) return;
  try {
    audio ??= new AudioContext();
    audio.resume();
    for (const [hz, at] of TONES[name]) {
      const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + at;
      o.type = 'triangle';
      o.frequency.value = hz;
      g.gain.setValueAtTime(0.16, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
      o.connect(g).connect(audio.destination);
      o.start(t);
      o.stop(t + 0.17);
    }
  } catch { /* ovozsiz ham o'ynayveramiz */ }
}
function showSound() {
  for (const b of document.querySelectorAll('.sound')) {
    b.textContent = data.sound ? '🔊' : '🔇';
    b.setAttribute('aria-pressed', data.sound);
  }
}
for (const b of document.querySelectorAll('.sound')) {
  b.onclick = () => { data.sound = !data.sound; save(data); showSound(); beep('eat'); };
}

menu();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
