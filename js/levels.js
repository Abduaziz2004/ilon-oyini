// Darajalar. speed — bir qadam necha millisekund, target — o'tish uchun ball.
// walls: [x, y, eni, bo'yi]. Ilon 10-qatorda chapdan o'ngga boshlaydi, u yerni bo'sh qoldiring.
export const LEVELS = [
  { name: 'Ochiq o\'tloq', edges: false, target: 8, speed: 170, walls: [] },
  { name: 'Panjara', edges: true, target: 10, speed: 160, walls: [] },
  { name: 'Ikki to\'sin', edges: false, target: 10, speed: 150, walls: [[5, 5, 10, 1], [5, 14, 10, 1]] },
  {
    name: 'Burchaklar', edges: true, target: 12, speed: 142,
    walls: [[3, 3, 4, 1], [3, 3, 1, 4], [13, 3, 4, 1], [16, 3, 1, 4], [3, 16, 4, 1], [3, 13, 1, 4], [13, 16, 4, 1], [16, 13, 1, 4]],
  },
  {
    name: 'Ustunlar', edges: false, target: 14, speed: 134,
    walls: [[3, 4, 2, 2], [9, 4, 2, 2], [15, 4, 2, 2], [3, 14, 2, 2], [9, 14, 2, 2], [15, 14, 2, 2]],
  },
  { name: 'Darvoza', edges: true, target: 14, speed: 126, walls: [[10, 0, 1, 8], [10, 13, 1, 7]] },
  { name: 'To\'rt xona', edges: false, target: 16, speed: 118, walls: [[0, 6, 7, 1], [13, 6, 7, 1], [0, 14, 7, 1], [13, 14, 7, 1], [10, 0, 1, 4], [10, 16, 1, 4]] },
  {
    name: 'Qal\'a', edges: true, target: 18, speed: 110,
    walls: [[3, 3, 5, 1], [12, 3, 5, 1], [3, 16, 5, 1], [12, 16, 5, 1], [3, 3, 1, 5], [16, 3, 1, 5], [3, 12, 1, 5], [16, 12, 1, 5], [7, 7, 6, 1], [7, 13, 6, 1]],
  },
];

export const SPEEDS = { slow: 160, normal: 115, fast: 80 };

/** Erkin o'yinda ilon o'sgan sari tezlashadi, darajada tezlik o'zgarmaydi. */
export const freeSpeed = (base, score) => Math.max(45, base - Math.floor(score / 5) * 4);
