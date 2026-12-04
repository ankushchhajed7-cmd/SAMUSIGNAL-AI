import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeAll, orderPlan, swings, newTrade, stepTrade, feedTrade, manualClose, tradeStats, PATTERNS, DETECT} from '../src/patternrules.js';

/* waypoints [[candle, bhaav], ...] se seedhi candles (15 min), halki wiggle — har baar ek jaisa (random nahi) */
function path(pts, w = 0.3){
  const out = []; let prev = pts[0][1];
  for(let k = 1; k < pts.length; k++){
    const [i0, p0] = pts[k - 1], [i1, p1] = pts[k];
    for(let i = i0; i < i1; i++){
      const c = p0 + (p1 - p0) * (i + 1 - i0) / (i1 - i0), o = prev, wig = w * (1 + 0.5 * Math.sin(i * 1.7));
      out.push({t: 1.7e12 + out.length * 900e3, o, h: Math.max(o, c) + wig, l: Math.min(o, c) - wig, c}); prev = c;
    }
  }
  return out;
}
const get = (r, k) => r.list.find(x => x.k === k);

test('har pattern ka detector hai', () => {
  PATTERNS.forEach(p => assert.equal(typeof DETECT[p.k], 'function', p.k));
  assert.equal(PATTERNS.length, 14);
});
test('swings: H aur L baari baari', () => {
  const s = swings(path([[0, 100], [20, 110], [40, 100], [60, 110], [80, 100]]));
  for(let i = 1; i < s.length; i++) assert.notEqual(s[i].type, s[i - 1].type);
});
test('orderPlan: LIMIT / MARKET / STOP / retest', () => {
  assert.equal(orderPlan({dir: 'BUY', entry: 100, sl: 98, tp: 106, px: 103, a: 1, kind: 'pull'}).type, 'LIMIT');
  const m = orderPlan({dir: 'BUY', entry: 100, sl: 98, tp: 106, px: 100.2, a: 1, kind: 'pull'});
  assert.equal(m.type, 'MARKET'); assert.equal(m.entry, 100.2);
  assert.equal(orderPlan({dir: 'BUY', entry: 100, sl: 98, tp: 106, px: 98.3, a: 1, kind: 'pull'}), null);   /* SL ke paas */
  assert.equal(orderPlan({dir: 'SELL', entry: 100, sl: 103, tp: 94, px: 101, a: 1, kind: 'stop'}).type, 'STOP');
  assert.equal(orderPlan({dir: 'SELL', entry: 100, sl: 103, tp: 94, px: 99.7, a: 1, kind: 'stop'}).type, 'MARKET');
  assert.equal(orderPlan({dir: 'SELL', entry: 100, sl: 103, tp: 94, px: 98.5, a: 1, kind: 'stop'}).type, 'LIMIT');
  assert.equal(orderPlan({dir: 'BUY', entry: 100, sl: 98, tp: 99, px: 103, a: 1, kind: 'pull'}), null);     /* TP galat taraf */
});
test('Range = Support/Resistance, support ke paas BUY', () => {
  const r = analyzeAll(path([[0, 100], [10, 110], [20, 100], [30, 110], [40, 100], [50, 110], [60, 100], [70, 110], [80, 100], [90, 110], [100, 100], [110, 110], [118, 102]]));
  assert.equal(r.best.k, 'sr'); assert.equal(r.best.dir, 'BUY'); assert.equal(r.best.plan.type, 'LIMIT');
  assert.ok(r.best.plan.sl < 100 && r.best.plan.tp > 108);
});
test('Uptrend = HH/HL BUY, downtrend = SELL', () => {
  const up = analyzeAll(path([[0, 100], [20, 108], [28, 104], [48, 114], [56, 110], [76, 120], [84, 116], [104, 126], [112, 122], [118, 124]]));
  assert.equal(up.tr.dir, 'UP'); assert.equal(up.best.k, 'hhhl'); assert.equal(up.best.dir, 'BUY');
  const dn = analyzeAll(path([[0, 130], [20, 122], [28, 126], [48, 116], [56, 120], [76, 110], [84, 114], [104, 104], [112, 108], [118, 106]]));
  assert.equal(dn.best.k, 'hhhl'); assert.equal(dn.best.dir, 'SELL');
});
test('M: neckline tooti = fit SELL; nahi tooti = 70 se kam', () => {
  const base = [[0, 100], [60, 110], [70, 103], [80, 110], [95, 120], [105, 112], [115, 119.8]];
  const pre = get(analyzeAll(path([...base, [124, 113.5]])), 'm');
  assert.ok(pre && pre.dir === 'SELL' && pre.score < 70 && pre.plan.type === 'STOP');
  const brk = get(analyzeAll(path([...base, [124, 110.5], [128, 112.2]])), 'm');
  assert.ok(brk && brk.fit && brk.dir === 'SELL');
  assert.ok(brk.plan.sl > 120 && brk.plan.tp < 105);
});
test('W: BUY', () => {
  const w = get(analyzeAll(path([[0, 130], [60, 120], [70, 127], [80, 120], [95, 110], [105, 118], [115, 110.2], [124, 117]])), 'w');
  assert.ok(w && w.dir === 'BUY' && w.plan.sl < 110);
});
test('Triangle, Wedge, H&S, Fib, Flag, Sweep, Demand pehchaane', () => {
  assert.ok(get(analyzeAll(path([[0, 90], [40, 100], [50, 112], [60, 102], [70, 110], [80, 104], [90, 108.5], [100, 105], [108, 107.5], [112, 106.5]])), 'tri').fit);
  assert.equal(get(analyzeAll(path([[0, 130], [40, 122], [50, 112], [60, 119], [70, 108], [80, 114], [90, 105], [100, 110], [110, 103], [114, 106]])), 'wedge').dir, 'BUY');
  const hs = get(analyzeAll(path([[0, 100], [40, 108], [50, 114], [60, 108], [72, 120], [84, 108.3], [96, 114.5], [106, 107], [112, 109]])), 'hs');
  assert.ok(hs.fit && hs.dir === 'SELL');
  const fib = get(analyzeAll(path([[0, 96], [20, 100], [50, 106], [60, 103], [80, 104], [100, 118], [112, 110.5]])), 'fib');
  assert.ok(fib.fit && fib.dir === 'BUY' && fib.plan.tp > 117);
  const fl = get(analyzeAll(path([[0, 100], [80, 102], [90, 101], [98, 113], [104, 111], [106, 112], [108, 110.8], [111, 112]])), 'flag');
  assert.ok(fl.fit && fl.dir === 'BUY' && fl.plan.type === 'STOP');
  const b = path([[0, 105], [30, 108], [60, 104], [90, 108], [110, 104.5], [118, 106]]), j = b.length - 2;
  b[j] = {...b[j], l: 101.5, o: 104.9, c: 105.6, h: 105.9}; b[j + 1] = {...b[j + 1], o: 105.6, c: 106, l: 105.3, h: 106.3};
  const sw = get(analyzeAll(b), 'sweep'); assert.ok(sw.fit && sw.dir === 'BUY' && sw.plan.sl < 101.5);
  const z = path([[0, 100], [40, 104], [60, 101], [90, 101.2]]); let t = z[z.length - 1].t, p = 108.3;
  const push = (o, h, l, c) => { t += 900e3; z.push({t, o, h, l, c}) };
  push(101.2, 108.5, 101, 108.3);
  for(let i = 0; i < 15; i++){ const c = p + 0.3; push(p, c + 0.4, p - 0.4, c); p = c }
  for(let i = 0; i < 14; i++){ const c = p - 0.75; push(p, p + 0.3, c - 0.3, c); p = c }
  const r = analyzeAll(z); assert.equal(r.best.k, 'sd'); assert.equal(r.best.dir, 'BUY');
});
test('Setting me OFF pattern nahi chalta; 100 se kam candle = error', () => {
  const b = path([[0, 100], [10, 110], [20, 100], [30, 110], [40, 100], [50, 110], [60, 100], [70, 110], [80, 100], [90, 110], [100, 100], [110, 110], [118, 102]]);
  const r = analyzeAll(b, {on: {sr: false}});
  assert.ok(!get(r, 'sr')); assert.ok(r.miss.some(m => m.k === 'sr' && /OFF/.test(m.why)));
  assert.throws(() => analyzeAll(b.slice(0, 50)));
});
test('Paper: LIMIT fill phir TP; STOP fill phir SL; ek candle me dono = SL; pending expire', () => {
  const at = 10 * 60e3, bar = (i, o, h, l, c) => ({t: i * 60e3, o, h, l, c});
  const T = newTrade({id: 'a', sym: 'XAU/USD', dir: 'BUY', type: 'LIMIT', entry: 100, sl: 98, tp: 104, usdU: 1, at});
  feedTrade(T, [bar(9, 101, 102, 99, 101), bar(10, 101, 101.5, 100.5, 101), bar(11, 101, 101, 99.8, 100.4), bar(12, 100.4, 104.2, 100.2, 104)], 60e3, 20 * 60e3);
  assert.equal(T.status, 'TP'); assert.equal(T.pl, 4); assert.equal(T.fillT, 11 * 60e3);
  const S = newTrade({id: 'b', dir: 'SELL', type: 'STOP', entry: 100, sl: 102, tp: 95, usdU: 1, at});
  feedTrade(S, [bar(10, 101, 101.2, 99.9, 100), bar(11, 100, 102.5, 99.5, 102)], 60e3, 20 * 60e3);
  assert.equal(S.status, 'SL'); assert.equal(S.pl, -2);
  const M = newTrade({id: 'c', dir: 'BUY', type: 'MARKET', entry: 100, sl: 99, tp: 101, usdU: 2, at});
  stepTrade(M, bar(10, 100, 101.5, 98.5, 100), 60e3);
  assert.equal(M.status, 'SL'); assert.equal(M.pl, -2);
  const E = newTrade({id: 'd', dir: 'BUY', type: 'LIMIT', entry: 90, sl: 89, tp: 95, usdU: 1, at, expMin: 5});
  feedTrade(E, Array.from({length: 10}, (_, i) => bar(10 + i, 100, 101, 99, 100)), 60e3, 30 * 60e3);
  assert.equal(E.status, 'EXPIRED');
  const X = newTrade({id: 'e', dir: 'BUY', type: 'MARKET', entry: 100, sl: 99, tp: 102, usdU: 1, at});
  manualClose(X, 100.5, at + 1e5); assert.equal(X.res, 'MANUAL'); assert.equal(X.pl, 0.5);
  const st = tradeStats([Object.assign(T, {k: 'sr'}), Object.assign(S, {k: 'm'}), Object.assign(M, {k: 'sr'}), E, X]);
  assert.equal(st.n, 4); assert.equal(st.w, 2); assert.equal(st.exp, 1);
  assert.equal(st.byPat.find(x => x.k === 'sr').n, 2);
});
test('v1.1.0: sirf EK final — disha ka jod; ulte chart barabar = NO TRADE; paper record ka asar', async () => {
  const {perfAdj} = await import('../src/patternrules.js');
  const base = [[0, 100], [60, 110], [70, 103], [80, 110], [95, 120], [105, 112], [115, 119.8]];
  const r = analyzeAll(path([...base, [124, 110.5], [128, 112.2]]));
  assert.equal(r.best.dir, 'SELL'); assert.equal(r.conf, undefined);   /* v1.2.0: nakli bharosa hata */
  assert.ok(r.agree.every(x => x.dir === 'SELL' && x.k !== r.best.k));
  /* record: M ka paper kharab (10 me 1 jeet) -> rank kam, koi aur SELL chart upar aa sakta hai */
  const bad = Array.from({length: 10}, (_, i) => ({k: 'm', res: i ? 'SL' : 'TP', pl: i ? -1 : 1}));
  const adj = perfAdj(bad); assert.ok(adj.m < 0);
  const r2 = analyzeAll(path([...base, [124, 110.5], [128, 112.2]]), {perf: adj});
  assert.equal(r2.best.dir, 'SELL'); assert.notEqual(r2.best.k, 'm');
});
test('v1.3.0 pickOne: hamesha EK — pass record = ok, warna sabse achha record = weak, record nahi = norec', async () => {
  const {pickOne} = await import('../src/patternrules.js');
  const mk = (k, dir, score = 80, fit = true) => ({k, dir, score, fit, plan: {}});
  const r = () => { const l = [mk('ch', 'BUY'), mk('sd', 'BUY'), mk('rt', 'SELL'), mk('m', 'SELL', 60, false)]; return {fit: l.filter(x => x.fit), list: l} };
  const rec = {pat: {ch: {n: 500, R: 0.25, ok: true}, sd: {n: 300, R: 0.4, ok: true}, rt: {n: 200, R: -0.1, ok: false}}};
  let p = pickOne(r(), rec); assert.equal(p.best.k, 'sd'); assert.equal(p.q, 'ok'); assert.equal(p.agree[0].k, 'ch'); assert.equal(p.againstL[0].k, 'rt');
  p = pickOne(r(), {pat: {ch: {n: 50, R: -0.2, ok: false}, rt: {n: 80, R: -0.05, ok: false}, m: {n: 40, R: 0.5, ok: true}}});
  assert.equal(p.q, 'weak'); assert.equal(p.best.k, 'rt');                 /* fit me sabse achha record (m fit nahi) */
  p = pickOne(r(), null); assert.equal(p.q, 'norec'); assert.equal(p.best.score, 80);
  p = pickOne({fit: [], list: []}, rec); assert.equal(p.q, 'none'); assert.equal(p.best, null);
});
test('data/pattern-stats.json: Backtest Lab ka record, XAUUSD 15m maujood', async () => {
  const {readFileSync} = await import('node:fs');
  const S = JSON.parse(readFileSync('data/pattern-stats.json', 'utf8'));
  assert.ok(S.rec['XAUUSD|15min'] && S.data.XAUUSD.days > 50);
  Object.values(S.rec).forEach(v => Object.values(v.pat).forEach(x => { if(x.ok) assert.ok(x.n >= 30 && x.R >= 0.1 && x.RA >= 0.05 && x.RB >= 0.05) }));
});
