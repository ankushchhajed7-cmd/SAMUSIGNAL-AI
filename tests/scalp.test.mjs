import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {bucketOf, candleProb, minuteOf, conditions, condNow, condRecord, noteSuggestion, resolveLog, logStats, newTake, resolveTakes, closeTake, takeStats, SPREAD, TF5, TF1H} from '../src/scalprules.js';

const T = JSON.parse(readFileSync('data/scalp-prob.json', 'utf8'));
const t0 = Date.UTC(2026, 11, 10, 10, 0);
function h1(n, drift, p0 = 4300){ const o = []; let p = p0; for(let i = 0; i < n; i++){ const c = p + drift + Math.sin(i) * 0.3; o.push({t: t0 + i * TF1H, o: p, h: Math.max(p, c) + 1, l: Math.min(p, c) - 1, c}); p = c } return o }

test('table asli data se: 19k+ candle, har khana n = same + opp + doji, % 0–100', () => {
  assert.equal(T.sym, 'XAUUSD'); assert.ok(T.candles > 19000); assert.ok(T.to > T.from);
  for(let m = 1; m <= 4; m++){ assert.equal(T.tab[m].length, 5); T.tab[m].forEach(r => { assert.ok(r.n > 100 && r.same + r.opp <= r.n && r.on <= r.n); assert.ok(r.h1 > 0 && r.h2 > 0) }) }
  assert.ok(T.cond.BUY.n > 1000 && T.cond.SELL.n > 1000);
});
test('bucket: $0.3 / $1 / $2 / $4 kinare', () => {
  assert.equal(bucketOf(0.1), 0); assert.equal(bucketOf(-0.3), 1); assert.equal(bucketOf(1.5), 2); assert.equal(bucketOf(-2), 3); assert.equal(bucketOf(9), 4);
});
test('candleProb: pehla minute = wait, open par = flat, upar = hari zyada, neeche = laal zyada', () => {
  assert.ok(candleProb(T, 0, 1).wait);
  assert.ok(candleProb(T, 2, 0).flat);
  const u = candleProb(T, 2, 1.5), d = candleProb(T, 2, -1.5);
  assert.equal(u.lean, 'BUY'); assert.ok(u.green > u.red); assert.equal(d.lean, 'SELL'); assert.ok(d.red > d.green);
  assert.equal(u.green, d.red); assert.equal(u.n, T.tab[2][2].n);
  assert.ok(u.green + u.red <= 100.05);
  assert.equal(candleProb(T, 7, 1).m, 4);   /* 4 ke baad bhi minute 4 ki row */
  assert.equal(minuteOf(t0, t0 + 125e3), 2);
});
test('chaal badi + minute zyada = % zyada (asli data ka pattern)', () => {
  for(let m = 1; m <= 4; m++) for(let b = 1; b < 5; b++) assert.ok(T.tab[m][b].same / T.tab[m][b].n > T.tab[m][b - 1].same / T.tab[m][b - 1].n);
});
test('aage ki chaal ~50% (koi kamai ka kinara nahi — page yahi chetavni dikhata)', () => {
  for(let m = 1; m <= 4; m++) T.tab[m].forEach(r => { const p = r.on / r.n; assert.ok(p > 0.45 && p < 0.55) });
});
test('condition: chadhta 1H = BUY, girta = SELL, sirf band candle', () => {
  const up = h1(60, 2), dn = h1(60, -2);
  assert.equal(conditions(up).at(-1).dir, 'BUY'); assert.equal(conditions(dn).at(-1).dir, 'SELL');
  const now = up.at(-1).t + 30 * 60e3;   /* aakhri candle abhi khuli */
  assert.equal(condNow(up, now).t, up.at(-2).t);
  assert.equal(condNow(up.slice(0, 10), now), null);
});
test('condRecord: har band 5m candle ko pichhli band 1H ki condition se jodta', () => {
  const H = h1(40, 2), start = H.at(-1).t + TF1H, b5 = [];
  for(let i = 0; i < 12; i++){ const o = 4500 + i, c = i % 3 ? o + 1 : o - 1; b5.push({t: start + i * TF5, o, h: o + 2, l: o - 2, c}) }
  const R = condRecord(b5, H, start + 12 * TF5 + TF1H);
  assert.equal(R.BUY.n, 12); assert.equal(R.BUY.ok, 8); assert.equal(R.SELL.n, 0);
});
test('apna record: ek candle ek baar, minute 1 ke baad; nateeja spread ke baad', () => {
  const log = [], bar = {t: t0, o: 4300, h: 4302, l: 4299, c: 4301.5};
  const p = candleProb(T, 1, 1.5);
  assert.ok(noteSuggestion(log, bar, p, 4301.5, {dir: 'BUY'}, t0 + 70e3));
  assert.ok(!noteSuggestion(log, bar, p, 4301.6, null, t0 + 80e3));
  assert.ok(noteSuggestion([], bar, candleProb(T, 3, 1.5), 4301.5, null, t0 + 190e3));   /* v1.1: kisi bhi minute ka pehla ANALYSIS */
  assert.ok(!noteSuggestion([], bar, candleProb(T, 0, 1.5), 4301.5, null, t0 + 20e3));
  const closedBar = {t: t0, o: 4300, h: 4304, l: 4299, c: 4303};
  assert.ok(resolveLog(log, [closedBar], t0 + TF5 + 1));
  assert.equal(log[0].res, 'OK'); assert.equal(log[0].pl, +(1.5 - SPREAD).toFixed(2));
  const st = logStats(log); assert.equal(st.n, 1); assert.equal(st.okPct, 100);
});
test('✋ liya: BUY ask par, candle close par hisaab; haath se band', () => {
  const bar = {t: t0, o: 4300, h: 4301, l: 4299, c: 4300.5};
  const a = newTake('BUY', bar, 4300.5, 0.2, null, null, t0 + 90e3), b = newTake('SELL', bar, 4300.5, 0.2, null, null, t0 + 90e3);
  assert.equal(a.px, 4300.7); assert.equal(b.px, 4300.5);
  assert.ok(resolveTakes([a], [{t: t0, o: 4300, h: 4303, l: 4299, c: 4302}], t0 + TF5));
  assert.equal(a.res, 'WIN'); assert.equal(a.pl, 1.3);
  assert.ok(closeTake(b, 4301, 0.2, t0 + 100e3)); assert.equal(b.pl, -0.7); assert.equal(b.res, 'LOSS');
  assert.ok(!closeTake(b, 4290, 0.2, t0 + 200e3));
  const s = takeStats([a, b]); assert.equal(s.n, 2); assert.equal(s.w, 1); assert.equal(s.pl, 0.6);
});
