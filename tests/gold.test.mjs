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
  assert.match(h, /APP_VERSION = '1\.\d+\.\d'/); assert.match(h, /function anStepRes\(k\)/); assert.match(h, /spk: spk, safeX: sx/);
  assert.match(readFileSync('gold-killer/sw.js', 'utf8'), /sgkc-v1\.\d+\.\d/);
  assert.match(w, /for d in data strategy/); assert.doesNotMatch(w, /\/tmp\/gk\/ gold-killer\//);
});
test('GOLD v1.5.1: START record (RED/GREEN -> nateeja) + SW sirf apni cache mitaye', () => {
  const h = readFileSync('gold-killer/index.html', 'utf8'), sw = readFileSync('gold-killer/sw.js', 'utf8');
  assert.match(h, /APP_VERSION = '1\.\d+\.\d'/); assert.match(sw, /sgkc-v1\.\d+\.\d/);
  assert.match(sw, /k\.startsWith\('sgkc-'\) && k !== VERSION/);
  assert.match(h, /if \(kind === 'START'\) jrApp\(c\)/); assert.match(h, /jrUpdate\(st\)/); assert.match(h, /ghWrite\('journal\.json'/);
  assert.match(h, /var JR_FROM = 1796268600;/); assert.match(h, /Record \(3 Dec se\)/);
  const blk = h.slice(h.indexOf('var JR_FROM'), h.indexOf('function render() {'));
  assert.doesNotMatch(blk, /bal/);                      // balance kabhi journal me nahi
});
test('GOLD v1.5.2: lamba ANALYSIS popup scroll ho + neeche bhi FAISLA', () => {
  const h = readFileSync('gold-killer/index.html', 'utf8');
  assert.match(h, /APP_VERSION = '1\.\d+\.\d'/); assert.match(readFileSync('gold-killer/sw.js', 'utf8'), /sgkc-v1\.\d+\.\d/);
  assert.match(h, /\.mask\{[^}]*align-items:flex-start[^}]*overflow-y:auto/); assert.match(h, /\.sheet\{[^}]*margin-top:auto/);
  assert.match(h, /\$\('mask'\)\.scrollTop = 0/); assert.match(h, />FAISLA: ' \+ \(col/);
});
test('GOLD v1.5.3: AVOID me asli kaaran (news sirf jab sach me paas)', () => {
  const L = gkL(), now = 1800000000, h = readFileSync('gold-killer/index.html', 'utf8');
  const calm = gkBars(120, now, i => 3000 + Math.sin(i / 3));
  const jump = gkBars(120, now, i => i >= 116 ? 3000 + (i - 115) * 4 : 3000);
  const base = {online: true, r30: 2, r60: 3, spread: 0.2, news: {}, tr30: L.trend(calm, 30, now), tr60: L.trend(calm, 60, now), med30: 2, spk: L.spike(calm, now)};
  // jhatka: news 8 ghante door -> 'news' nahi likhna
  const v1 = L.verdict(Object.assign({}, base, {spk: L.spike(jump, now), news: {minsTo: 480, next: [now + 28800, 'USD ISM']}}));
  assert.equal(v1.level, 'RED'); assert.doesNotMatch(v1.msg, /news/); assert.match(v1.msg, /abhi 5 min me \$\d/);
  // SAFE EXIT 10 min pehle
  const v2 = L.verdict(Object.assign({}, base, {safeX: L.safeLast({safe: {t: now - 600, why: 'x'}, cyc: []}, now)}));
  assert.match(v2.msg, /SAFE EXIT 10 min pehle \(20 min aur ruko\)/);
  // news sach me paas
  const v3 = L.verdict(Object.assign({}, base, {news: {minsTo: 20, next: [now + 1200, 'USD NFP']}}));
  assert.match(v3.msg, /news 20 min me \(USD NFP\)/);
});
test('GOLD v1.6.0: raat 12-7 IST START band (85+ block hata) + EA loss hadd alert', () => {
  const L = gkL(), h = readFileSync('gold-killer/index.html', 'utf8');
  assert.match(h, /APP_VERSION = '1\.\d+\.\d'/); assert.match(readFileSync('gold-killer/sw.js', 'utf8'), /sgkc-v1\.\d+\.\d/);
  assert.equal(L.START_BLOCK, undefined); assert.doesNotMatch(h, /startBlocked|blockModal/);
  const day0 = 1800000000 - ((1800000000 + 19800) % 86400), ist = (hh, mm) => day0 + hh * 3600 + mm * 60;   // IST aadhi raat
  assert.equal(L.istMin(ist(0, 0)), 0); assert.equal(L.istMin(ist(6, 59)), 419);
  assert.ok(L.nightIST(ist(0, 0)) && L.nightIST(ist(3, 30)) && L.nightIST(ist(6, 59)));
  assert.ok(!L.nightIST(ist(7, 0)) && !L.nightIST(ist(23, 59)) && !L.nightIST(ist(9, 0)));
  const v = L.verdict({online: true, r30: 2, r60: 3, spread: 0.2, news: {}, night: true});
  assert.equal(v.level, 'RED'); assert.match(v.msg, /raat 12–7 baje risk zyada/);   // v1.8.3: rok nahi, salah
  assert.doesNotMatch(h, /if \(kind === 'START' && nightNow\(\)\)/); assert.doesNotMatch(h, /if \(nightNow\(\)\) return nightModal\(\);/);   // v1.8.4: rok hati
  assert.match(h, /st\.loss && st\.loss\.t/);
});
test('v1.46.2: teeno bade button ka alag-alag rang (gold / hara-teal / jamuni)', () => {
  const h = readFileSync('index.html', 'utf8');
  const g = h.match(/#gkBtn\{background:([^;]+);/)[1], d = h.match(/#dcBtn\{background:([^;]+);/)[1], c = h.match(/#cpBtn\{background:([^;]+);/)[1];
  assert.equal(new Set([g, d, c]).size, 3);
  assert.match(h, /#gkBtn::after,#dcBtn::after,#cpBtn::after/);
});
test('GOLD v1.7.0: 30 min range $7+ par START band (EA v1.15) + jodi lot text', () => {
  const L = gkL(), h = readFileSync('gold-killer/index.html', 'utf8');
  assert.equal(L.START_R30, 7);
  const base = {online: true, r60: 9, spread: 0.2, news: {}};
  const v1 = L.verdict(Object.assign({}, base, {r30: 13.8}));
  assert.equal(v1.level, 'RED'); assert.match(v1.msg, /30 min me \$13\.8 hila/);
  assert.ok(v1.reasons.some(r => r.k === 'med' && /risk zyada/.test(r.text)));   // v1.8.3
  const v2 = L.verdict(Object.assign({}, base, {r30: 6.9}));
  assert.ok(!v2.reasons.some(r => /ya zyada — risk zyada/.test(r.text)));
  // raat ka kaaran range se upar (priority)
  assert.match(L.verdict(Object.assign({}, base, {r30: 9, night: true})).msg, /raat 12–7/);
  assert.doesNotMatch(h, /if \(kind === 'START' && rangeNow\(\)\)/); assert.doesNotMatch(h, /if \(rangeNow\(\)\) return rangeModal\(rangeNow\(\)\);/);   // v1.8.4: rok hati
  assert.match(h, /st\.rng && st\.rng\.on/);
  assert.match(h, /0\.01, 0\.01, 0\.02, 0\.02/); assert.doesNotMatch(h, /Lot 0\.01 × 1\.3/);
});
test('GOLD v1.8.0: EA v1.16 MEL — TP chhota, reducer text, default 60 min / 1 TP', () => {
  const L = gkL(), h = readFileSync('gold-killer/index.html', 'utf8');
  const st = {tp: 30, sg: {tp: [30, 3, 10, 6, 2]}};
  assert.equal(L.sideTP(st, 1), 30); assert.equal(L.sideTP(st, 2), 30);
  assert.equal(L.sideTP(st, 3), 10); assert.equal(L.sideTP(st, 5), 10);
  assert.equal(L.sideTP(st, 6), 2); assert.equal(L.sideTP(st, 12), 2);
  assert.equal(L.sideTP({tp: 30}, 7), 30);   // purana EA (sg nahi) -> $30
  assert.match(h, /win: 15, maxTP: 1, mel: 1, k15: 1/); assert.match(h, /if \(cfg\.mel !== 1\)/);   // v1.8.3: default 15 min
  assert.match(h, /Reducer \(v1\.16\)/); assert.match(h, /−\$1500 par sab band/);
  assert.match(h, /APP_VERSION = '1\.8\.\d'/);
  assert.match(readFileSync('gold-killer/sw.js', 'utf8'), /sgkc-v1\.8\.\d/);
});
test('GOLD v1.8.1: EA v1.17 GREEN alert ka haal (status.grn)', () => {
  const L = gkL(), h = readFileSync('gold-killer/index.html', 'utf8');
  assert.match(L.grnInfo({}).text, /EA v1\.17 lagao/);
  const g = L.grnInfo({grn: {use: true, lv: 'GREEN', sc: 10, since: 1764829920, sent: 1764830040, push: 'OK 11:44', tg: 'OK 11:44'}});
  assert.ok(g.ok); assert.match(g.text, /EA: GREEN \(score 10\)/); assert.match(g.text, /aakhri khabar/); assert.match(g.text, /Telegram: OK/);
  const b = L.grnInfo({grn: {use: true, lv: 'RED', sc: 60, sent: 0, push: 'MT5 Options > Notifications me MetaQuotes ID daalo', tg: 'Telegram me bot ko /start bhejo'}});
  assert.ok(!b.ok); assert.match(b.text, /abhi tak khabar nahi/);
  assert.match(h, /'GREEN alert \(phone\)'/); assert.match(h, /https:\/\/api\.telegram\.org/);
  assert.match(h, /APP_VERSION = '1\.8\.[1-9]'/);
});
test('GOLD v1.8.2: EA v1.18 WhatsApp + GREEN hisaab (status.grn.wa / log)', () => {
  const L = gkL(), h = readFileSync('gold-killer/index.html', 'utf8');
  const g = L.grnInfo({grn: {use: true, lv: 'RED', sc: 60, sent: 0, push: 'x', tg: 'HTTP 400', wa: 'OK 22:44'}});
  assert.ok(g.ok); assert.match(g.text, /WhatsApp: OK 22:44/);
  assert.doesNotMatch(L.grnInfo({grn: {use: true, lv: 'RED', tg: 'OK'}}).text, /WhatsApp/);   // purana EA (wa nahi)
  assert.deepEqual(L.grnLog({}), []);
  const x = L.grnLog({grn: {log: [[1796750000, 45, 'SHORT', -1, -1, -1], [1796750079, 125, 'SENT', 1, 2, 0], [1796760000, 130, 'GAP', -1, -1, -1]]}});
  assert.equal(x.length, 3);
  assert.match(x[0].why, /30 min/); assert.ok(!x[0].sent);
  assert.ok(x[1].sent); assert.equal(x[1].dur, '2 min 5 sec'); assert.match(x[1].ch, /MT5 ✓ · Telegram ✓ \(dobara\) · WhatsApp ✗/);
  assert.match(x[2].why, /2 min nahi tika/); assert.equal(x[2].dur, '45 sec');
  assert.match(h, /'GREEN hisaab \(aakhri 15\)'/); assert.match(h, /api\.callmebot\.com/);
  assert.match(h, /APP_VERSION = '1\.8\.[2-9]'/);
  assert.match(readFileSync('gold-killer/sw.js', 'utf8'), /sgkc-v1\.8\.[2-9]/);
});
test('GOLD v1.8.3: EA v1.19 — 15 min / 1 TP default, kul $5, START par sirf news ki rok', () => {
  const h = readFileSync('gold-killer/index.html', 'utf8');
  assert.match(h, /data-v="15">15m<\/button><button class="chip" data-v="30">30m/);
  assert.match(h, /if \(cfg\.k15 !== 1\) \{ cfg\.win = 15; cfg\.maxTP = 1; cfg\.k15 = 1;/);
  // raat / range: app khud nahi rokta, sirf EA status bole (UseNightStop / StartRangeMax chalu) tab
  assert.match(h, /function nightNow\(\) \{ var st = S\.status; return !!\(st && st\.night && st\.night\.on\); \}/);
  assert.match(h, /function rangeNow\(\) \{ var st = S\.status; return st && st\.rng && st\.rng\.on \? /);
  assert.doesNotMatch(h, /L\.nightIST\(nowSec\(\)\)/);
  // news ki rok wahi
  assert.match(h, /if \(lk\.on \|\| eaNews\) return modal\('NEWS TIME — trade nahi'/);
  assert.match(h, /kul <b>\$5<\/b> hote hi sab band/);
  assert.match(h, /APP_VERSION = '1\.8\.[3-9]'/);
  assert.match(readFileSync('gold-killer/sw.js', 'utf8'), /sgkc-v1\.8\.[3-9]/);
});
test('GOLD v1.8.4: app raat / range par START nahi rokta — sirf news (EA v1.20)', () => {
  const h = readFileSync('gold-killer/index.html', 'utf8');
  const sb = h.slice(h.indexOf("$('startBtn').onclick"), h.indexOf("$('stopBtn').onclick"));
  assert.doesNotMatch(sb, /nightNow\(\)|rangeNow\(\)/);
  assert.match(sb, /if \(lk\.on \|\| eaNews\) return modal\('NEWS TIME — trade nahi'/);
  const sd = h.slice(h.indexOf('function send(kind'), h.indexOf("$('startBtn').onclick"));
  assert.doesNotMatch(sd, /nightModal\(\)|rangeModal\(/);
  assert.match(h, /APP_VERSION = '1\.8\.4'/);
  assert.match(readFileSync('gold-killer/sw.js', 'utf8'), /sgkc-v1\.8\.4/);
});
