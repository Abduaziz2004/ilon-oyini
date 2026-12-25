// O'yin qoidalari. Ekran, ovoz va brauzerga bog'liq emas, shuning uchun alohida testlanadi.

export const N = 20; // maydon N x N katak
export const APPLE = 1;
export const GOLD = 5;
const GOLD_STEPS = 40; // oltin olma necha qadam turadi
const GOLD_CHANCE = 0.15;

export const key = (x, y) => y * N + x;

/** Devor bo'laklari [x, y, eni, bo'yi] → band kataklar to'plami. */
export function cells(rects = []) {
  const set = new Set();
  for (const [x, y, w, h] of rects)
    for (let i = x; i < x + w; i++) for (let j = y; j < y + h; j++) set.add(key(i, j));
  return set;
}

export class Game {
  /**
   * @param {object} o
   * @param {boolean} o.edges chetdagi devor bormi (yo'q bo'lsa ilon narigi tomondan chiqadi)
   * @param {number[][]} o.walls maydon ichidagi devorlar
   * @param {number} o.target yutish uchun ball (0 — cheksiz o'yin)
   * @param {() => number} o.random testlarda oldindan ma'lum son berish uchun
   */
  constructor({ edges = true, walls = [], target = 0, random = Math.random } = {}) {
    Object.assign(this, { edges, target, random, walls: cells(walls) });
    this.snake = [{ x: 8, y: 10 }, { x: 7, y: 10 }, { x: 6, y: 10 }];
    this.tail = { x: 5, y: 10 }; // dum hozirgina bo'shatgan katak: silliq chizish uchun
    this.dir = { x: 1, y: 0 };
    this.queue = [];
    this.score = 0;
    this.grow = 0;
    this.gold = null;
    this.state = 'playing'; // playing | dead | won
    this.food = this.freeCell();
  }

  /** Bo'sh katak. Faqat bo'shlar ichidan tanlanadi: maydon to'lib qolsa ham o'yin qotmaydi (null). */
  freeCell() {
    const busy = new Set(this.walls);
    for (const p of [...this.snake, this.food, this.gold]) if (p) busy.add(key(p.x, p.y));
    const free = [];
    for (let i = 0; i < N * N; i++) if (!busy.has(i)) free.push(i);
    if (!free.length) return null;
    const i = free[Math.floor(this.random() * free.length)];
    return { x: i % N, y: Math.floor(i / N) };
  }

  /** Burilish navbatga tushadi: tez bosilgan ikki tugma ham yo'qolmaydi. */
  turn(x, y) {
    const last = this.queue.at(-1) ?? this.dir;
    const sameAxis = (last.x === 0) === (x === 0);
    if (this.state !== 'playing' || sameAxis || this.queue.length >= 3) return false;
    this.queue.push({ x, y });
    return true;
  }

  /** Bir qadam. Qaytaradi: 'move' | 'eat' | 'gold' | 'dead' | 'won'. */
  step() {
    if (this.state !== 'playing') return this.state;
    this.dir = this.queue.shift() ?? this.dir;
    let x = this.snake[0].x + this.dir.x;
    let y = this.snake[0].y + this.dir.y;
    if (this.edges) {
      if (x < 0 || y < 0 || x >= N || y >= N) return (this.state = 'dead');
    } else {
      x = (x + N) % N;
      y = (y + N) % N;
    }

    const at = (p) => p && p.x === x && p.y === y;
    const ate = at(this.food) ? 'eat' : at(this.gold) ? 'gold' : 'move';
    if (ate === 'eat') this.grow += 1;
    if (ate === 'gold') this.grow += 3;
    // Dum shu qadamda joyidan siljisa, uning o'rniga kirish mumkin
    const body = this.grow > 0 ? this.snake : this.snake.slice(0, -1);
    if (this.walls.has(key(x, y)) || body.some(at)) return (this.state = 'dead');

    this.tail = { ...this.snake.at(-1) };
    this.snake.unshift({ x, y });
    if (this.grow > 0) this.grow--;
    else this.snake.pop();

    if (this.gold && --this.gold.left <= 0) this.gold = null;
    if (ate === 'eat') {
      this.score += APPLE;
      this.food = null;
      this.food = this.freeCell();
      if (!this.gold && this.random() < GOLD_CHANCE) {
        const p = this.freeCell();
        if (p) this.gold = { ...p, left: GOLD_STEPS };
      }
    } else if (ate === 'gold') {
      this.score += GOLD;
      this.gold = null;
      this.food ??= this.freeCell();
    }
    if ((this.target && this.score >= this.target) || !this.food) {
      this.state = 'won';
      return 'won';
    }
    return ate;
  }
}
