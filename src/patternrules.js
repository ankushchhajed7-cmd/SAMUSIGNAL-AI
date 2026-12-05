/* 🧩 PATTERN page — pure logic (koi network / DOM nahi), tests: tests/pattern.test.mjs
   User (4 Dec 2026): live chart ka analysis 14 alag "chart-column" (pattern) se milao. Jo column fit baithe (score >= minScore),
   USI column ke apne niyam se trade: MARKET / LIMIT / STOP + Entry, SL, TP. Koi fit nahi = NO TRADE.
   Naya pattern jodna = DETECT me ek function + PATTERNS me ek line. */
import {ema, atr} from './engine.js';

export const PT_VERSION = '1.4.0';
export const MIN_SCORE = 70;
export const PATTERNS = [
  {k: 'sr', ic: '📏', n: 'Support / Resistance', s: 'range ke kinare'},
  {k: 'hhhl', ic: '🪜', n: 'HH / HL Structure', s: 'trend ki seedhi'},
  {k: 'm', ic: 'Ⓜ', n: 'M Pattern', s: 'double top'},
  {k: 'w', ic: 'Ⓦ', n: 'W Pattern', s: 'double bottom'},
  {k: 'sd', ic: '🧱', n: 'Supply / Demand', s: 'zone'},
  {k: 'tri', ic: '🔺', n: 'Triangle Breakout', s: 'sikudta bhaav'},
  {k: 'hs', ic: '👤', n: 'Head & Shoulders', s: 'teen top / bottom'},
  {k: 'ch', ic: '🛤', n: 'Trendline Channel', s: 'tirchhi patti'},
  {k: 'sweep', ic: '🧹', n: 'Liquidity Sweep', s: 'stop hunt'},
  {k: 'rt', ic: '🔁', n: 'Break & Retest', s: 'toota level'},
  {k: 'fib', ic: '🌀', n: 'Fibonacci Golden Zone', s: '50–61.8%'},
  {k: 'flag', ic: '🚩', n: 'Flag / Pennant', s: 'pole + jhanda'},
  {k: 'wedge', ic: '📐', n: 'Rising / Falling Wedge', s: 'tirchha sikudna'},
  {k: 'fvg', ic: '🕳', n: 'Fair Value Gap', s: '3 candle gap'}
];
export const patName = k => (PATTERNS.find(p => p.k === k) || {n: k}).n;

/* ---------- madad ---------- */
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const B = dir => dir === 'BUY' ? 1 : -1;

/* swing high / low (dono taraf k candle), lagaatar ek jaise ho to sabse ooncha / neecha rakho — H aur L baari baari */
export function swings(b, k = 3){
  const raw = [];
  for(let i = k; i < b.length - k; i++){
    let hi = true, lo = true;
    for(let j = i - k; j <= i + k; j++){
      if(j === i) continue;
      if(b[j].h > b[i].h || (j < i && b[j].h === b[i].h)) hi = false;
      if(b[j].l < b[i].l || (j < i && b[j].l === b[i].l)) lo = false;
    }
    if(hi) raw.push({i, t: b[i].t, p: b[i].h, type: 'H'});
    if(lo) raw.push({i, t: b[i].t, p: b[i].l, type: 'L'});
  }
  const s = [];
  for(const x of raw){
    const L = s[s.length - 1];
    if(L && L.type === x.type){ if((x.type === 'H' && x.p >= L.p) || (x.type === 'L' && x.p <= L.p)) s[s.length - 1] = x }
    else s.push(x);
  }
  return s;
}

/* trend: EMA50 ka dhalaan (ATR me, 20 candle) + bhaav EMA ke upar / neeche */
export function trendOf(b, a){
  const cl = b.map(x => x.c), e = ema(cl, 50), n = b.length, px = cl[n - 1];
  const slope = a > 0 ? (e[n - 1] - e[Math.max(0, n - 21)]) / a : 0;
  const dir = slope > 0.8 && px > e[n - 1] ? 'UP' : slope < -0.8 && px < e[n - 1] ? 'DOWN' : 'RANGE';
  return {dir, slope: +slope.toFixed(2), ema50: e[n - 1]};
}

/* order ka type: kind 'pull' = bhaav ke wapas aane ka intezaar (LIMIT), 'stop' = breakout abhi baaki (STOP)
   bhaav entry ke paas (0.25 ATR) = MARKET. Breakout ho chuka: 0.6 ATR tak MARKET, usse aage = LIMIT retest par. */
export function orderPlan({dir, entry, sl, tp, px, a, kind}){
  const s = B(dir);
  let type, e = entry;
  if(kind === 'stop'){
    const beyond = s * (px - entry);
    if(beyond < 0) type = 'STOP';
    else if(beyond <= 0.6 * a){ type = 'MARKET'; e = px }
    else type = 'LIMIT';
  }else{
    const dist = s * (px - entry);
    if(Math.abs(dist) <= 0.25 * a){ type = 'MARKET'; e = px }
    else if(dist > 0) type = 'LIMIT';
    else if(s * (px - sl) > 0.5 * Math.abs(entry - sl)){ type = 'MARKET'; e = px }
    else return null;                                         /* bhaav SL ke bahut paas — setup gaya */
  }
  const risk = s * (e - sl), rew = s * (tp - e);
  if(!(risk > 0) || !(rew > 0)) return null;
  return {type, entry: e, sl, tp, rr: +(rew / risk).toFixed(2)};
}

/* ---------- 14 detector — har ek: null ya {dir, score, why[], lv:{entry, sl, tp, kind}, draw} ---------- */
const D = {};

D.sr = ({b, n, a, px, sw, tr}) => {
  const from = n - 80, rec = b.slice(Math.max(0, from));
  const top = Math.max(...rec.map(x => x.h)), bot = Math.min(...rec.map(x => x.l)), w = top - bot;
  if(w < 2.5 * a || w > 15 * a) return null;
  if(Math.abs(tr.slope) > 1.2) return null;                  /* tez trend me range nahi */
  const tol = Math.max(0.4 * a, w * 0.08), ss = sw.filter(x => x.i >= from);
  const tT = ss.filter(x => x.type === 'H' && x.p >= top - tol), tB = ss.filter(x => x.type === 'L' && x.p <= bot + tol);
  if(tT.length < 2 || tB.length < 2) return null;
  if(px > top + 0.3 * a || px < bot - 0.3 * a) return null;
  const pos = (px - bot) / w, dir = pos < 0.5 ? 'BUY' : 'SELL';
  let score = 45 + 7 * Math.min(tT.length + tB.length, 6) - Math.abs(tr.slope) * 6;
  if(pos <= 0.25 || pos >= 0.75) score += 12; else if(pos > 0.35 && pos < 0.65) score -= 10;
  const lv = dir === 'BUY' ? {entry: bot + 0.1 * w, sl: bot - 0.5 * a, tp: top - 0.1 * w, kind: 'pull'}
    : {entry: top - 0.1 * w, sl: top + 0.5 * a, tp: bot + 0.1 * w, kind: 'pull'};
  return {dir, score, lv,
    why: [`Bhaav ${tB.length} baar support aur ${tT.length} baar resistance se palta — range`, `Abhi range ke ${Math.round(pos * 100)}% par (${dir === 'BUY' ? 'support' : 'resistance'} paas)`],
    draw: {lines: [{p: top, c: 'dn', t: 'Resistance'}, {p: bot, c: 'up', t: 'Support'}],
      marks: [...tT.map(x => ({t: x.t, pos: 'above', text: 'R', c: 'dn'})), ...tB.map(x => ({t: x.t, pos: 'below', text: 'S', c: 'up'}))]}};
};

function structLabels(sw){
  const out = []; let lh = null, ll = null;
  sw.forEach(x => {
    if(x.type === 'H'){ out.push({...x, lab: lh === null ? 'H' : x.p > lh ? 'HH' : 'LH'}); lh = x.p }
    else{ out.push({...x, lab: ll === null ? 'L' : x.p > ll ? 'HL' : 'LL'}); ll = x.p }
  });
  return out;
}
D.hhhl = ({b, n, a, px, sw, tr}) => {
  const lab = structLabels(sw.slice(-9)), last = lab.slice(-4);
  if(last.length < 4) return null;
  const hs = lab.filter(x => x.type === 'H'), ls = lab.filter(x => x.type === 'L');
  const lH = hs[hs.length - 1], lL = ls[ls.length - 1];
  if(!lH || !lL) return null;
  const up = lH.lab === 'HH' && lL.lab === 'HL', dn = lH.lab === 'LH' && lL.lab === 'LL';
  if(!up && !dn) return null;
  const dir = up ? 'BUY' : 'SELL', s = B(dir);
  const run = (() => { let c = 0; for(let i = lab.length - 1; i >= 0; i--){ const L = lab[i].lab; if(up ? (L === 'HH' || L === 'HL') : (L === 'LH' || L === 'LL')) c++; else break } return c })();
  const leg = lH.p - lL.p;
  if(leg < 1.5 * a) return null;
  if(up && px < lL.p) return null; if(dn && px > lH.p) return null;   /* structure toota */
  let score = 52 + 6 * Math.min(run, 5) + (s * (px - tr.ema50) > 0 ? 8 : -6) + (s * tr.slope > 0.5 ? 6 : 0);
  const lv = up ? {entry: lL.p + 0.3 * leg, sl: lL.p - 0.3 * a, tp: lH.p + 0.272 * leg, kind: 'pull'}
    : {entry: lH.p - 0.3 * leg, sl: lH.p + 0.3 * a, tp: lL.p - 0.272 * leg, kind: 'pull'};
  return {dir, score, lv,
    why: [up ? `Lagaatar ${run} swing: Higher High + Higher Low — uptrend` : `Lagaatar ${run} swing: Lower High + Lower Low — downtrend`,
      up ? 'Entry pichhle HL ke paas, SL HL ke neeche' : 'Entry pichhle LH ke paas, SL LH ke upar'],
    draw: {segs: lab.slice(1).map((x, i) => ({t1: lab[i].t, p1: lab[i].p, t2: x.t, p2: x.p, c: 'mu'})),
      marks: lab.map(x => ({t: x.t, pos: x.type === 'H' ? 'above' : 'below', text: x.lab, c: /HH|HL/.test(x.lab) ? 'up' : /LH|LL/.test(x.lab) ? 'dn' : 'mu'}))}};
};

/* M / W: do barabar top (bottom), beech ka neckline */
function doubleTB({b, n, a, px, sw}, top){
  const T = top ? 'H' : 'L', idx = sw.map(x => x.type).lastIndexOf(T);
  if(idx < 2) return null;
  const x2 = sw[idx], nk = sw[idx - 1], x1 = sw[idx - 2];
  if(x2.i < n - 40 || x2.i - x1.i < 5) return null;
  const s = top ? 1 : -1, ext = top ? Math.max(x1.p, x2.p) : Math.min(x1.p, x2.p);
  const height = s * ((x1.p + x2.p) / 2 - nk.p), diff = Math.abs(x1.p - x2.p), tol = Math.max(0.6 * a, 0.25 * height);
  if(height < 1.5 * a || diff > tol) return null;
  const after = b.slice(x2.i + 1);
  if(after.some(x => s * ((top ? x.h : x.l) - ext) > 0.3 * a)) return null;      /* naya top bana — pattern khatam */
  if(s * (nk.p - px) > height) return null;                                     /* target pehle hi poora */
  const broken = after.some(x => s * (nk.p - x.c) > 0);
  const dir = top ? 'SELL' : 'BUY';
  let score = 50 + (1 - diff / tol) * 14 + (broken ? 18 : 0) + (height >= 3 * a ? 5 : 0);   /* neckline nahi tooti = 70 se kam */
  const lv = {entry: nk.p - s * 0.1 * a, sl: ext + s * 0.2 * a, tp: nk.p - s * height, kind: 'stop'};
  return {dir, score, lv,
    why: [`${top ? 'Do barabar top' : 'Do barabar bottom'} (fark ${(diff).toFixed(2)}) — ${top ? 'M' : 'W'} bana`, broken ? 'Neckline toot chuki — retest par entry' : 'Neckline abhi nahi tooti — toot-te hi entry (STOP)'],
    draw: {segs: [{t1: x1.t, p1: x1.p, t2: nk.t, p2: nk.p, c: 'mu'}, {t1: nk.t, p1: nk.p, t2: x2.t, p2: x2.p, c: 'mu'}],
      lines: [{p: nk.p, c: 'gold', t: 'Neckline'}],
      marks: [{t: x1.t, pos: top ? 'above' : 'below', text: top ? 'T1' : 'B1', c: 'mu'}, {t: x2.t, pos: top ? 'above' : 'below', text: top ? 'T2' : 'B2', c: 'mu'}]}};
}
D.m = c => doubleTB(c, true);
D.w = c => doubleTB(c, false);

/* Supply / Demand: tez (impulse) candle ke pehle ki base candle = zone; taaza (fresh) zone zyada achha */
function zones({b, n, a}){
  const bodies = b.map(x => Math.abs(x.c - x.o)), out = [];
  for(let i = Math.max(21, n - 90); i < n - 2; i++){
    const avg = bodies.slice(i - 20, i).reduce((p, v) => p + v, 0) / 20, x = b[i], base = b[i - 1];
    if(!(avg > 0) || bodies[i] < 1.8 * avg || x.h - x.l < 1.2 * a) continue;
    const bull = x.c > x.o;
    let top = bull ? Math.max(base.o, base.c) : Math.max(base.h, x.h), bot = bull ? Math.min(base.l, x.l) : Math.min(base.o, base.c);
    if(top - bot < 0.2 * a){ if(bull) bot = top - 0.3 * a; else top = bot + 0.3 * a }
    const later = b.slice(i + 1);
    if(bull ? later.some(y => y.c < bot) : later.some(y => y.c > top)) continue;          /* zone toota */
    const away = bull ? Math.max(...later.map(y => y.h)) - top : bot - Math.min(...later.map(y => y.l));
    if(away < 2 * a) continue;
    const touch = later.slice(2).filter(y => bull ? y.l <= top : y.h >= bot).length;
    out.push({i, t: x.t, bull, top, bot, str: bodies[i] / avg, touch});
  }
  return out;
}
D.sd = c => {
  const {a, px} = c, Z = zones(c);
  const dem = Z.filter(z => z.bull && px >= z.top - 0.1 * a && px - z.top <= 5 * a).sort((x, y) => y.top - x.top)[0];
  const sup = Z.filter(z => !z.bull && px <= z.bot + 0.1 * a && z.bot - px <= 5 * a).sort((x, y) => x.bot - y.bot)[0];
  if(!dem && !sup) return null;
  const dD = dem ? px - dem.top : 1e9, dS = sup ? sup.bot - px : 1e9, z = dD <= dS ? dem : sup, dir = z.bull ? 'BUY' : 'SELL';
  const dist = Math.min(dD, dS);
  let score = 50 + Math.min(z.str, 4) * 4 + (z.touch === 0 ? 12 : z.touch === 1 ? 3 : -10) + (dist <= a ? 12 : dist <= 2.5 * a ? 5 : 0);
  const other = z.bull ? sup : dem;
  const lv = z.bull ? {entry: z.top, sl: z.bot - 0.3 * a, kind: 'pull'} : {entry: z.bot, sl: z.top + 0.3 * a, kind: 'pull'};
  const r = Math.abs(lv.entry - lv.sl);
  lv.tp = other ? (z.bull ? other.bot : other.top) : lv.entry + B(dir) * 2 * r;
  if(B(dir) * (lv.tp - lv.entry) < r) lv.tp = lv.entry + B(dir) * 2 * r;
  const ln = [{p: z.top, c: z.bull ? 'up' : 'dn', t: z.bull ? 'Demand' : 'Supply'}, {p: z.bot, c: z.bull ? 'up' : 'dn', t: ''}];
  if(other) ln.push({p: other.top, c: other.bull ? 'up' : 'dn', t: other.bull ? 'Demand' : 'Supply'}, {p: other.bot, c: other.bull ? 'up' : 'dn', t: ''});
  return {dir, score, lv,
    why: [`${z.bull ? 'Demand' : 'Supply'} zone — yahan se tez ${z.bull ? 'upar' : 'neeche'} ki candle (${z.str.toFixed(1)}× badi)`, z.touch === 0 ? 'Zone taaza hai (dobara nahi chhua)' : `Zone ${z.touch} baar chhua ja chuka`],
    draw: {lines: ln, marks: [{t: z.t, pos: z.bull ? 'below' : 'above', text: z.bull ? 'D' : 'S', c: z.bull ? 'up' : 'dn'}]}};
};

/* Triangle / Wedge: aakhri 2 high aur 2 low se do lakeer */
function lines2({n, a, sw}){
  const H = sw.filter(x => x.type === 'H' && x.i >= n - 60).slice(-2), L = sw.filter(x => x.type === 'L' && x.i >= n - 60).slice(-2);
  /* lakeer pehle 2 ki jagah sabse purane 2 se (zyada touch) — 60 candle me jitne swing, unme pehla aur aakhri */
  const HA = sw.filter(x => x.type === 'H' && x.i >= n - 60), LA = sw.filter(x => x.type === 'L' && x.i >= n - 60);
  if(HA.length >= 3) H[0] = HA[0]; if(LA.length >= 3) L[0] = LA[0];
  if(H.length < 2 || L.length < 2) return null;
  const su = (H[1].p - H[0].p) / (H[1].i - H[0].i), sl = (L[1].p - L[0].p) / (L[1].i - L[0].i);
  const U = i => H[0].p + su * (i - H[0].i), Lo = i => L[0].p + sl * (i - L[0].i);
  const x0 = Math.min(H[0].i, L[0].i), wS = U(x0) - Lo(x0), wN = U(n - 1) - Lo(n - 1);
  if(wS < 2 * a || !(wN > 0) || wN > 0.75 * wS) return null;
  const span = (n - 1 - x0) || 1, nu = su * span / a, nl = sl * span / a;
  const tU = sw.filter(x => x.type === 'H' && x.i >= x0 && Math.abs(x.p - U(x.i)) <= 0.35 * a).length,
    tL = sw.filter(x => x.type === 'L' && x.i >= x0 && Math.abs(x.p - Lo(x.i)) <= 0.35 * a).length;
  return {H, L, su, sl, U, Lo, x0, wS, wN, nu, nl, touch: Math.min(12, 4 * (Math.max(0, tU - 2) + Math.max(0, tL - 2)))};
}
D.tri = c => {
  const {b, n, a, px, tr} = c, g = lines2(c); if(!g) return null;
  if(g.nu > 0.5 && g.nl > 0.5 || g.nu < -0.5 && g.nl < -0.5) return null;        /* dono ek taraf = wedge */
  if(Math.abs(g.nu) > 6 || Math.abs(g.nl) > 6) return null;                      /* bahut tirchhi lakeer = triangle nahi, tez chaal */
  const u = g.U(n - 1), lo = g.Lo(n - 1);
  let dir = px > u ? 'BUY' : px < lo ? 'SELL' : null;
  const broken = !!dir;
  if(!dir) dir = tr.dir === 'UP' ? 'BUY' : tr.dir === 'DOWN' ? 'SELL' : (Math.abs(g.nu) < Math.abs(g.nl) ? (g.nl > 0 ? 'BUY' : 'SELL') : (g.nu < 0 ? 'SELL' : 'BUY'));
  const s = B(dir);
  let score = 50 + (1 - g.wN / g.wS) * 25 + g.touch + (broken ? 12 : 0) + ((tr.dir === 'UP' && s > 0) || (tr.dir === 'DOWN' && s < 0) ? 6 : 0);
  const lv = s > 0 ? {entry: u + 0.1 * a, sl: lo - 0.2 * a, tp: u + 0.1 * a + g.wS, kind: 'stop'} : {entry: lo - 0.1 * a, sl: u + 0.2 * a, tp: lo - 0.1 * a - g.wS, kind: 'stop'};
  const t0 = b[g.x0].t, tn = b[n - 1].t;
  return {dir, score, lv,
    why: [`Bhaav sikud raha — chaudai ${(g.wS).toFixed(2)} se ${(g.wN).toFixed(2)}`, broken ? `${s > 0 ? 'Upar' : 'Neeche'} ki lakeer toot chuki` : `Abhi andar — ${s > 0 ? 'upar' : 'neeche'} tootne par entry (STOP)`],
    draw: {segs: [{t1: t0, p1: g.U(g.x0), t2: tn, p2: u, c: 'dn'}, {t1: t0, p1: g.Lo(g.x0), t2: tn, p2: lo, c: 'up'}]}};
};
D.wedge = c => {
  const {b, n, a, px} = c, g = lines2(c); if(!g) return null;
  const rising = g.nu > 0.5 && g.nl > 0.5, falling = g.nu < -0.5 && g.nl < -0.5;
  if(!rising && !falling) return null;
  if(Math.abs(g.nu) > 14 || Math.abs(g.nl) > 14) return null;
  const dir = falling ? 'BUY' : 'SELL', u = g.U(n - 1), lo = g.Lo(n - 1);
  const broken = falling ? px > u : px < lo;
  let score = 50 + (1 - g.wN / g.wS) * 22 + g.touch + (broken ? 12 : 0);
  const lv = falling ? {entry: u + 0.1 * a, sl: Math.min(lo, g.L[1].p) - 0.2 * a, tp: g.H[0].p, kind: 'stop'}
    : {entry: lo - 0.1 * a, sl: Math.max(u, g.H[1].p) + 0.2 * a, tp: g.L[0].p, kind: 'stop'};
  const t0 = b[g.x0].t, tn = b[n - 1].t;
  return {dir, score, lv,
    why: [falling ? 'Falling wedge — dono lakeer neeche, sikudti hui (upar tootne ka chance)' : 'Rising wedge — dono lakeer upar, sikudti hui (neeche tootne ka chance)', broken ? 'Lakeer toot chuki — retest par entry' : 'Tootne par entry (STOP)'],
    draw: {segs: [{t1: t0, p1: g.U(g.x0), t2: tn, p2: u, c: 'dn'}, {t1: t0, p1: g.Lo(g.x0), t2: tn, p2: lo, c: 'up'}]}};
};

/* Head & Shoulders (upar) / Inverse (neeche) */
function hns({n, a, px, b, sw}, top){
  const T = top ? 'H' : 'L', idx = sw.map(x => x.type).lastIndexOf(T);
  if(idx < 4) return null;
  const [s1, n1, hd, n2, s2] = sw.slice(idx - 4, idx + 1), s = top ? 1 : -1;
  if(s2.i < n - 40) return null;
  if(!(s * (hd.p - s1.p) > 0.5 * a && s * (hd.p - s2.p) > 0.5 * a)) return null;
  const neck = (n1.p + n2.p) / 2, height = s * (hd.p - neck);
  if(Math.abs(n1.p - n2.p) > 1.5 * a || height < 2 * a || Math.abs(s1.p - s2.p) > Math.max(a, 0.3 * height)) return null;
  const after = b.slice(s2.i + 1);
  if(after.some(x => s * ((top ? x.h : x.l) - hd.p) > 0)) return null;
  if(s * (neck - px) > height) return null;
  const broken = after.some(x => s * (neck - x.c) > 0), dir = top ? 'SELL' : 'BUY';
  let score = 58 + (broken ? 14 : 0) + (1 - Math.abs(s1.p - s2.p) / Math.max(a, 0.3 * height)) * 10;
  const lv = {entry: neck - s * 0.1 * a, sl: s2.p + s * 0.3 * a, tp: neck - s * height, kind: 'stop'};
  const pts = [s1, n1, hd, n2, s2];
  return {dir, score, lv,
    why: [top ? 'Teen top — beech wala (head) sabse ooncha' : 'Teen bottom — beech wala (head) sabse neecha (inverse)', broken ? 'Neckline toot chuki — retest par entry' : 'Neckline tootne par entry (STOP)'],
    draw: {segs: pts.slice(1).map((x, i) => ({t1: pts[i].t, p1: pts[i].p, t2: x.t, p2: x.p, c: 'mu'})), lines: [{p: neck, c: 'gold', t: 'Neckline'}],
      marks: [{t: s1.t, pos: top ? 'above' : 'below', text: 'LS', c: 'mu'}, {t: hd.t, pos: top ? 'above' : 'below', text: 'H', c: 'mu'}, {t: s2.t, pos: top ? 'above' : 'below', text: 'RS', c: 'mu'}]}};
}
D.hs = c => { const x = hns(c, true), y = hns(c, false); return x && y ? (x.score >= y.score ? x : y) : x || y };

/* Trendline Channel: aakhri 50 close ki seedhi lakeer + upar / neeche patti */
D.ch = ({b, n, a, px}) => {
  const N = 50; if(n < N) return null;
  const seg = b.slice(n - N), xs = seg.map((_, i) => i), ys = seg.map(x => x.c);
  const mx = (N - 1) / 2, my = ys.reduce((p, v) => p + v, 0) / N;
  let sxy = 0, sxx = 0, syy = 0; xs.forEach((x, i) => { sxy += (x - mx) * (ys[i] - my); sxx += (x - mx) ** 2; syy += (ys[i] - my) ** 2 });
  const m = sxy / sxx, c0 = my - m * mx, r2 = syy > 0 ? (sxy * sxy) / (sxx * syy) : 0;
  if(Math.abs(m) * N < 3 * a || r2 < 0.6) return null;
  const up = Math.max(...seg.map((x, i) => x.h - (c0 + m * i))), lo = Math.min(...seg.map((x, i) => x.l - (c0 + m * i))), w = up - lo;
  if(w < 2 * a || w > 10 * a) return null;
  const reg = c0 + m * (N - 1), U = reg + up, L = reg + lo;
  if(px > U + 0.2 * a || px < L - 0.2 * a) return null;
  const dir = m > 0 ? 'BUY' : 'SELL', pos = (px - L) / w, near = dir === 'BUY' ? pos : 1 - pos;
  let score = 40 + r2 * 40 + (near <= 0.3 ? 12 : near >= 0.7 ? -10 : 0);
  const lv = dir === 'BUY' ? {entry: L + 0.1 * w, sl: L - 0.5 * a, tp: U - 0.1 * w, kind: 'pull'} : {entry: U - 0.1 * w, sl: U + 0.5 * a, tp: L + 0.1 * w, kind: 'pull'};
  const t0 = seg[0].t, tn = seg[N - 1].t;
  return {dir, score, lv,
    why: [`${dir === 'BUY' ? 'Upar' : 'Neeche'} jaati patti (channel), lakeer se mel ${Math.round(r2 * 100)}%`, `Abhi patti ke ${Math.round(pos * 100)}% par`],
    draw: {segs: [{t1: t0, p1: c0 + up, t2: tn, p2: U, c: 'dn'}, {t1: t0, p1: c0 + lo, t2: tn, p2: L, c: 'up'}, {t1: t0, p1: c0, t2: tn, p2: reg, c: 'mu'}]}};
};

/* Liquidity Sweep: pichhla low (high) toda, candle wapas andar band */
D.sweep = ({b, n, a}) => {
  let best = null;
  for(let j = n - 1; j >= Math.max(26, n - 6); j--){
    const win = b.slice(j - 25, j), x = b[j], rng = x.h - x.l; if(!(rng > 0)) continue;
    const rL = Math.min(...win.map(y => y.l)), rH = Math.max(...win.map(y => y.h)), after = b.slice(j + 1);
    if(x.l < rL - 0.05 * a && x.c > rL && !after.some(y => y.c < x.l)){
      const wick = (Math.min(x.o, x.c) - x.l) / rng;
      if(wick >= 0.4){ const sc = 58 + wick * 20 + (j >= n - 3 ? 8 : 0);
        if(!best || sc > best.score) best = {dir: 'BUY', score: sc, x, ref: rL, tgt: rH, wick} }
    }
    if(x.h > rH + 0.05 * a && x.c < rH && !after.some(y => y.c > x.h)){
      const wick = (x.h - Math.max(x.o, x.c)) / rng;
      if(wick >= 0.4){ const sc = 58 + wick * 20 + (j >= n - 3 ? 8 : 0);
        if(!best || sc > best.score) best = {dir: 'SELL', score: sc, x, ref: rH, tgt: rL, wick} }
    }
  }
  if(!best) return null;
  const {dir, x} = best, buy = dir === 'BUY';
  const lv = {entry: (x.h + x.l) / 2, sl: buy ? x.l - 0.2 * a : x.h + 0.2 * a, tp: best.tgt, kind: 'pull'};
  return {dir, score: best.score, lv,
    why: [`Pichhla ${buy ? 'low' : 'high'} ${best.ref.toFixed(2)} toda, phir candle wapas ${buy ? 'upar' : 'neeche'} band — stop hunt`, `Wick candle ka ${Math.round(best.wick * 100)}%`],
    draw: {lines: [{p: best.ref, c: 'mu', t: 'Liquidity'}], marks: [{t: x.t, pos: buy ? 'below' : 'above', text: 'SWEEP', c: buy ? 'up' : 'dn'}]}};
};

/* Break & Retest: swing level toota (close se), bhaav wapas us level ko chhoone aa raha */
D.rt = ({b, n, a, px, sw}) => {
  let best = null;
  for(const L of sw.filter(x => x.i >= n - 100 && x.i < n - 6)){
    const up = L.type === 'H', s = up ? 1 : -1, after = b.slice(L.i + 1);
    const bi = after.findIndex(y => s * (y.c - L.p) > 0.2 * a); if(bi < 0) continue;
    const brk = L.i + 1 + bi; if(brk < n - 20) continue;
    if(b.slice(brk + 1).some(y => s * (y.c - L.p) < -0.3 * a)) continue;
    const d = s * (px - L.p); if(d < -0.2 * a || d > 1.5 * a) continue;
    const body = Math.abs(b[brk].c - b[brk].o), touches = sw.filter(x => x.type === L.type && Math.abs(x.p - L.p) <= 0.4 * a).length;
    const sc = 56 + (touches >= 2 ? 10 : 0) + (body >= a ? 8 : 0) + (d <= 0.5 * a ? 10 : 0);
    if(!best || sc > best.score) best = {L, s, sc, brk, touches};
  }
  if(!best) return null;
  const {L, s} = best, dir = s > 0 ? 'BUY' : 'SELL', entry = L.p + s * 0.1 * a, sl = L.p - s * 0.7 * a;
  return {dir, score: best.sc, lv: {entry, sl, tp: entry + s * 2 * Math.abs(entry - sl), kind: 'pull'},
    why: [`${s > 0 ? 'Resistance' : 'Support'} ${L.p.toFixed(2)} toot gaya${best.touches >= 2 ? ` (${best.touches} baar ka level)` : ''}`, 'Ab bhaav wapas usi level ko chhoone aaya — retest'],
    draw: {lines: [{p: L.p, c: 'gold', t: 'Toota level'}], marks: [{t: b[best.brk].t, pos: s > 0 ? 'above' : 'below', text: 'BREAK', c: s > 0 ? 'up' : 'dn'}]}};
};

/* Fibonacci: trend me aakhri impulse ka 50–61.8% pullback */
D.fib = ({b, n, a, px, tr}) => {
  if(tr.dir === 'RANGE') return null;
  const up = tr.dir === 'UP', from = Math.max(0, n - 70), seg = b.slice(from);
  let iA = 0; seg.forEach((x, i) => { if(up ? x.l < seg[iA].l : x.h > seg[iA].h) iA = i });
  let iB = iA; seg.forEach((x, i) => { if(i > iA && (up ? x.h > seg[iB].h : x.l < seg[iB].l)) iB = i });
  if(iB - iA < 5 || iB > seg.length - 3) return null;
  const A = up ? seg[iA].l : seg[iA].h, Bp = up ? seg[iB].h : seg[iB].l, size = Math.abs(Bp - A);
  if(size < 3 * a) return null;
  const s = up ? 1 : -1, r = s * (Bp - px) / size;
  if(r < 0.3 || r > 0.75) return null;
  const pb = seg.slice(iB + 1);
  if(pb.some(x => s * ((up ? x.l : x.h) - (Bp - s * 0.786 * size)) < 0)) return null;
  const lvl = f => Bp - s * f * size;
  let score = 55 + Math.min(Math.abs(tr.slope), 3) * 4 + (r >= 0.5 && r <= 0.65 ? 14 : 5);
  return {dir: up ? 'BUY' : 'SELL', score, lv: {entry: lvl(0.618), sl: lvl(0.786) - s * 0.25 * a, tp: Bp, kind: 'pull'},
    why: [`${up ? 'Uptrend' : 'Downtrend'} me aakhri chaal ${size.toFixed(2)} ki`, `Bhaav ${Math.round(r * 100)}% wapas aaya — golden zone 50–61.8%`],
    draw: {segs: [{t1: seg[iA].t, p1: A, t2: seg[iB].t, p2: Bp, c: 'mu'}],
      lines: [[0.5, '50%'], [0.618, '61.8%'], [0.786, '78.6%']].map(([f, t]) => ({p: lvl(f), c: f === 0.618 ? 'gold' : 'mu', t}))}};
};

/* Flag: tez seedhi chaal (pole) ke baad chhota ulta / seedha jhanda */
D.flag = ({b, n, a, px}) => {
  let best = null;
  for(let p = n - 5; p >= n - 25 && p > 15; p--){
    for(let len = 3; len <= 12; len++){
      const s0 = p - len; if(s0 < 1) break;
      const move = b[p].c - b[s0].c; if(Math.abs(move) < 4 * a) continue;
      let path = 0; for(let i = s0 + 1; i <= p; i++) path += Math.abs(b[i].c - b[i - 1].c);
      const eff = Math.abs(move) / (path || 1); if(eff < 0.6) continue;
      const fl = b.slice(p + 1); if(fl.length < 4 || fl.length > 20) continue;
      const fh = Math.max(...fl.map(x => x.h)), fL = Math.min(...fl.map(x => x.l)), bull = move > 0;
      const retr = bull ? (b[p].h - fL) / move : (fh - b[p].l) / -move;
      if(fh - fL > 0.5 * Math.abs(move) || retr > 0.5) continue;
      const sc = 54 + eff * 15 + (retr <= 0.382 ? 10 : 0) + (fl.length >= 5 && fl.length <= 15 ? 5 : 0);
      if(!best || sc > best.sc) best = {sc, s0, p, move, fh, fL, bull, eff};
    }
  }
  if(!best) return null;
  const {bull, fh, fL, move} = best;
  const lv = bull ? {entry: fh + 0.1 * a, sl: fL - 0.2 * a, tp: fh + 0.1 * a + Math.abs(move), kind: 'stop'}
    : {entry: fL - 0.1 * a, sl: fh + 0.2 * a, tp: fL - 0.1 * a - Math.abs(move), kind: 'stop'};
  const tF = b[best.p + 1].t, tn = b[n - 1].t;
  return {dir: bull ? 'BUY' : 'SELL', score: best.sc, lv,
    why: [`Tez ${bull ? 'upar' : 'neeche'} ki chaal (pole) ${Math.abs(move).toFixed(2)}, phir chhota jhanda`, `Jhanda ${bull ? 'upar' : 'neeche'} tootne par entry — target = pole jitna`],
    draw: {segs: [{t1: b[best.s0].t, p1: b[best.s0].c, t2: b[best.p].t, p2: b[best.p].c, c: bull ? 'up' : 'dn'},
      {t1: tF, p1: fh, t2: tn, p2: fh, c: 'dn'}, {t1: tF, p1: fL, t2: tn, p2: fL, c: 'up'}]}};
};

/* Fair Value Gap: 3 candle ke beech khaali jagah, abhi bhari nahi */
D.fvg = ({b, n, a, px}) => {
  let best = null;
  for(let i = n - 1; i >= Math.max(2, n - 30); i--){
    const later = b.slice(i + 1);
    const gU = b[i].l - b[i - 2].h, gD = b[i - 2].l - b[i].h, mid = Math.abs(b[i - 1].c - b[i - 1].o);
    if(mid < a) continue;                                                        /* beech ki candle tez honi chahiye */
    if(gU >= 0.35 * a){
      const top = b[i].l, bot = b[i - 2].h;
      if(!later.some(y => y.l <= bot) && px >= bot && px - top <= 4 * a){
        const untouched = !later.some(y => y.l <= top), sc = 54 + Math.min(gU / a, 2) * 10 + (untouched ? 10 : 0) + (i >= n - 12 ? 5 : 0);
        if(!best || sc > best.sc) best = {sc, dir: 'BUY', top, bot, i, gap: gU, tp: Math.max(...b.slice(i).map(y => y.h)), sl: b[i - 1].l - 0.1 * a};
      }
    }
    if(gD >= 0.35 * a){
      const top = b[i - 2].l, bot = b[i].h;
      if(!later.some(y => y.h >= top) && px <= top && bot - px <= 4 * a){
        const untouched = !later.some(y => y.h >= bot), sc = 54 + Math.min(gD / a, 2) * 10 + (untouched ? 10 : 0) + (i >= n - 12 ? 5 : 0);
        if(!best || sc > best.sc) best = {sc, dir: 'SELL', top, bot, i, gap: gD, tp: Math.min(...b.slice(i).map(y => y.l)), sl: b[i - 1].h + 0.1 * a};
      }
    }
  }
  if(!best) return null;
  const {dir, top, bot} = best, buy = dir === 'BUY';
  return {dir, score: best.sc, lv: {entry: (top + bot) / 2, sl: buy ? Math.min(best.sl, bot - 0.2 * a) : Math.max(best.sl, top + 0.2 * a), tp: best.tp, kind: 'pull'},
    why: [`${buy ? 'Upar' : 'Neeche'} ki tez chaal ne ${best.gap.toFixed(2)} ka gap chhoda`, 'Gap abhi bhara nahi — bhaav wapas gap ke beech aane par entry'],
    draw: {lines: [{p: top, c: buy ? 'up' : 'dn', t: 'FVG'}, {p: bot, c: buy ? 'up' : 'dn', t: ''}], marks: [{t: b[best.i - 1].t, pos: buy ? 'below' : 'above', text: 'FVG', c: buy ? 'up' : 'dn'}]}};
};
export const DETECT = D;

/* ---------- poora analysis ---------- */
export function analyzeAll(b, {px, on = {}, minScore = MIN_SCORE, now = Date.now(), perf = {}} = {}){
  if(!b || b.length < 100) throw new Error('Kam se kam 100 candles chahiye');
  const n = b.length, a = atr(b, 14); px = px > 0 ? px : b[n - 1].c;
  const ctx = {b, n, a, px, sw: swings(b, 3)};
  ctx.tr = trendOf(b, a);
  const list = [], miss = [];
  for(const P of PATTERNS){
    if(on[P.k] === false){ miss.push({k: P.k, why: 'Setting me OFF'}); continue }
    let r = null; try{ r = D[P.k](ctx) }catch(e){ r = null }
    if(!r){ miss.push({k: P.k, why: 'Chart me ye pattern nahi mila'}); continue }
    const plan = orderPlan({dir: r.dir, ...r.lv, px, a});
    if(!plan){ miss.push({k: P.k, why: 'Pattern mila par bhaav SL ke paas / setup nikal gaya', score: Math.round(r.score)}); continue }
    if(plan.rr < 0.8){ miss.push({k: P.k, why: `Risk:Reward kam (1:${plan.rr})`, score: Math.round(r.score)}); continue }
    const score = Math.round(clamp(r.score - (plan.rr < 0.9 ? 8 : 0), 0, 98));
    list.push({k: P.k, dir: r.dir, score, why: r.why, plan, kind: r.lv.kind, draw: r.draw || {}, fit: score >= minScore});
  }
  list.sort((x, y) => y.score - x.score);
  /* v1.1.0: user — "3-4 chart = confusion, sirf EK sabse pakka chart". Disha = fit chart ke score ka jod (BUY vs SELL);
     ulti disha ka jod 90% ya zyada = NO TRADE (chart aapas me ulte). Us disha me sabse ooncha (score + paper record ka asar) = FINAL. */
  const fit = list.filter(x => x.fit), sum = d => fit.filter(x => x.dir === d).reduce((p, x) => p + x.score, 0);
  const bS = sum('BUY'), sS = sum('SELL'), dir = bS >= sS ? 'BUY' : 'SELL', same = Math.max(bS, sS), opp = Math.min(bS, sS);
  const conflict = fit.length > 0 && opp >= 0.9 * same;
  const rank = x => x.score + clamp(+perf[x.k] || 0, -10, 10);
  const best = fit.length && !conflict ? fit.filter(x => x.dir === dir).sort((x, y) => rank(y) - rank(x))[0] : null;
  const agree = best ? fit.filter(x => x.dir === dir && x.k !== best.k) : [], against = best ? fit.filter(x => x.dir !== dir) : [];
  return {at: now, px, a, n, tr: ctx.tr, list, fit, miss, best, agree, againstL: against, conflict, strong: agree.length >= 1, against: against.length, minScore};
}

/* ---------- 📝 paper / ✋ liya — har trade candles se aage chalta ----------
   PENDING (LIMIT / STOP) -> fill -> OPEN -> TP / SL (ek candle me dono = SL) ; pending validity khatam = EXPIRED ; 24 ghante = TIME */
export const PL_HOLD_MIN = 1440;
export function newTrade(o){
  const T = {id: o.id, kind: o.kind || 'paper', sym: o.sym, name: o.name, d: o.d, dir: o.dir, type: o.type, k: o.k, score: o.score,
    entry: +o.entry, sl: +o.sl, tp: +o.tp, usdU: +o.usdU || 1, at: o.at, exp: (o.expMin || 240) * 60e3, tf: o.tf || '',
    status: o.type === 'MARKET' ? 'OPEN' : 'PENDING', fillT: o.type === 'MARKET' ? o.at : null, next: Math.ceil(o.at / 60e3) * 60e3,
    q: o.q || '', mfe: 0, mae: 0, done: false, res: '', pl: 0, endT: null};
  return T;
}
const plOf = (T, px) => B(T.dir) * (px - T.entry) * T.usdU;
function close(T, px, res, t){ T.done = true; T.status = res; T.res = res; T.exit = px; T.endT = t; T.pl = +plOf(T, px).toFixed(2) }
/* ek BAND candle (t = shuru, ms = lambai) */
export function stepTrade(T, bar, ms){
  if(T.done || bar.t < T.next) return T;
  T.next = bar.t + ms;
  const s = B(T.dir);
  if(T.status === 'PENDING'){
    if(bar.t >= T.at + T.exp){ T.done = true; T.status = T.res = 'EXPIRED'; T.endT = bar.t; return T }
    const lim = T.type === 'LIMIT';
    const hit = s > 0 ? (lim ? bar.l <= T.entry : bar.h >= T.entry) : (lim ? bar.h >= T.entry : bar.l <= T.entry);
    if(!hit) return T;
    T.status = 'OPEN'; T.fillT = bar.t;
    if(s > 0 ? bar.l <= T.sl : bar.h >= T.sl){ close(T, T.sl, 'SL', bar.t + ms) }      /* fill wali candle me SL bhi = SL (sakht hisaab) */
    return T;
  }
  if(T.status === 'OPEN'){
    const hiP = s > 0 ? bar.h : bar.l, loP = s > 0 ? bar.l : bar.h;
    T.mfe = Math.max(T.mfe, +plOf(T, hiP).toFixed(2)); T.mae = Math.min(T.mae, +plOf(T, loP).toFixed(2));
    const hSL = s > 0 ? bar.l <= T.sl : bar.h >= T.sl, hTP = s > 0 ? bar.h >= T.tp : bar.l <= T.tp;
    if(hSL) close(T, T.sl, 'SL', bar.t + ms);
    else if(hTP) close(T, T.tp, 'TP', bar.t + ms);
    else if(bar.t + ms - T.fillT >= PL_HOLD_MIN * 60e3) close(T, bar.c, 'TIME', bar.t + ms);
  }
  return T;
}
export function feedTrade(T, bars, ms, now = Date.now()){
  bars.filter(x => x.t + ms <= now && x.t >= T.next).forEach(x => stepTrade(T, x, ms));
  return T;
}
export function manualClose(T, px, now = Date.now()){
  if(T.done) return T;
  if(T.status === 'PENDING'){ T.done = true; T.status = T.res = 'CANCEL'; T.endT = now; return T }
  close(T, px, 'MANUAL', now); return T;
}
/* v1.3.0: owner — "market me hamesha koi na koi pattern chalta hai, NO TRADE nahi; us time ka sabse sahi pattern pakdo".
   (Backtest: 99.7% candle par koi pattern milta hai.) Isliye HAMESHA ek FINAL, aur saath me uski asli quality (Backtest Lab record):
   q 'ok'   = fit chart jiska record pass (30+ trade, औसत R >= 0.10, pehle 60% / baad 40% dono R >= 0.05) — unme sabse zyada R
   q 'weak' = koi pass nahi -> fit chart (na ho to koi bhi mila chart) jiska record sabse achha (10+ trade), chahe ghaate ka ho
   q 'norec'= is pair / TF ka record nahi -> sabse ooncha match score
   q 'none' = ek bhi pattern nahi (bahut kam). Record ke number hamesha saaf dikhte hain — chhupate nahi. */
export function pickOne(r, rec){
  const R = rec && rec.pat ? rec.pat : null;
  r.list.forEach(x => { x.rec = R ? R[x.k] || null : null });
  const byR = (a, b) => (b.rec.R - a.rec.R) || (b.score - a.score);
  const ok = r.list.filter(x => x.fit && x.rec && x.rec.ok).sort(byR);
  let best = null, q = 'none';
  if(ok.length){ best = ok[0]; q = 'ok' }
  else{
    const fitRec = r.list.filter(x => x.fit && x.rec && x.rec.n >= 10), anyRec = r.list.filter(x => x.rec && x.rec.n >= 10);
    const pool = fitRec.length ? fitRec : anyRec;
    if(pool.length){ best = pool.sort(byR)[0]; q = 'weak' }
    else if(r.list.length){ best = [...r.list].sort((a, b) => b.score - a.score)[0]; q = 'norec' }
  }
  const others = best ? r.list.filter(x => x.fit && x.k !== best.k) : [];
  return {best, q, ok, agree: others.filter(x => x.dir === best.dir), againstL: others.filter(x => x.dir !== best.dir)};
}
export const pickReal = pickOne;
export function perfAdj(L, minN = 10){
  const o = {}; tradeStats(L).byPat.forEach(x => { if(x.n >= minN) o[x.k] = Math.max(-10, Math.min(10, (x.pct - 50) * 0.3)) }); return o;
}
export const livePl = (T, px) => T.status === 'OPEN' && px > 0 ? +plOf(T, px).toFixed(2) : 0;
/* hisaab: band trade (TP / SL / TIME / MANUAL) — pattern-wise aur order-type-wise bhi */
export function tradeStats(L){
  const closed = L.filter(x => ['TP', 'SL', 'TIME', 'MANUAL'].includes(x.res));
  const agg = arr => { const n = arr.length, w = arr.filter(x => x.pl > 0).length, sum = +arr.reduce((p, x) => p + x.pl, 0).toFixed(2);
    return {n, w, l: n - w, pct: n ? Math.round(w / n * 100) : 0, sum} };
  const by = f => { const o = {}; closed.forEach(x => { (o[f(x)] = o[f(x)] || []).push(x) }); return Object.entries(o).map(([k, v]) => ({k, ...agg(v)})).sort((x, y) => y.n - x.n) };
  return {...agg(closed), open: L.filter(x => x.status === 'OPEN').length, pend: L.filter(x => x.status === 'PENDING').length,
    exp: L.filter(x => x.res === 'EXPIRED' || x.res === 'CANCEL').length, byPat: by(x => x.k), byType: by(x => x.type), byQ: by(x => x.q || '—')};
}
