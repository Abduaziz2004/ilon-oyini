// Maydonni chizish. t (0..1) — ikki qadam orasidagi vaqt: ilon sakramay, silliq siljiydi.
import { N } from './game.js';

const S = 40; // bir katak, piksel
export const SIZE = N * S;

let grass; // maysa va devorlar bir marta chiziladi
export function prepare(game) {
  grass = document.createElement('canvas');
  grass.width = grass.height = SIZE;
  const x = grass.getContext('2d');
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    x.fillStyle = (i + j) % 2 ? '#7cbf4a' : '#86c954';
    x.fillRect(i * S, j * S, S, S);
  }
  for (const c of game.walls) {
    const px = (c % N) * S, py = Math.floor(c / N) * S;
    x.fillStyle = '#5b3d1f'; x.fillRect(px, py, S, S);
    x.fillStyle = '#8a6236'; x.fillRect(px + 2, py + 2, S - 4, S - 10);
    x.fillStyle = '#a47a48'; x.fillRect(px + 6, py + 8, S - 16, 3);
  }
}

export function draw(x, game, t, time) {
  x.drawImage(grass, 0, 0);
  if (game.food) apple(x, game.food, '#e2402f', 1 + Math.sin(time / 260) * 0.04);
  if (game.gold && !(game.gold.left < 12 && game.gold.left % 2)) apple(x, game.gold, '#f5b722', 1.08 + Math.sin(time / 120) * 0.08);
  snake(x, game, t, time);
}

function snake(x, g, t, time) {
  // Chetdan o'tgan joyda chiziq uzilmasligi uchun yo'lni "yoyib" chiqamiz
  const wrap = (d) => (d > 1 ? d - N : d < -1 ? d + N : d);
  const cells = [...g.snake, g.tail];
  const path = [{ ...cells[0] }];
  for (let i = 1; i < cells.length; i++) {
    const a = cells[i - 1], b = cells[i], p = path[i - 1];
    path.push({ x: p.x + wrap(b.x - a.x), y: p.y + wrap(b.y - a.y) });
  }
  const mix = (a, b) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
  const head = mix(path[1], path[0]);
  const end = path.length - 1;
  const pts = [head, ...path.slice(1, end), mix(path[end], path[end - 1])];

  const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y);
  const range = (v) => [Math.floor((Math.min(...v) - 0.5) / N), Math.floor((Math.max(...v) + 1.5) / N)];
  const [x0, x1] = range(xs), [y0, y1] = range(ys);
  for (let kx = x0; kx <= x1; kx++) for (let ky = y0; ky <= y1; ky++) {
    x.save();
    x.translate(-kx * SIZE + S / 2, -ky * SIZE + S / 2);
    body(x, pts, g.state === 'dead');
    face(x, head, g, time);
    x.restore();
  }
}

function body(x, pts, dead) {
  x.lineCap = 'round';
  for (const [grow, shade] of [[4, -16], [0, 0]]) { // avval to'q hoshiya, keyin tana
    for (let i = pts.length - 1; i > 0; i--) {
      const k = i / pts.length;
      x.strokeStyle = dead ? (shade ? '#5a4e3e' : '#8a7a63') : `hsl(${205 - k * 20} 70% ${40 + k * 14 + shade}%)`;
      x.lineWidth = S * (0.8 - k * 0.3) + grow; // dumga qarab ingichkalashadi
      x.beginPath();
      x.moveTo(pts[i].x * S, pts[i].y * S);
      x.lineTo(pts[i - 1].x * S, pts[i - 1].y * S);
      x.stroke();
    }
  }
}

function face(x, head, g, time) {
  x.save();
  x.translate(head.x * S, head.y * S);
  x.rotate(Math.atan2(g.dir.y, g.dir.x));
  const dead = g.state === 'dead';
  if (!dead && time % 1400 < 320) { // til
    x.strokeStyle = '#d8263b'; x.lineWidth = 3;
    x.beginPath(); x.moveTo(S * 0.4, 0); x.lineTo(S * 0.68, 0);
    x.lineTo(S * 0.8, -S * 0.1); x.moveTo(S * 0.68, 0); x.lineTo(S * 0.8, S * 0.1); x.stroke();
  }
  for (const s of [-1, 1]) {
    dot(x, S * 0.1, s * S * 0.2, S * 0.15, '#fff');
    if (dead) {
      x.strokeStyle = '#2b2414'; x.lineWidth = 3;
      x.beginPath();
      x.moveTo(S * 0.02, s * S * 0.2 - S * 0.08); x.lineTo(S * 0.18, s * S * 0.2 + S * 0.08);
      x.moveTo(S * 0.18, s * S * 0.2 - S * 0.08); x.lineTo(S * 0.02, s * S * 0.2 + S * 0.08);
      x.stroke();
    } else dot(x, S * 0.15, s * S * 0.2, S * 0.075, '#111');
  }
  x.restore();
}

function dot(x, cx, cy, r, color) {
  x.fillStyle = color; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill();
}

function apple(x, p, color, scale) {
  x.save();
  x.translate(p.x * S + S / 2, p.y * S + S / 2 + 2);
  x.scale(scale, scale);
  dot(x, -S * 0.13, 0, S * 0.3, color); dot(x, S * 0.13, 0, S * 0.3, color);
  dot(x, -S * 0.18, -S * 0.1, S * 0.08, 'rgba(255,255,255,.5)');
  x.strokeStyle = '#5b3d1f'; x.lineWidth = 3.5;
  x.beginPath(); x.moveTo(0, -S * 0.22); x.lineTo(S * 0.05, -S * 0.42); x.stroke();
  x.fillStyle = '#3f8f2a'; x.beginPath(); x.ellipse(S * 0.16, -S * 0.36, S * 0.12, S * 0.06, -0.5, 0, 7); x.fill();
  x.restore();
}
