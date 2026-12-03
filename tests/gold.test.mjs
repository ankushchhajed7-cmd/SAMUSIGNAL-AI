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
/* v1.45.0 (GK app v1.5.0): ANALYSIS asli — SAFE EXIT ke baad + 5 min jhatke par AVOID, sync code nahi chhoota */
const gkL = () => {
  const h = readFileSync('gold-killer/index.html', 'utf8');
  const js = /<script id="logic">([\s\S]*?)<\/script>/.exec(h)[1];
  return new Function('module', js + '\nreturn SGK;')(undefined);
};
const gkBars = (n, now, f) => Array.from({length: n}, (_, i) => { const t = now - (n - i) * 60, p = f(i); return [t, p, p + 0.3, p - 0.3, p]; });
test('GOLD v1.5.0: SAFE EXIT 30 min ke andar -> AVOID', () => {
  const L = gkL(), now = 1800000000, bars = gkBars(120, now, i => 3000 + Math.sin(i / 3));
  const base = {online: true, r30: 2, r60: 3, spread: 0.2, news: {}, slot: null, tr30: L.trend(bars, 30, now), tr60: L.trend(bars, 60, now), med30: 2, spk: L.spike(bars, now)};
  assert.equal(L.verdict(base).level, 'GREEN');
  const sx = L.safeLast({safe: {on: false, t: now - 600, why: '5 min me $6.1 move'}, cyc: []}, now);
  assert.equal(sx.ago, 10);
  const v = L.verdict(Object.assign({}, base, {safeX: sx}));
  assert.equal(v.level, 'RED'); assert.ok(v.reasons.some(r => r.k === 'safe' && /20 min aur ruko/.test(r.text)));
  assert.equal(L.verdict(Object.assign({}, base, {safeX: L.safeLast({safe: {t: now - 3600, why: 'x'}}, now)})).level, 'GREEN');
});
test('GOLD v1.5.0: abhi 5 min me $6+ ya 15 min me jhatka -> AVOID', () => {
  const L = gkL(), now = 1800000000;
  const calm = gkBars(120, now, () => 3000), jump = gkBars(120, now, i => i >= 116 ? 3000 + (i - 115) * 2 : 3000);
  assert.ok(L.spike(calm, now).mv5 < 1);
  const sp = L.spike(jump, now); assert.ok(sp.mv5 >= 6, JSON.stringify(sp));
  const v = L.verdict({online: true, r30: 9, r60: 9, spread: 0.2, news: {}, tr30: L.trend(jump, 30, now), tr60: L.trend(jump, 60, now), med30: 2, spk: sp});
  assert.equal(v.level, 'RED');
  const old = gkBars(120, now, i => (i >= 106 && i < 110) ? 3000 + (i - 105) * 2 : 3000);   // jhatka ~10 min pehle, ab shaant
  const so = L.spike(old, now); assert.ok(so.mv5 < 6 && so.m5 >= 6, JSON.stringify(so));
  assert.equal(L.verdict({online: true, r30: 9, r60: 9, spread: 0.2, news: {}, tr30: L.trend(old, 30, now), tr60: null, med30: 9, spk: so}).level, 'RED');
});
test('GOLD v1.5.0: har ANALYSIS kadam ka asli nateeja + sync sirf data', () => {
  const h = readFileSync('gold-killer/index.html', 'utf8'), w = readFileSync('.github/workflows/gold-killer-sync.yml', 'utf8');
  assert.match(h, /APP_VERSION = '1\.5\.\d'/); assert.match(h, /function anStepRes\(k\)/); assert.match(h, /spk: spk, safeX: sx/);
  assert.match(readFileSync('gold-killer/sw.js', 'utf8'), /sgkc-v1\.5\.\d/);
  assert.match(w, /for d in data strategy/); assert.doesNotMatch(w, /\/tmp\/gk\/ gold-killer\//);
});
test('GOLD v1.5.1: START record (RED/GREEN -> nateeja) + SW sirf apni cache mitaye', () => {
  const h = readFileSync('gold-killer/index.html', 'utf8'), sw = readFileSync('gold-killer/sw.js', 'utf8');
  assert.match(h, /APP_VERSION = '1\.5\.\d'/); assert.match(sw, /sgkc-v1\.5\.\d/);
  assert.match(sw, /k\.startsWith\('sgkc-'\) && k !== VERSION/);
  assert.match(h, /if \(kind === 'START'\) jrApp\(c\)/); assert.match(h, /jrUpdate\(st\)/); assert.match(h, /ghWrite\('journal\.json'/);
  assert.match(h, /var JR_FROM = 1796268600;/); assert.match(h, /Record \(3 Dec se\)/);
  const blk = h.slice(h.indexOf('var JR_FROM'), h.indexOf('function render() {'));
  assert.doesNotMatch(blk, /bal/);                      // balance kabhi journal me nahi
});
test('GOLD v1.5.2: lamba ANALYSIS popup scroll ho + neeche bhi FAISLA', () => {
  const h = readFileSync('gold-killer/index.html', 'utf8');
  assert.match(h, /APP_VERSION = '1\.5\.2'/); assert.match(readFileSync('gold-killer/sw.js', 'utf8'), /sgkc-v1\.5\.2/);
  assert.match(h, /\.mask\{[^}]*align-items:flex-start[^}]*overflow-y:auto/); assert.match(h, /\.sheet\{[^}]*margin-top:auto/);
  assert.match(h, /\$\('mask'\)\.scrollTop = 0/); assert.match(h, />FAISLA: ' \+ \(col/);
});
