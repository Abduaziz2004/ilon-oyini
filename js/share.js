// O'yin natijasini ulashish: telefonda tizim oynasi, kompyuterda nusxalash.
export const URL_GAME = 'https://abduaziz2004.github.io/ilon-oyini/';

/** @param {{score: number, level?: string|null, won?: boolean}} r level yo'q bo'lsa — erkin o'yin */
export function shareText({ score, level = null, won = false }) {
  if (level === null) return `🐍 Ilon o'yinida ${score} ball to'pladim. Sen nechta to'playsan?`;
  return won ? `🐍 Ilon o'yinida "${level}" darajasidan o'tdim. Sen-chi?` : `🐍 Ilon o'yinida "${level}" darajasida ${score} ball to'pladim. Sen o'ta olasanmi?`;
}

/** Qaytaradi: 'shared' | 'copied' | 'cancelled' | 'failed'. */
export async function share(text, nav = globalThis.navigator) {
  if (nav.share) {
    try {
      await nav.share({ text, url: URL_GAME });
      return 'shared';
    } catch (e) {
      if (e.name === 'AbortError') return 'cancelled'; // foydalanuvchi oynani o'zi yopdi
    }
  }
  try {
    await nav.clipboard.writeText(`${text}\n${URL_GAME}`);
    return 'copied';
  } catch {
    return 'failed';
  }
}
