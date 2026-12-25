import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game, N, key } from '../js/game.js';
import { LEVELS, SPEEDS, freeSpeed } from '../js/levels.js';
import { load, save, record } from '../js/store.js';

const game = (o) => new Game({ random: () => 0, ...o }); // olma doim birinchi bo'sh katakda
const put = (g, x, y) => { g.food = { x, y }; };
const memory = (init = {}) => ({ data: { ...init }, getItem(k) { return this.data[k] ?? null; }, setItem(k, v) { this.data[k] = v; } });

test('olma yeyilganda ilon bittaga uzayadi', () => {
  const g = game();
  put(g, 9, 10);
  assert.equal(g.step(), 'eat');
  assert.deepEqual([g.score, g.snake.length], [1, 4]);
  assert.equal(g.step(), 'move');
  assert.equal(g.snake.length, 4);
});

test('oltin olma 5 ball beradi, ilon asta uzayadi, muddati tugasa yo\'qoladi', () => {
  const g = game();
  g.gold = { x: 9, y: 10, left: 40 };
  assert.equal(g.step(), 'gold');
  g.step(); g.step(); g.step();
  assert.deepEqual([g.score, g.snake.length, g.gold], [5, 6, null]);
  g.gold = { x: 0, y: 5, left: 1 };
  g.step();
  assert.equal(g.gold, null);
});

test('chetdagi devor: bor bo\'lsa o\'yin tugaydi, yo\'q bo\'lsa narigi tomondan chiqadi', () => {
  const a = game(), b = game({ edges: false });
  for (let i = 0; i < 11; i++) { a.step(); b.step(); }
  assert.equal(a.snake[0].x, N - 1);
  assert.equal(a.step(), 'dead');
  assert.equal(b.step(), 'move');
  assert.deepEqual(b.snake[0], { x: 0, y: 10 });
});

test('orqaga burilib bo\'lmaydi, tez bosilgan ikki burilish yo\'qolmaydi', () => {
  const g = game();
  assert.equal(g.turn(-1, 0), false);
  assert.equal(g.turn(0, -1), true);
  assert.equal(g.turn(0, 1), false);
  assert.equal(g.turn(-1, 0), true);
  g.step(); g.step();
  assert.deepEqual(g.snake[0], { x: 7, y: 9 });
  assert.equal(g.state, 'playing');
});

test('dumi bo\'shatayotgan katakka kirish mumkin, uzayayotganda mumkin emas', () => {
  const square = [{ x: 5, y: 5 }, { x: 5, y: 6 }, { x: 6, y: 6 }, { x: 6, y: 5 }];
  const g = game();
  g.snake = square.map((p) => ({ ...p })); g.dir = { x: 0, y: -1 }; g.turn(1, 0);
  assert.equal(g.step(), 'move');
  const h = game();
  h.snake = square.map((p) => ({ ...p })); h.dir = { x: 0, y: -1 }; h.turn(1, 0); h.grow = 1;
  assert.equal(h.step(), 'dead');
  assert.equal(h.step(), 'dead', 'tugagan o\'yin davom etmaydi');
});

test('ichki devorga urilsa tugaydi, kerakli ballda yutadi', () => {
  const g = game({ walls: [[10, 10, 1, 1]] });
  g.step();
  assert.equal(g.step(), 'dead');
  const h = game({ target: 1 });
  put(h, 9, 10);
  assert.equal(h.step(), 'won');
});

test('maydon to\'lib qolsa ham qotmaydi: bu g\'alaba', () => {
  const g = game();
  for (let i = 0; i < N * N; i++) g.walls.add(i);
  for (const [x, y] of [[8, 10], [7, 10], [6, 10], [9, 10]]) g.walls.delete(key(x, y));
  put(g, 9, 10);
  assert.equal(g.step(), 'won');
});

test('olma hech qachon ilon yoki devor ustiga tushmaydi', () => {
  const g = new Game({ walls: LEVELS[7].walls });
  for (let i = 0; i < 2000; i++) {
    const p = g.freeCell();
    assert.ok(!g.walls.has(key(p.x, p.y)) && !g.snake.some((s) => s.x === p.x && s.y === p.y));
  }
});

for (const [i, l] of LEVELS.entries()) {
  test(`${i + 1}-daraja (${l.name}): hamma joyga yetib bo'ladi, boshi berk katak yo'q`, () => {
    const g = game(l);
    for (let x = 5; x <= 13; x++) assert.ok(!g.walls.has(key(x, 10)), 'boshlanish yo\'li bo\'sh');
    const near = (c) => [[1, 0], [-1, 0], [0, 1], [0, -1]].flatMap(([dx, dy]) => {
      let x = (c % N) + dx, y = Math.floor(c / N) + dy;
      if (l.edges && (x < 0 || y < 0 || x >= N || y >= N)) return [];
      const k = key((x + N) % N, (y + N) % N);
      return g.walls.has(k) ? [] : [k];
    });
    const seen = new Set([key(8, 10)]);
    for (const c of seen) {
      assert.ok(near(c).length >= 2, `boshi berk: ${c % N},${Math.floor(c / N)}`);
      near(c).forEach((n) => seen.add(n));
    }
    assert.equal(seen.size, N * N - g.walls.size);
    if (i) assert.ok(l.speed < LEVELS[i - 1].speed && l.target >= LEVELS[i - 1].target, 'tobora qiyinlashadi');
  });
}

test('erkin o\'yin tezlashadi, lekin chegarasi bor', () => {
  assert.equal(freeSpeed(SPEEDS.normal, 0), 115);
  assert.equal(freeSpeed(SPEEDS.normal, 10), 107);
  assert.equal(freeSpeed(SPEEDS.fast, 500), 45);
});

test('har rejimning o\'z rekordi bor va saqlanadi', () => {
  const m = memory(), d = load(m);
  assert.equal(record(d, 10), true);
  assert.equal(record(d, 10), false);
  d.speed = 'slow';
  assert.equal(record(d, 3), true);
  save(d, m);
  assert.deepEqual(load(m).best, { 'normal-walls': 10, 'slow-walls': 3 });
});

test('eski rekord ko\'chadi; buzilgan yoki yopiq xotira o\'yinni to\'xtatmaydi', () => {
  assert.equal(load(memory({ 'ilon-best': '27' })).best['normal-walls'], 27);
  assert.equal(load(memory({ 'ilon-v2': '{buzuq' })).passed, 0);
  assert.equal(load(null).passed, 0);
  save({}, null);
});
