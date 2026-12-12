/* 🤖 AGENT page — pure logic (koi network nahi). AGENT v1.0.0 (app v1.48.0) — user 9 Dec 2026:
   "ek trade aur baaki sab uska decision is tarah dikhe ki final trade lena aasaan ho" (AT Trading AI Agent jaisa).
   10 alag-alag type ke engine (trend, momentum, structure, breakout, reversal, levels, session, candle…) har market par ▲ / ▼ / · vote dete hain.
   NAKLI score nahi: har engine ki ASLI accuracy isi pair ki pichhli candles se (walk-forward — sirf us waqt tak ka data),
   aur final trade (BUY LIMIT / SELL LIMIT, Entry / SL / TP1 / TP2) ka niyam bhi pichhli candles par chala kar uska record.
   Hamesha EK final trade (NO TRADE nahi) — saath me quality: ✅ PAKKA / ⚠ KAMZOR / ℹ KAM DATA.
   v1.1.0 (app v1.48.2, user "Final" 11 Dec 2026 — audit: gold 101 din par v1.0 ka faisla ghaate me, PAKKA bhi):
   (1) record IMAANDAR: spread gina (BUY ask par bhare / SELL ask par band) + LIMIT tabhi bhara jab bhaav 0.1 ATR aage gaya (sirf chhoo kar laute = nahi bhara)
   (2) lamba record (chune pair ka TwelveData 5000 candle) — PAKKA tabhi jab 50+ trade ka record pass ho
   (3) 10 engine = 3 SAMOOH (Trend 7 · Palat 1 · Level/Candle 2): "7/10" ek hi baat 7 baar thi; ab disha + agreement samooh se (x/3)
   (4) PAKKA nahi = ⛔ NO TRADE (Setting se band ho sakta hai).
   v1.2.0 (app v1.49.2, user 12 Dec 2026 "V1.2"): faisla PHIR v1.0 jaisa — hamesha EK BUY / SELL LIMIT (NO TRADE hataya), disha = 10 engine ka
   wazan wala vote, agreement x/10, ✅ / ⚠ / ℹ v1.0 ke niyam. Par record v1.1 jaisa IMAANDAR rehta hai: spread gina + sakht fill + lamba record. */
import {ema, atrSeries} from './engine.js';

export const AG_VERSION = '1.2.0';
export const MKTS = ['XAU/USD', 'EUR/USD', 'GBP/USD', 'USD/JPY', 'USD/CHF', 'USD/CAD', 'AUD/USD', 'NZD/USD'];
export const SHORT = {'XAU/USD': 'XAU', 'EUR/USD': 'EUR', 'GBP/USD': 'GBP', 'USD/JPY': 'JPY', 'USD/CHF': 'CHF', 'USD/CAD': 'CAD', 'AUD/USD': 'AUD', 'NZD/USD': 'NZD'};
export const ENGINES = [
  {k: 'trend', ic: '📈', n: 'Trend', s: 'EMA 20 / 50 ki disha'},
  {k: 'htf', ic: '🏔', n: 'Bada Trend', s: '1H (1H chart par H4) EMA 50'},
  {k: 'mom', ic: '⚡', n: 'Momentum', s: 'RSI 14: 55 se upar / 45 se neeche'},
  {k: 'macd', ic: '🌊', n: 'MACD', s: 'Histogram ki taraf + badh raha'},
  {k: 'struct', ic: '🪜', n: 'Structure', s: 'HH + HL ya LH + LL'},
  {k: 'brk', ic: '🚀', n: 'Breakout', s: '20 candle ka high / low toota'},
  {k: 'rev', ic: '🔄', n: 'Reversal', s: 'Bollinger ke bahar + RSI extreme (ulta)'},
  {k: 'lvl', ic: '🧱', n: 'Levels', s: 'Support / resistance ke paas'},
  {k: 'sess', ic: '🕐', n: 'Session', s: 'Asia range ke upar / neeche'},
  {k: 'candle', ic: '🕯', n: 'Candle', s: 'Engulfing / 3 candle ek taraf'}
];
export const engName = k => (ENGINES.find(e => e.k === k) || {n: k}).n;
export const TFMS = {'1min': 60e3, '5min': 300e3, '15min': 900e3, '1h': 3600e3, '4h': 4 * 3600e3, '1day': 864e5};
export const HZ = {'5min': 6, '15min': 4, '1h': 4};             /* engine sahi / galat: itni candle baad bhaav kis taraf (30 min / 1 ghanta / 4 ghante) */
export const PEND = {'5min': 24, '15min': 8, '1h': 4};          /* LIMIT 2 ghante me na bhare = nahi bhara */
export const HOLD = {'5min': 288, '15min': 96, '1h': 24};       /* bhara trade 24 ghante tak (paper jaisa) */
export const WARM = 60;
/* v1.1: 3 samooh — ek samooh = ek raay */
export const GROUPS = [
  {k: 'trend', ic: '📈', n: 'Trend', e: ['trend', 'htf', 'mom', 'macd', 'struct', 'brk', 'sess']},
  {k: 'rev', ic: '🔄', n: 'Palat', e: ['rev']},
  {k: 'lc', ic: '🧱', n: 'Level / Candle', e: ['lvl', 'candle']}
];
export const MINREC = 10;                                       /* v1.2: v1.0 jaisa — PAKKA ke liye record me kam se kam itne trade */
export const FILL_ATR = 0.1;                                    /* LIMIT bhara = bhaav entry se itne ATR aage gaya */
/* record ka spread (Exness standard jaisa, bhaav me). Live spread pal-pal badalta — record ke liye ye tay */
export const spOf = sym => sym === 'XAU/USD' ? 0.25 : /JPY/.test(sym) ? 0.012 : 0.00012;

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const sgn = v => v > 0 ? 1 : v < 0 ? -1 : 0;
const r2 = v => Math.round(v * 100) / 100;

/* ---------- indicator series (har candle ki value, sirf pichhla data) ---------- */
export function rsiS(c, n = 14){
  const out = new Array(c.length).fill(50); let g = 0, l = 0;
  for(let i = 1; i < c.length; i++){
    const d = c[i] - c[i - 1], up = Math.max(d, 0), dn = Math.max(-d, 0);
    if(i <= n){ g += up / n; l += dn / n } else { g = (g * (n - 1) + up) / n; l = (l * (n - 1) + dn) / n }
    if(i >= n) out[i] = l === 0 ? 100 : 100 - 100 / (1 + g / l);
  }
  return out;
}
export function macdS(c){
  const a = ema(c, 12), b = ema(c, 26), line = a.map((v, i) => v - b[i]), sig = ema(line, 9);
  return line.map((v, i) => v - sig[i]);
}
function bbS(c, n = 20, k = 2){
  const up = [], lo = [];
  for(let i = 0; i < c.length; i++){
    const s = c.slice(Math.max(0, i - n + 1), i + 1), m = s.reduce((p, x) => p + x, 0) / s.length;
    const sd = Math.sqrt(s.reduce((p, x) => p + (x - m) ** 2, 0) / s.length);
    up.push(m + k * sd); lo.push(m - k * sd);
  }
  return {up, lo};
}
/* pivot high / low (dono taraf k candle). conf = jis candle par pakka hua (i + k) — usse pehle istemaal nahi */
export function pivots(b, k = 3){
  const out = [];
  for(let i = k; i < b.length - k; i++){
    let hi = true, lo = true;
    for(let j = i - k; j <= i + k; j++){
      if(j === i) continue;
      if(b[j].h > b[i].h || (j < i && b[j].h === b[i].h)) hi = false;
      if(b[j].l < b[i].l || (j < i && b[j].l === b[i].l)) lo = false;
    }
    if(hi) out.push({i, conf: i + k, t: b[i].t, p: b[i].h, type: 'H'});
    if(lo) out.push({i, conf: i + k, t: b[i].t, p: b[i].l, type: 'L'});
  }
  return out;
}
/* 1H -> H4 / D1 (UTC) */
export function group(b, ms){
  const out = [];
  (b || []).forEach(x => {
    const k = Math.floor(x.t / ms) * ms, L = out[out.length - 1];
    if(L && L.t === k){ L.h = Math.max(L.h, x.h); L.l = Math.min(L.l, x.l); L.c = x.c }
    else out.push({t: k, o: x.o, h: x.h, l: x.l, c: x.c});
  });
  return out;
}

/* ---------- taiyari: ek market ki saari series ---------- */
export function prep(b, hb, tf){
  const n = b.length, c = b.map(x => x.c), tfMs = TFMS[tf] || 900e3;
  const htfMs = tf === '1h' ? TFMS['4h'] : TFMS['1h'];
  const H = tf === '1h' ? group(hb || b, htfMs) : (hb || []);
  const hc = H.map(x => x.c), he = ema(hc.length ? hc : [0], 50);
  const hIdx = new Array(n); let j = -1;
  for(let i = 0; i < n; i++){ while(j + 1 < H.length && H[j + 1].t + htfMs <= b[i].t + tfMs) j++; hIdx[i] = j }
  const dhi = new Array(n).fill(NaN), dlo = new Array(n).fill(NaN);
  for(let i = 20; i < n; i++){ let h = -Infinity, l = Infinity; for(let k = i - 20; k < i; k++){ h = Math.max(h, b[k].h); l = Math.min(l, b[k].l) } dhi[i] = h; dlo[i] = l }
  /* Asia range (UTC 00–07) har din ka */
  const asia = {};
  b.forEach(x => { const d = Math.floor(x.t / 864e5) * 864e5; if(x.t + tfMs <= d + 7 * 3600e3){ const A = asia[d] || (asia[d] = {h: -Infinity, l: Infinity, n: 0}); A.h = Math.max(A.h, x.h); A.l = Math.min(A.l, x.l); A.n++ } });
  return {b, n, c, tf, tfMs, e20: ema(c, 20), e50: ema(c, 50), a: atrSeries(b, 14), r: rsiS(c), mh: macdS(c), bb: bbS(c), piv: pivots(b, 3),
    H, he, hIdx, dhi, dlo, asia};
}

/* ---------- 10 engine: candle i par vote (+1 ▲, −1 ▼, 0 ·) ---------- */
export function votesAt(X, i){
  const b = X.b, x = b[i], c = x.c, a = X.a[i] || 1e-9, out = [];
  const add = (k, v, why) => out.push({k, v, why});
  /* 1 trend */
  { const up = X.e20[i] > X.e50[i] && X.e20[i] > X.e20[i - 3] && c > X.e50[i], dn = X.e20[i] < X.e50[i] && X.e20[i] < X.e20[i - 3] && c < X.e50[i];
    add('trend', up ? 1 : dn ? -1 : 0, up ? 'EMA 20 > 50, dono upar' : dn ? 'EMA 20 < 50, dono neeche' : 'EMA aapas me uljhe') }
  /* 2 bada trend */
  { const j = X.hIdx[i];
    if(j < 25) add('htf', 0, 'bade TF ki candles kam');
    else{ const hc = X.H[j].c, he = X.he[j], sl = he - X.he[Math.max(0, j - 5)];
      const v = hc > he && sl > 0 ? 1 : hc < he && sl < 0 ? -1 : 0;
      add('htf', v, v > 0 ? 'bade TF par bhaav EMA 50 ke upar, EMA badh raha' : v < 0 ? 'bade TF par bhaav EMA 50 ke neeche, EMA gir raha' : 'bade TF par saaf disha nahi') } }
  /* 3 momentum */
  { const r = X.r[i]; add('mom', r > 55 ? 1 : r < 45 ? -1 : 0, 'RSI ' + Math.round(r)) }
  /* 4 macd */
  { const h = X.mh[i], hp = X.mh[i - 1], v = h > 0 && h >= hp ? 1 : h < 0 && h <= hp ? -1 : 0;
    add('macd', v, v > 0 ? 'histogram + aur badh raha' : v < 0 ? 'histogram − aur gir raha' : 'histogram palat raha') }
  /* 5 structure */
  { const P = X.piv.filter(p => p.conf <= i && p.i >= i - 150), Hs = P.filter(p => p.type === 'H').slice(-2), Ls = P.filter(p => p.type === 'L').slice(-2);
    let v = 0, why = 'swing kam';
    if(Hs.length === 2 && Ls.length === 2){
      const hh = Hs[1].p > Hs[0].p, hl = Ls[1].p > Ls[0].p;
      v = hh && hl ? 1 : !hh && !hl ? -1 : 0;
      why = v > 0 ? 'Higher High + Higher Low' : v < 0 ? 'Lower High + Lower Low' : (hh ? 'HH par LL' : 'LH par HL') + ' — mila-jula';
    }
    add('struct', v, why) }
  /* 6 breakout */
  { let v = 0, why = '20 candle range ke andar';
    if(isFinite(X.dhi[i])){
      const mid = (X.dhi[i] + X.dlo[i]) / 2;
      if(c > X.dhi[i]){ v = 1; why = '20 candle ka high toota' }
      else if(c < X.dlo[i]){ v = -1; why = '20 candle ka low toota' }
      else for(let k = i - 1; k >= Math.max(20, i - 5); k--){
        if(X.c[k] > X.dhi[k] && c > mid){ v = 1; why = `${i - k} candle pehle high toota, bhaav upar tika`; break }
        if(X.c[k] < X.dlo[k] && c < mid){ v = -1; why = `${i - k} candle pehle low toota, bhaav neeche tika`; break }
      }
    }
    add('brk', v, why) }
  /* 7 reversal (ulta) */
  { const up = X.bb.up[i], lo = X.bb.lo[i], pb = up > lo ? (c - lo) / (up - lo) : 0.5, r = X.r[i];
    const v = pb < 0.05 && r < 35 ? 1 : pb > 0.95 && r > 65 ? -1 : 0;
    add('rev', v, v > 0 ? 'Bollinger ke neeche + RSI ' + Math.round(r) + ' — bounce' : v < 0 ? 'Bollinger ke upar + RSI ' + Math.round(r) + ' — girawat' : 'extreme nahi') }
  /* 8 levels */
  { const P = X.piv.filter(p => p.conf <= i && p.i >= i - 120);
    const sup = P.filter(p => p.type === 'L' && p.p < c).reduce((m, p) => Math.max(m, p.p), -Infinity);
    const res = P.filter(p => p.type === 'H' && p.p > c).reduce((m, p) => Math.min(m, p.p), Infinity);
    const dS = (c - sup) / a, dR = (res - c) / a;
    const v = dS < 0.6 && dR > 1.5 ? 1 : dR < 0.6 && dS > 1.5 ? -1 : 0;
    add('lvl', v, v > 0 ? `support ${r2(dS)} ATR neeche, upar jagah` : v < 0 ? `resistance ${r2(dR)} ATR upar, neeche jagah` : 'dono level ke beech') }
  /* 9 session */
  { const d = Math.floor(x.t / 864e5) * 864e5, A = X.asia[d];
    let v = 0, why = 'Asia session chal raha';
    if(x.t + X.tfMs > d + 7 * 3600e3){
      if(A && A.n >= 2){ v = c > A.h ? 1 : c < A.l ? -1 : 0; why = v > 0 ? 'Asia high ke upar' : v < 0 ? 'Asia low ke neeche' : 'Asia range ke andar' }
      else why = 'Asia range nahi mili';
    }
    add('sess', v, why) }
  /* 10 candle */
  { const p = b[i - 1], g = z => z.c > z.o, r = z => z.c < z.o;
    let v = 0, why = 'saaf candle signal nahi';
    if(r(p) && g(x) && x.c >= p.o && x.o <= p.c){ v = 1; why = 'Bullish engulfing' }
    else if(g(p) && r(x) && x.c <= p.o && x.o >= p.c){ v = -1; why = 'Bearish engulfing' }
    else{ const q = b[i - 2];
      if(g(q) && g(p) && g(x) && x.c > p.c && p.c > q.c){ v = 1; why = '3 hari candle, close upar-upar' }
      else if(r(q) && r(p) && r(x) && x.c < p.c && p.c < q.c){ v = -1; why = '3 laal candle, close neeche-neeche' } }
    add('candle', v, why) }
  return out;
}

/* ---------- vote jodna: asli accuracy ke hisaab se wazan ----------
   st[k] = {h, m} (sahi / galat). Kam data (< 15) = 0.5 wazan; 50% se kam sahi = 0 (gina nahi); 60% = 1, 70%+ = 2 */
export const wOf = S => { const n = S ? S.h + S.m : 0; return n < 15 ? 0.5 : r2(clamp((S.h / n - 0.5) * 10, 0, 2)) };
export function decide(V, st, on = {}){
  let sc = 0, ws = 0, up = 0, dn = 0, act = 0;
  for(const e of V){
    if(on[e.k] === false) continue;
    act++; const w = wOf(st[e.k]);
    if(e.v > 0) up++; else if(e.v < 0) dn++;
    sc += e.v * w; ws += w;
  }
  const tb = (V.find(e => e.k === 'htf') || {}).v || (V.find(e => e.k === 'trend') || {}).v || 0;
  /* v1.1: har samooh ka wazan wala jod = us samooh ki ek raay; disha = samooh ki raay ka jod (barabar ho to purana niyam) */
  const G = GROUPS.map(g => { let s = 0, n = 0;
    for(const e of V){ if(!g.e.includes(e.k) || on[e.k] === false) continue; n++; s += e.v * wOf(st[e.k]) }
    return {k: g.k, v: Math.abs(s) < 1e-9 ? 0 : sgn(s), n} });
  /* v1.2: disha phir v1.0 jaisi — 10 engine ka wazan wala jod (samooh sirf jaankari) */
  const dir = sc > 1e-9 ? 'BUY' : sc < -1e-9 ? 'SELL' : up > dn ? 'BUY' : dn > up ? 'SELL' : tb < 0 ? 'SELL' : 'BUY';
  const agree = dir === 'BUY' ? up : dn, against = dir === 'BUY' ? dn : up, sd = dir === 'BUY' ? 1 : -1;
  return {dir, agree, against, act, score: r2(sc), wpct: ws > 0 ? Math.round(Math.abs(sc) / ws * 100) : 0,
    grp: G, agreeG: G.filter(g => g.v === sd).length, againstG: G.filter(g => g.v === -sd).length, actG: G.filter(g => g.n).length};
}

/* ---------- LIMIT plan: BUY = neeche support par, SELL = upar resistance par ---------- */
export function planAt(X, i, dir, px){
  const s = dir === 'BUY' ? 1 : -1, a = X.a[i] || 1e-9, base = px > 0 ? px : X.c[i];
  const L = X.piv.filter(p => p.conf <= i && p.i >= i - 120 && p.type === (s > 0 ? 'L' : 'H') && s * (base - p.p) >= 0.25 * a && s * (base - p.p) <= 1.2 * a)
    .sort((x, y) => s * (y.p - x.p));                      /* bhaav ke sabse paas wala */
  let entry, sl, lvl = null;
  if(L.length){ lvl = L[0].p; entry = lvl + s * 0.05 * a; sl = s > 0 ? Math.min(entry - a, lvl - 0.3 * a) : Math.max(entry + a, lvl + 0.3 * a) }
  else{ entry = base - s * 0.5 * a; sl = entry - s * a }
  const risk = Math.abs(entry - sl);
  return {dir, type: 'LIMIT', entry, sl, tp1: entry + s * risk, tp2: entry + s * 2 * risk, risk, lvl, a};
}

/* ---------- ek trade pichhli candles par: PENDING -> bhara -> TP1 / SL / 24 ghante ---------- */
/* v1.1: o = {sp, fb}. Candles = BID. BUY ask (bid + sp) par bharta, bid par band; SELL bid par bharta, ask par band.
   fb = LIMIT bharne ke liye bhaav entry se itna aage jaaye (sirf chhoo kar laute = nahi bhara). sp = fb = 0 -> v1.0 jaisa */
export function simTrade(b, i, P, pend, hold, o = {}){
  const s = P.dir === 'BUY' ? 1 : -1, sp = o.sp || 0, fb = o.fb || 0, ex = s < 0 ? sp : 0; let f = -1;
  for(let k = i + 1; k < b.length; k++){
    const x = b[k], el = x.l + ex, eh = x.h + ex;
    if(f < 0){
      if(k > i + pend) return {res: 'NOFILL', R: 0, endI: k - 1};
      if(s > 0 ? x.l + sp <= P.entry - fb : x.h >= P.entry + fb){ f = k; if(s > 0 ? el <= P.sl : eh >= P.sl) return {res: 'SL', R: -1, endI: k, fillI: k} }
      continue;
    }
    if(s > 0 ? el <= P.sl : eh >= P.sl) return {res: 'SL', R: -1, endI: k, fillI: f};
    if(s > 0 ? eh >= P.tp1 : el <= P.tp1) return {res: 'TP', R: 1, endI: k, fillI: f, tp2: s > 0 ? eh >= P.tp2 : el <= P.tp2};
    if(k - f >= hold) return {res: 'TIME', R: r2(s * (x.c + ex - P.entry) / P.risk), endI: k, fillI: f};
  }
  return {res: f < 0 ? 'PEND' : 'OPEN', R: 0, endI: b.length - 1};
}

/* ---------- ek market ka poora analysis ---------- */
/* opts: sp = record ka spread (bhaav me), strict = sakht fill (0.1 ATR), ext = lamba analysis (TwelveData) — uska wazan (st) + record */
export function analyzeMarket(b, hb, {tf = '15min', px = 0, on = {}, sp = 0, strict = true, ext = null} = {}){
  const X = prep(b, hb, tf), n = X.n;
  if(n < WARM + 40) return {err: `Sirf ${n} candle — kam se kam ${WARM + 40} chahiye`};
  const H = HZ[tf] || 4, st = Object.fromEntries(ENGINES.map(e => [e.k, {h: 0, m: 0}])), VV = [], trades = [];
  let busy = -1, simOn = true;
  for(let i = WARM; i < n; i++){
    VV[i] = votesAt(X, i);
    const j = i - H;
    if(j >= WARM){ const mv = X.c[i] - X.c[j];
      if(Math.abs(mv) > 0.1 * X.a[j]) VV[j].forEach(e => { if(e.v) (sgn(mv) === e.v ? st[e.k].h++ : st[e.k].m++) }) }
    if(simOn && i < n - 1 && i > busy && i >= WARM + 30){
      const d = decide(VV[i], st, on), P = planAt(X, i, d.dir, X.c[i]), r = simTrade(b, i, P, PEND[tf] || 8, HOLD[tf] || 96, {sp, fb: strict ? FILL_ATR * X.a[i] : 0});
      if(r.res === 'TP' || r.res === 'SL' || r.res === 'TIME'){ trades.push({i, t: b[i].t, dir: d.dir, agree: d.agree, agreeG: d.agreeG, res: r.res, R: r.R, tp2: !!r.tp2}); busy = r.endI }
      else if(r.res === 'NOFILL') busy = r.endI;
      else simOn = false;                                    /* aage data nahi — trade ka hisaab yahin tak */
    }
  }
  const W = ext && ext.st ? ext.st : st;                       /* v1.1: lamba data ho to wazan usi ka */
  const i = n - 1, V = VV[i], d = decide(V, W, on), P = planAt(X, i, d.dir, px);
  /* LIMIT hamesha bhaav ke sahi taraf (BUY neeche, SELL upar) */
  const s = d.dir === 'BUY' ? 1 : -1, live = px > 0 ? px : X.c[i];
  if(s * (live - P.entry) < 0.1 * P.a){ const sh = P.entry - (live - s * 0.1 * P.a); P.entry -= sh; P.sl -= sh; P.tp1 -= sh; P.tp2 -= sh; P.lvl = null }
  const eng = ENGINES.map(E => { const v = V.find(x => x.k === E.k), S = W[E.k], nn = S.h + S.m;
    return {k: E.k, v: on[E.k] === false ? 0 : v.v, off: on[E.k] === false, why: v.why, n: nn, acc: nn ? Math.round(S.h / nn * 100) : null, w: r2(wOf(S))} });
  const own = recOf(trades), rec = ext && ext.rec ? ext.rec : own;
  return {at: Date.now(), tf, px: live, a: X.a[i], last: b[i].t, n, dir: d.dir, agree: d.agree, against: d.against, act: d.act, score: d.score, wpct: d.wpct,
    grp: d.grp, agreeG: d.agreeG, againstG: d.againstG, actG: d.actG, sp, strict,
    eng, plan: P, rec, recN: ext && ext.rec ? ext.n : n, recLong: !!(ext && ext.rec), ...quality(rec, d), H, st};
}
/* quality (v1.2 = v1.0 ke niyam, record spread ke baad): 10+ trade + pass + kam se kam 5 engine saath + us agreement ka record ghaate ka nahi = ✅ ok */
export function quality(rec, d){
  if(rec.n < MINREC) return {q: 'few', qy: `pichhle sirf ${rec.n} trade`};
  if(!(rec.pct >= 55 && rec.R >= 0.1)) return {q: 'weak', qy: `niyam ka record ${rec.pct}% · ${rec.R >= 0 ? '+' : ''}${rec.R}R (spread ke baad)`};
  if(d.agree < 5) return {q: 'weak', qy: `sirf ${d.agree}/${d.act} engine saath`};
  const bk = rec.bk.find(x => { const [lo, hi] = x.l.split('–').map(Number); return d.agree >= lo && d.agree <= hi });
  if(bk && bk.n >= 5 && bk.R < 0) return {q: 'weak', qy: `${bk.l} agreement ka record ghaate ka (${bk.R}R)`};
  return {q: 'ok', qy: `${rec.n} trade · ${rec.pct}% · ${rec.R >= 0 ? '+' : ''}${rec.R}R · ${d.agree}/${d.act} saath`};
}
export function recOf(T){
  const n = T.length, w = T.filter(x => x.R > 0).length, R = n ? r2(T.reduce((p, x) => p + x.R, 0) / n) : 0;
  const bk = [[0, 4, '0–4'], [5, 6, '5–6'], [7, 8, '7–8'], [9, 10, '9–10']].map(([lo, hi, l]) => { const s = T.filter(x => x.agree >= lo && x.agree <= hi), sw = s.filter(x => x.R > 0).length;   /* v1.2: phir agreement x/10 */
    return {l, n: s.length, pct: s.length ? Math.round(sw / s.length * 100) : null, R: s.length ? r2(s.reduce((p, x) => p + x.R, 0) / s.length) : null} });
  return {n, w, pct: n ? Math.round(w / n * 100) : 0, R, tp2: T.filter(x => x.tp2).length, from: n ? T[0].t : 0, bk};
}

/* ---------- 📍 Levels ---------- */
/* candle-time profile (asli volume nahi): har candle apni range ke bucket me 1 hissa baant-ti hai */
export function profile(b, nb = 24){
  if(!b.length) return null;
  const lo = Math.min(...b.map(x => x.l)), hi = Math.max(...b.map(x => x.h)), st = (hi - lo) / nb || 1e-9, v = new Array(nb).fill(0);
  b.forEach(x => { const f = clamp(Math.floor((x.l - lo) / st), 0, nb - 1), t = clamp(Math.floor((x.h - lo) / st), 0, nb - 1), k = 1 / (t - f + 1); for(let j = f; j <= t; j++) v[j] += k });
  const tot = v.reduce((p, x) => p + x, 0); let poc = v.indexOf(Math.max(...v)), a = poc, z = poc, s = v[poc];
  while(s < 0.7 * tot && (a > 0 || z < nb - 1)){ const L = a > 0 ? v[a - 1] : -1, U = z < nb - 1 ? v[z + 1] : -1; if(U >= L){ z++; s += U } else { a--; s += L } }
  return {rows: v.map((x, j) => ({p: lo + (j + 0.5) * st, v: x})).reverse(), max: Math.max(...v), poc: lo + (poc + 0.5) * st, vah: lo + (z + 1) * st, val: lo + a * st};
}
const roundStep = (px) => px > 500 ? 10 : px > 50 ? 0.5 : 0.005;
export function keyZones(h1, px, now = Date.now()){
  if(!h1 || h1.length < 30) return [];
  const a = atrSeries(h1, 14).slice(-1)[0] || 1e-9, it = [];
  pivots(h1, 3).filter(p => p.i >= h1.length - 240).forEach(p => it.push({p: p.p, s: 'swing'}));
  const D = group(h1, 864e5), today = Math.floor(now / 864e5) * 864e5, prev = D.filter(x => x.t < today).slice(-1)[0];
  if(prev){ it.push({p: prev.h, s: 'kal high'}, {p: prev.l, s: 'kal low'}, {p: prev.h, s: 'kal high'}, {p: prev.l, s: 'kal low'}) }   /* din ka level = 2 gina */
  const A = h1.filter(x => x.t >= today && x.t < today + 7 * 3600e3);
  if(A.length){ it.push({p: Math.max(...A.map(x => x.h)), s: 'Asia high'}, {p: Math.min(...A.map(x => x.l)), s: 'Asia low'}) }
  const rs = roundStep(px); for(let k = -6; k <= 6; k++){ const r = (Math.round(px / rs) + k) * rs; if(Math.abs(r - px) <= 8 * a) it.push({p: r, s: 'gol number'}) }
  it.sort((x, y) => x.p - y.p);
  const cl = [];
  it.forEach(x => { const L = cl[cl.length - 1]; if(L && x.p - L.hi <= 0.35 * a){ L.items.push(x); L.hi = x.p } else cl.push({lo: x.p, hi: x.p, items: [x]}) });
  return cl.map(c => { const n = c.items.length, p = c.items.reduce((s, x) => s + x.p, 0) / n;
    return {p, n, grade: n >= 5 ? 'MAJOR' : n >= 3 ? 'STRONG' : n >= 2 ? 'MINOR' : '', src: [...new Set(c.items.map(x => x.s))], dist: p - px, u: r2((p - px) / a)} })
    .filter(z => z.n >= 2).sort((x, y) => (y.n - x.n) || (Math.abs(x.dist) - Math.abs(y.dist))).slice(0, 8);
}
/* stop pools: barabar high / low (jinke upar / neeche stop jama) — jo abhi tak nahi toote */
export function stopPools(b, px){
  const a = atrSeries(b, 14).slice(-1)[0] || 1e-9, P = pivots(b, 3), out = [];
  ['H', 'L'].forEach(T => {
    const ps = P.filter(p => p.type === T).sort((x, y) => x.p - y.p), g = [];
    ps.forEach(p => { const L = g[g.length - 1]; if(L && Math.abs(p.p - L.p) <= 0.15 * a){ L.list.push(p); L.p = (L.p * (L.list.length - 1) + p.p) / L.list.length } else g.push({p: p.p, list: [p]}) });
    g.forEach(G => {
      const lastI = Math.max(...G.list.map(x => x.i)), lvl = T === 'H' ? Math.max(...G.list.map(x => x.p)) : Math.min(...G.list.map(x => x.p));
      const after = b.slice(lastI + 1), taken = T === 'H' ? after.some(x => x.h > lvl) : after.some(x => x.l < lvl);
      if(!taken) out.push({p: lvl, side: lvl > px ? 'Upar' : 'Neeche', type: G.list.length >= 2 ? 'Equal' : 'Single', n: G.list.length, dist: lvl - px});
    });
  });
  const up = out.filter(x => x.dist > 0).sort((x, y) => x.dist - y.dist).slice(0, 5), dn = out.filter(x => x.dist <= 0).sort((x, y) => y.dist - x.dist).slice(0, 5);
  return [...up.reverse(), ...dn];
}
/* open gaps (FVG): 3 candle ka khaali hissa jo abhi poora nahi bhara */
export function openGaps(b){
  const a = atrSeries(b, 14).slice(-1)[0] || 1e-9, out = [], n = b.length;
  for(let i = Math.max(2, n - 200); i < n; i++){
    const x = b[i - 2], z = b[i];
    let G = null;
    if(x.h < z.l && z.l - x.h >= 0.15 * a) G = {dir: 'BULL', lo: x.h, hi: z.l};
    else if(x.l > z.h && x.l - z.h >= 0.15 * a) G = {dir: 'BEAR', lo: z.h, hi: x.l};
    if(!G) continue;
    let filled = false, touched = false;
    for(let k = i + 1; k < n; k++){
      if(G.dir === 'BULL'){ if(b[k].l <= G.lo){ filled = true; break } if(b[k].l < G.hi) touched = true }
      else{ if(b[k].h >= G.hi){ filled = true; break } if(b[k].h > G.lo) touched = true }
    }
    if(!filled) out.push({...G, size: G.hi - G.lo, age: n - 1 - i, touched});
  }
  return out.reverse().slice(0, 6);
}

/* ---------- 📊 Timeframe ladder ---------- */
export function ladderRow(b){
  if(!b || b.length < 8) return null;
  const n = b.length, c = b.map(x => x.c), few = n < 60, [f, s] = n >= 60 ? [20, 50] : n >= 25 ? [5, 13] : [3, 8], W = Math.min(20, n - 1);
  const eF = ema(c, f)[n - 1], eS = ema(c, s)[n - 1], px = c[n - 1];
  const bias = px > eS && eF > eS ? 'BULL' : px < eS && eF < eS ? 'BEAR' : 'MIX';
  const w = b.slice(-W), hi = Math.max(...w.map(x => x.h)), lo = Math.min(...w.map(x => x.l));
  let path = 0; for(let k = n - W; k < n; k++) path += Math.abs(c[k] - c[k - 1]);
  return {bias, mom: Math.round(rsiS(c.slice(-150))[Math.min(n, 150) - 1]), inR: hi > lo ? Math.round((px - lo) / (hi - lo) * 100) : 50,
    q: path > 0 ? r2(Math.abs(c[n - 1] - c[n - 1 - W]) / path) : 0, few};
}
export function alignment(rows){
  const v = rows.filter(Boolean), u = v.filter(r => r.bias === 'BULL').length, d = v.filter(r => r.bias === 'BEAR').length;
  return {u, d, n: v.length, dir: u > d ? 'BULL' : d > u ? 'BEAR' : 'MIX', pct: v.length ? Math.round(Math.max(u, d) / v.length * 100) : 0};
}

/* ---------- 🔗 market links: 1H returns ka correlation ---------- */
export function corr(x, y){
  const n = Math.min(x.length, y.length); if(n < 5) return null;
  const X = x.slice(-n), Y = y.slice(-n), mx = X.reduce((p, v) => p + v, 0) / n, my = Y.reduce((p, v) => p + v, 0) / n;
  let sxy = 0, sx = 0, sy = 0; for(let i = 0; i < n; i++){ sxy += (X[i] - mx) * (Y[i] - my); sx += (X[i] - mx) ** 2; sy += (Y[i] - my) ** 2 }
  return sx > 0 && sy > 0 ? r2(sxy / Math.sqrt(sx * sy)) : null;
}
export function links(base, others){
  const ret = b => { const m = new Map(); for(let i = 1; i < b.length; i++) m.set(b[i].t, Math.log(b[i].c / b[i - 1].c)); return m };
  const R0 = ret(base);
  return others.map(o => {
    const R = ret(o.bars), ts = [...R0.keys()].filter(t => R.has(t)), xs = ts.map(t => R0.get(t)), ys = ts.map(t => R.get(t));
    const L = o.bars[o.bars.length - 1], d0 = o.bars.filter(x => x.t <= L.t - 864e5).slice(-1)[0];
    return {sym: o.sym, last: L.c, chg: d0 ? r2((L.c - d0.c) / d0.c * 100) : null, c1: corr(xs.slice(-24), ys.slice(-24)), c3: corr(xs.slice(-72), ys.slice(-72))};
  });
}

/* ---------- 🕐 Session journal (UTC: Asia 00–07, London 07–12, Overlap 12–16, New York PM 16–21) ---------- */
export const SESS = [['Asia', 0, 7], ['London', 7, 12], ['Overlap', 12, 16], ['New York PM', 16, 21]];
export function sessions(h1, now = Date.now()){
  if(!h1 || !h1.length) return null;
  const today = Math.floor(now / 864e5) * 864e5, days = {};
  h1.forEach(x => { const d = Math.floor(x.t / 864e5) * 864e5; (days[d] = days[d] || []).push(x) });
  const rng = L => L.length ? {h: Math.max(...L.map(x => x.h)), l: Math.min(...L.map(x => x.l)), o: L[0].o, c: L[L.length - 1].c} : null;
  const past = Object.keys(days).map(Number).filter(d => d < today && days[d].length >= 18 && new Date(d).getUTCDay() % 6 !== 0);
  const usual = SESS.map(([nm, s, e]) => {
    let sr = 0, dr = 0, hl = 0, cnt = 0;
    past.forEach(d => { const D = rng(days[d]), S = rng(days[d].filter(x => x.t >= d + s * 3600e3 && x.t < d + e * 3600e3)); if(!D || !S) return;
      cnt++; sr += S.h - S.l; dr += D.h - D.l; if(S.h >= D.h || S.l <= D.l) hl++ });
    return {nm, n: cnt, avg: cnt ? sr / cnt : null, share: dr > 0 ? Math.round(sr / dr * 100) : null, hl: cnt ? Math.round(hl / cnt * 100) : null};
  });
  const T = days[today] || [], hr = new Date(now).getUTCHours();
  const todayS = SESS.map(([nm, s, e]) => { const S = rng(T.filter(x => x.t >= today + s * 3600e3 && x.t < today + e * 3600e3));
    return {nm, live: hr >= s && hr < e, r: S ? S.h - S.l : null, mv: S ? S.c - S.o : null} });
  const asiaToday = todayS[0].r, asiaPast = past.map(d => rng(days[d].filter(x => x.t < d + 7 * 3600e3))).filter(Boolean).map(x => x.h - x.l);
  const A = rng(T.filter(x => x.t < today + 7 * 3600e3));
  return {today: todayS, usual, days: past.length, asia: A, wider: asiaToday !== null && asiaPast.length ? Math.round(asiaPast.filter(v => v < asiaToday).length / asiaPast.length * 100) : null,
    asiaAvg: asiaPast.length ? asiaPast.reduce((p, v) => p + v, 0) / asiaPast.length : null};
}
