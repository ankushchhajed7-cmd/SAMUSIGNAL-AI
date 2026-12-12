/* ⚡ SCALP 5M ki asli table banata hai -> data/scalp-prob.json
   Chalao: node tools/scalp-prob.mjs <gold M1 data.json>   (data.json = {B: [[t_sec, o, h, l, c, spread], ...]} — SAMU Backtest Lab ka gold M1)
   Sirf POORI 5m candle (5 ke 5 minute maujood) li jaati hai. Har candle, har minute (1–4) par: open se chaal kitni ($ bucket),
   aur candle usi taraf band hui (same) / ulti (opp); yahan se close tak bhaav aage badha (on). Data ko 2 aadhe me bhi (h1 / h2) — sthir hai ya nahi.
   Condition (1H EMA20 + slope 2): har 5m candle se pehle ki aakhri BAND 1H candle -> candle usi rang me band hui? */
import {readFileSync, writeFileSync} from 'node:fs';
import {BUCKETS, bucketOf, conditions, COND} from '../src/scalprules.js';

const B = JSON.parse(readFileSync(process.argv[2], 'utf8')).B, M = new Map(B.map(b => [b[0], b]));
const C = [], seen = new Set();
for(const b of B){
  const t0 = b[0] - b[0] % 300; if(seen.has(t0)) continue; seen.add(t0);
  const m = [0, 1, 2, 3, 4].map(i => M.get(t0 + 60 * i)); if(m.some(x => !x)) continue;
  C.push({t: t0 * 1000, o: m[0][1], c: m[4][4], px: m.map(x => x[4])});
}
const half = C.length >> 1;
function tab(arr){
  const T = {};
  for(let m = 1; m <= 4; m++){
    T[m] = BUCKETS.slice(0, -1).map(() => ({n: 0, same: 0, opp: 0, on: 0}));
    for(const c of arr){
      const mv = c.px[m - 1] - c.o; if(!mv) continue;
      const s = Math.sign(mv), r = T[m][bucketOf(mv)], cl = Math.sign(c.c - c.o), on = Math.sign(c.c - c.px[m - 1]);
      r.n++; if(cl === s) r.same++; else if(cl === -s) r.opp++; if(on === s) r.on++;
    }
  }
  return T;
}
const all = tab(C), A = tab(C.slice(0, half)), Z = tab(C.slice(half)), pc = r => Math.round(1000 * r.same / r.n) / 10;
for(let m = 1; m <= 4; m++) all[m].forEach((r, i) => { r.h1 = pc(A[m][i]); r.h2 = pc(Z[m][i]) });

/* 1H band candles */
const H = []; let cur = null;
for(const b of B){ const t0 = (b[0] - b[0] % 3600) * 1000;
  if(!cur || cur.t !== t0){ if(cur) H.push(cur); cur = {t: t0, o: b[1], h: b[2], l: b[3], c: b[4]} } else { cur.h = Math.max(cur.h, b[2]); cur.l = Math.min(cur.l, b[3]); cur.c = b[4] } }
const K = conditions(H), cond = {BUY: {n: 0, ok: 0, on: 0}, SELL: {n: 0, ok: 0, on: 0}, NONE: {n: 0}};
let j = -1;
for(const c of C){
  while(j + 1 < H.length - 1 && H[j + 1].t + 3600e3 <= c.t) j++;
  const k = j >= 0 ? K[j] : null; if(!k) continue;
  cond[k.dir].n++; if(k.dir === 'NONE') continue;
  const s = k.dir === 'BUY' ? 1 : -1;
  if((c.c - c.o) * s > 0) cond[k.dir].ok++;
  if((c.c - c.px[0]) * s > 0) cond[k.dir].on++;
}
const out = {v: 1, sym: 'XAUUSD', src: 'Exness gold M1 (SAMU Backtest Lab)', from: C[0].t, to: C[C.length - 1].t + 300e3, candles: C.length,
  buckets: BUCKETS.slice(0, -1), cond: Object.assign({rule: `1H EMA${COND.ema} + slope ${COND.slope}`}, cond), tab: all};
writeFileSync(new URL('../data/scalp-prob.json', import.meta.url), JSON.stringify(out));
console.log('candles', C.length, new Date(out.from).toISOString(), '->', new Date(out.to).toISOString());
for(let m = 1; m <= 4; m++) console.log('min', m, all[m].map(r => `${r.n}:${pc(r)}%(${r.h1}/${r.h2}) on ${Math.round(1000 * r.on / r.n) / 10}%`).join(' | '));
console.log('cond', JSON.stringify(cond));
