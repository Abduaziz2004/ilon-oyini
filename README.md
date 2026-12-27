# 🐍 Ilon o'yini

[![CI](https://github.com/Abduaziz2004/ilon-oyini/actions/workflows/ci.yml/badge.svg)](https://github.com/Abduaziz2004/ilon-oyini/actions/workflows/ci.yml)

**▶️ O'ynash: https://abduaziz2004.github.io/ilon-oyini/**

[![Ilon o'yini](preview.png)](https://abduaziz2004.github.io/ilon-oyini/)

Klassik ilon o'yini, brauzerda ishlaydi. Sof JavaScript va Canvas, kutubxonalarsiz.

## Imkoniyatlar

- **8 ta daraja:** har birining o'z devorlari va tezligi bor, keyingisi oldingisini o'tgach ochiladi
- **Erkin o'yin:** tezlik va chetdagi devorni tanlang. Har sozlamaning alohida rekordi bor
- **Oltin olma:** 5 ball beradi, lekin tez yo'qoladi
- **Telefon uchun qulay:** barmoq bilan surish, ekran tugmalari, yotqizilgan holat
- **Natijani ulashish:** telefonda to'g'ridan-to'g'ri Telegram'ga, kompyuterda nusxalab
- Silliq harakat, ovoz, tungi rejim, oynadan chiqilganda avtomatik pauza
- Internetsiz ishlaydi, telefonga ilova sifatida qo'shish mumkin

| Boshqaruv | |
|---|---|
| Yurish | strelkalar, `W A S D`, surish yoki ekran tugmalari |
| Pauza | probel, `P` yoki `Esc` |

## Ishga tushirish

```bash
npx serve .      # brauzerda ochish (modullar uchun oddiy server kerak)
npm test         # testlar
```

## Tuzilishi

| Fayl | Vazifasi |
|---|---|
| `js/game.js` | O'yin qoidalari, brauzerga bog'liq emas |
| `js/levels.js` | Darajalar. Yangisini qo'shish uchun bitta qator yetadi |
| `js/draw.js` | Canvas'da chizish |
| `js/app.js` | Ekranlar, boshqaruv, ovoz |
| `js/store.js` | Rekordlarni saqlash |
| `js/share.js` | Natijani ulashish |

Testlar har darajani o'zi tekshiradi: hamma katakka yetib borish mumkinmi va ilon chiqib ketolmaydigan boshi berk joy yo'qmi.
