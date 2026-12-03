import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
/* v1.44.0: 🥇 GOLD page — SAMU GOLD KILLER Command app ki copy (gold-killer/) */
test('GOLD page: GK app copy maujood', () => {
  assert.ok(existsSync('gold-killer/index.html'), 'gold-killer/index.html');
  assert.match(readFileSync('gold-killer/index.html', 'utf8'), /APP_VERSION/);
  assert.ok(existsSync('.github/workflows/gold-killer-sync.yml'), 'sync workflow');
});
test('GOLD page: home button + neeche patti + screen', () => {
  const h = readFileSync('index.html', 'utf8'), a = readFileSync('src/app.js', 'utf8');
  assert.match(h, /id="gkBtn"/); assert.match(h, /data-s="gold"/); assert.match(h, /id="s-gold"/); assert.match(h, /id="gkFrame"/);
  assert.match(a, /\$\('gkBtn'\)\.onclick = \(\) => show\('gold'\)/); assert.match(a, /'gold-killer\/index\.html'/);
});
test('GOLD page: SW gold-killer/ ko nahi chhoota, GK cache nahi mitata', () => {
  const s = readFileSync('sw.js', 'utf8');
  assert.match(s, /\/gold-killer\//); assert.match(s, /startsWith\('sai-'\)/);
});
test('GOLD page: upar BACK button (v1.44.1)', () => {
  const h = readFileSync('index.html', 'utf8'), a = readFileSync('src/app.js', 'utf8');
  assert.match(h, /id="gkTop"/); assert.match(h, /id="gkBack"/);
  assert.match(a, /\$\('gkBack'\)\.onclick/); assert.match(a, /function gkLeave\(\)/); assert.match(a, /addEventListener\('popstate'/);
});
