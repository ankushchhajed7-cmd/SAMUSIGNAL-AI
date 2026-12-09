import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeMarket, votesAt, prep, decide, planAt, simTrade, openGaps, stopPools, keyZones, profile, ladderRow, alignment, sessions, links, corr, ENGINES, wOf} from '../src/agentrules.js';

/* nakli candles: drift = har candle ki chaal */
function gen(n, tfMs, drift, seed = 1, start = Date.UTC(2026, 11, 1), p0 = 3780){
  let x = seed, p = p0; const out = [], rnd = () => { x = (x * 16807) % 2147483647; return x / 2147483647 };
  for(let i = 0; i < n; i++){ const o = p, c = o + drift + (rnd() - 0.5) * 6, h = Math.max(o, c) + rnd() * 2, l = Math.min(o, c) - rnd() * 2; out.push({t: start + i * tfMs, o, h, l, c}); p = c }
  return out;
}
const up = gen(300, 900e3, 0.5), dn = gen(300, 900e3, -0.5, 3), h1u = gen(300, 3600e3, 0.8, 7, Date.UTC(2026, 10, 26)), h1d = gen(300, 3600e3, -0.8, 9, Date.UTC(2026, 10, 26), 4200);

test('10 engine, har ek ka vote -1 / 0 / +1', () => {
  const X = prep(up, h1u, '15min'), V = votesAt(X, 250);
  assert.equal(V.length, ENGINES.length);
  V.forEach(e => assert.ok([-1, 0, 1].includes(e.v) && e.why));
});
test('uptrend = BUY LIMIT bhaav ke neeche, SL neeche, TP upar', () => {
  const px = up[up.length - 1].c, r = analyzeMarket(up, h1u, {tf: '15min', px});
  assert.equal(r.dir, 'BUY');
  assert.ok(r.agree > r.against);
  assert.ok(r.plan.entry < px && r.plan.sl < r.plan.entry && r.plan.tp1 > r.plan.entry && r.plan.tp2 > r.plan.tp1);
  assert.ok(Math.abs((r.plan.tp1 - r.plan.entry) - (r.plan.entry - r.plan.sl)) < 1e-6);   /* TP1 = 1R */
});
test('downtrend = SELL LIMIT bhaav ke upar', () => {
  const px = dn[dn.length - 1].c, r = analyzeMarket(dn, h1d, {tf: '15min', px});
  assert.equal(r.dir, 'SELL');
  assert.ok(r.plan.entry > px && r.plan.sl > r.plan.entry && r.plan.tp1 < r.plan.entry);
});
test('accuracy asli: har engine ka sahi + galat ginti, record trade ginti se', () => {
  const r = analyzeMarket(up, h1u, {tf: '15min'});
  r.eng.forEach(e => { if(e.n) assert.ok(e.acc >= 0 && e.acc <= 100) });
  assert.equal(r.rec.bk.reduce((p, x) => p + x.n, 0), r.rec.n);
  assert.ok(['ok', 'weak', 'few'].includes(r.q));
  if(r.rec.n < 10) assert.equal(r.q, 'few');
});
test('engine OFF = vote 0, faisle me nahi', () => {
  const on = Object.fromEntries(ENGINES.map(e => [e.k, false])); on.trend = true;
  const r = analyzeMarket(up, h1u, {tf: '15min', on});
  assert.equal(r.act, 1);
  r.eng.filter(e => e.k !== 'trend').forEach(e => assert.equal(e.v, 0));
});
test('wazan: 50% se kam = 0, kam data = 0.5, 70% = 2', () => {
  assert.equal(wOf({h: 4, m: 6}), 0.5);
  assert.equal(wOf({h: 40, m: 60}), 0);
  assert.equal(wOf({h: 70, m: 30}), 2);
  const d = decide([{k: 'a', v: 1}, {k: 'b', v: -1}, {k: 'c', v: -1}], {a: {h: 70, m: 30}, b: {h: 40, m: 60}, c: {h: 45, m: 55}});
  assert.equal(d.dir, 'BUY');          /* 2 vote neeche par unka record 50% se kam — sahi engine jeeta */
  assert.equal(d.agree, 1); assert.equal(d.against, 2);
});
test('simTrade: LIMIT bhara -> TP1; nahi bhara -> NOFILL; bhara -> SL', () => {
  const b = [{t: 0, o: 10, h: 10, l: 10, c: 10}, {t: 1, o: 10, h: 10.1, l: 9.4, c: 9.6}, {t: 2, o: 9.6, h: 11.2, l: 9.6, c: 11}];
  assert.equal(simTrade(b, 0, {dir: 'BUY', entry: 9.5, sl: 9, tp1: 10, tp2: 10.5, risk: 0.5}, 5, 50).res, 'TP');
  assert.equal(simTrade(b, 0, {dir: 'BUY', entry: 8, sl: 7, tp1: 9, tp2: 10, risk: 1}, 1, 50).res, 'NOFILL');
  const c = [{t: 0, o: 10, h: 10, l: 10, c: 10}, {t: 1, o: 10, h: 10, l: 9.4, c: 9.5}, {t: 2, o: 9.5, h: 9.6, l: 8.8, c: 8.9}];
  assert.equal(simTrade(c, 0, {dir: 'BUY', entry: 9.5, sl: 9, tp1: 10, tp2: 10.5, risk: 0.5}, 5, 50).res, 'SL');
});
test('open gap (FVG) milta hai, bhar jaaye to hat-ta hai', () => {
  const b = []; for(let i = 0; i < 20; i++) b.push({t: i, o: 100, h: 101, l: 99, c: 100});
  b.push({t: 20, o: 100, h: 101, l: 99, c: 101}, {t: 21, o: 101, h: 106, l: 101, c: 106}, {t: 22, o: 106, h: 108, l: 104, c: 107});
  const g = openGaps(b); assert.equal(g[0].dir, 'BULL'); assert.equal(g[0].lo, 101); assert.equal(g[0].hi, 104);
  b.push({t: 23, o: 107, h: 107, l: 100, c: 100});
  assert.equal(openGaps(b).filter(x => x.lo === 101).length, 0);
});
test('levels: zone, stop pool, profile', () => {
  const px = h1u[h1u.length - 1].c, Z = keyZones(h1u, px, h1u[h1u.length - 1].t);
  Z.forEach(z => { assert.ok(z.n >= 2); assert.ok(['MAJOR', 'STRONG', 'MINOR'].includes(z.grade)) });
  stopPools(up, up[up.length - 1].c).forEach(x => assert.equal(x.side, x.p > up[up.length - 1].c ? 'Upar' : 'Neeche'));
  const pf = profile(up.slice(-96)); assert.ok(pf.val <= pf.poc && pf.poc <= pf.vah);
});
test('ladder + alignment + sessions + links', () => {
  const a = ladderRow(up), b = ladderRow(dn);
  assert.equal(a.bias, 'BULL'); assert.equal(b.bias, 'BEAR');
  assert.equal(alignment([a, a, b, null]).dir, 'BULL');
  const J = sessions(h1u, h1u[h1u.length - 1].t); assert.equal(J.today.length, 4); assert.ok(J.days >= 5);
  assert.equal(corr([1, 2, 3, 4, 5, 6], [2, 4, 6, 8, 10, 12]), 1);
  assert.equal(links(h1u, [{sym: 'X', bars: h1u}])[0].c3, 1);
});
test('quality: kam engine saath = PAKKA nahi', async () => {
  const {quality} = await import('../src/agentrules.js');
  const rec = {n: 20, pct: 70, R: 0.4, bk: [{l: '0–4', n: 8, R: 0.5}, {l: '5–6', n: 6, R: 0.3}, {l: '7–8', n: 6, R: -0.2}, {l: '9–10', n: 0, R: null}]};
  assert.equal(quality(rec, {agree: 2, act: 10}).q, 'weak');
  assert.equal(quality(rec, {agree: 6, act: 10}).q, 'ok');
  assert.equal(quality(rec, {agree: 7, act: 10}).q, 'weak');      /* 7–8 ka record ghaate ka */
  assert.equal(quality({...rec, n: 5}, {agree: 6, act: 10}).q, 'few');
});
