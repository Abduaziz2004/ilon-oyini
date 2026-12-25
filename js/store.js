// Natijalar brauzer xotirasida. Xotira yopiq bo'lsa ham (maxfiy oyna) o'yin ishlayveradi.
const KEY = 'ilon-v2';

export function load(storage = globalThis.localStorage) {
  const data = { passed: 0, best: {}, speed: 'normal', edges: true, sound: true };
  try {
    const saved = JSON.parse(storage.getItem(KEY));
    if (saved && typeof saved === 'object') return { ...data, ...saved, best: { ...saved.best } };
    // Eski versiyadagi rekord yo'qolmaydi: odatiy sozlamalar yozuviga o'tadi
    const old = Number(storage.getItem('ilon-best'));
    if (old > 0) data.best['normal-walls'] = old;
  } catch { /* xotira yopiq yoki buzilgan */ }
  return data;
}

export function save(data, storage = globalThis.localStorage) {
  try { storage.setItem(KEY, JSON.stringify(data)); } catch { /* saqlab bo'lmadi */ }
}

/** Har bir tezlik va devor holatining o'z rekordi bor. */
export const mode = (d) => `${d.speed}-${d.edges ? 'walls' : 'open'}`;

/** Yangi rekord bo'lsa true. */
export function record(d, score) {
  if (score <= (d.best[mode(d)] ?? 0)) return false;
  d.best[mode(d)] = score;
  return true;
}
