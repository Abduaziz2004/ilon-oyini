import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { share, shareText, URL_GAME } from '../js/share.js';

const fail = (name) => () => Promise.reject(Object.assign(new Error(name), { name }));

test('matn: erkin o\'yin, o\'tilgan va o\'tilmagan daraja', () => {
  assert.match(shareText({ score: 12 }), /12 ball/);
  assert.match(shareText({ score: 10, level: 'Panjara', won: true }), /"Panjara" darajasidan o'tdim/);
  assert.match(shareText({ score: 4, level: 'Panjara' }), /"Panjara" darajasida 4 ball/);
});

test('telefonda tizim oynasi ochiladi, yopilsa nusxalanmaydi', async () => {
  let sent;
  assert.equal(await share('salom', { share: async (d) => { sent = d; } }), 'shared');
  assert.deepEqual(sent, { text: 'salom', url: URL_GAME });
  assert.equal(await share('salom', { share: fail('AbortError') }), 'cancelled');
});

test('ulashish oynasi bo\'lmasa yoki ishlamasa nusxalanadi', async () => {
  let copied;
  const clipboard = { writeText: async (t) => { copied = t; } };
  assert.equal(await share('salom', { clipboard }), 'copied');
  assert.equal(copied, `salom\n${URL_GAME}`);
  assert.equal(await share('salom', { share: fail('NotAllowedError'), clipboard }), 'copied');
  assert.equal(await share('salom', {}), 'failed');
});

test('oflayn ro\'yxatda hamma js fayl bor', () => {
  const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  for (const f of readdirSync(new URL('../js/', import.meta.url))) assert.ok(sw.includes(`'${f.replace('.js', '')}'`), f);
});
