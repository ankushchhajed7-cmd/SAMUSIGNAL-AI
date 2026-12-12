/* ⚡ SCALP 5M — pure logic (app v1.49.0). User 12 Dec 2026 "Final":
   line 1 = MARKET CONDITION (BUY / SELL), line 2 = chal rahi 5m candle HARI % / LAAL %, phir MT5 button, phir "मैंने ट्रेड लिया".
   User: "डायग्नोसिस पूरा रियल हो, कुछ भी फेक या गलत नहीं" — har % asli gold M1 data (data/scalp-prob.json, tools/scalp-prob.mjs se bana)
   ya isi phone ke live record se. Koi random / andaza nahi. */
export const SC_VERSION = '1.1.0';   /* v1.1.0 (app 1.49.1): upar chart -> 🔍 ANALYSIS button -> tab condition / % / MT5 / liya */
export const BUCKETS = [0, 0.3, 1, 2, 4, Infinity];        /* candle open se ab tak ki chaal ($) */
export const BLBL = ['$0–0.3', '$0.3–1', '$1–2', '$2–4', '$4+'];
export const TF5 = 300e3, TF1H = 3600e3;
export const COND = {tf: TF1H, ema: 20, slope: 2};          /* 1H: bhaav EMA20 ke upar + EMA badh raha = BUY (ulta = SELL) */
export const SPREAD = 0.25;                                 /* gold ka aam spread (Exness ~0.2–0.3) — record me ghataate hain */

export const bucketOf = mv => { const a = Math.abs(mv); for(let i = 0; i < BUCKETS.length - 1; i++) if(a < BUCKETS[i + 1]) return i; return BUCKETS.length - 2 };

/* chal rahi candle: kitne poore minute (0–4) */
export const minuteOf = (barT, now) => Math.floor((now - barT) / 60e3);

/* table se HARI / LAAL %.  T = scalp-prob.json, m = poore minute (1–4), mv = bhaav − open.
   {wait} = pehla minute; {flat} = bhaav bilkul open par. */
export function candleProb(T, m, mv){
  if(!(m >= 1)) return {wait: true};
  m = Math.min(4, m);
  if(!mv) return {flat: true, m};
  const b = bucketOf(mv), r = T.tab[m][b], up = mv > 0;
  const same = r.same / r.n, opp = r.opp / r.n;
  return {m, b, n: r.n, lean: up ? 'BUY' : 'SELL', green: Math.round(1000 * (up ? same : opp)) / 10, red: Math.round(1000 * (up ? opp : same)) / 10,
    onward: Math.round(1000 * r.on / r.n) / 10, h1: r.h1, h2: r.h2};
}

export function ema(vals, n){ const k = 2 / (n + 1); let e = vals[0]; return vals.map(v => (e = v * k + e * (1 - k))) }

/* 1H band candles (t badhte kram me) -> condition. Sirf BAND candles do. */
export function conditionAt(h1, i){
  if(i < COND.ema + COND.slope) return null;
  const E = ema(h1.slice(0, i + 1).map(b => b.c), COND.ema), e = E[i], e0 = E[i - COND.slope], c = h1[i].c;
  const dir = c > e && e > e0 ? 'BUY' : c < e && e < e0 ? 'SELL' : 'NONE';
  return {dir, c, ema: e, ema0: e0, t: h1[i].t};
}
/* tez version: poori series ka EMA ek baar */
export function conditions(h1){
  const E = ema(h1.map(b => b.c), COND.ema);
  return h1.map((b, i) => i < COND.ema + COND.slope ? null : ({dir: b.c > E[i] && E[i] > E[i - COND.slope] ? 'BUY' : b.c < E[i] && E[i] < E[i - COND.slope] ? 'SELL' : 'NONE', c: b.c, ema: E[i], ema0: E[i - COND.slope], t: b.t}));
}
export const closed = (bars, tf, now) => (bars || []).filter(b => b.t + tf <= now);

/* abhi ki condition: aakhri BAND 1H candle */
export function condNow(h1, now){
  const c = closed(h1, TF1H, now); if(c.length < COND.ema + COND.slope + 1) return null;
  return conditions(c)[c.length - 1];
}

/* live record (isi feed ke data par): har band 5m candle — us se pehle ki aakhri band 1H candle ki condition — candle usi rang me band hui? */
export function condRecord(b5, h1, now){
  const c5 = closed(b5, TF5, now), c1 = closed(h1, TF1H, now), C = conditions(c1);
  const R = {BUY: {n: 0, ok: 0}, SELL: {n: 0, ok: 0}, from: 0, to: 0};
  let j = -1;
  for(const b of c5){
    while(j + 1 < c1.length && c1[j + 1].t + TF1H <= b.t) j++;
    const k = j >= 0 ? C[j] : null; if(!k || k.dir === 'NONE') continue;
    const s = k.dir === 'BUY' ? 1 : -1, r = R[k.dir];
    r.n++; if((b.c - b.o) * s > 0) r.ok++;
    if(!R.from) R.from = b.t; R.to = b.t;
  }
  return R;
}

/* ---------- apna record (isi phone par) ---------- */
/* page ka sujhav: har candle ka pehla ANALYSIS (minute 1 ke baad) jo dikha — {t, m, lean, pct, px, cond} */
export function noteSuggestion(log, bar, p, px, cond, now){
  if(!p || p.wait || p.flat) return false;
  if(log.some(x => x.t === bar.t)) return false;
  log.unshift({t: bar.t, at: now, m: p.m, lean: p.lean, pct: p.lean === 'BUY' ? p.green : p.red, px, cond: cond ? cond.dir : '', o: bar.o});
  if(log.length > 400) log.length = 400;
  return true;
}
/* band candle aa gayi to nateeja: rang sahi? + yahan se close tak chaal (spread ke baad, 0.01 lot = $ me) */
export function resolveLog(log, bars5, now){
  let ch = false; const by = {}; closed(bars5, TF5, now).forEach(b => { by[b.t] = b });
  log.forEach(x => {
    if(x.res) return; const b = by[x.t];
    if(!b){ if(now - x.t > 6 * 3600e3){ x.res = 'NODATA'; ch = true } return }
    const s = x.lean === 'BUY' ? 1 : -1;
    x.close = b.c; x.res = (b.c - b.o) * s > 0 ? 'OK' : (b.c === b.o ? 'FLAT' : 'NO');
    x.pl = Math.round(((b.c - x.px) * s - SPREAD) * 100) / 100;
    ch = true;
  });
  return ch;
}
export function logStats(log){
  const d = log.filter(x => x.res === 'OK' || x.res === 'NO' || x.res === 'FLAT');
  const ok = d.filter(x => x.res === 'OK').length, on = d.filter(x => x.pl + SPREAD > 0).length, pl = d.reduce((a, x) => a + x.pl, 0);
  const exp = d.reduce((a, x) => a + x.pct / 100, 0);
  return {n: d.length, ok, okPct: d.length ? Math.round(1000 * ok / d.length) / 10 : 0, expPct: d.length ? Math.round(1000 * exp / d.length) / 10 : 0,
    on, onPct: d.length ? Math.round(1000 * on / d.length) / 10 : 0, pl: Math.round(pl * 100) / 100};
}

/* ✋ maine trade liya: {id, t (candle), at, dir, px, pct, cond, src}. Nateeja candle close par (asli exit nahi — sirf hisaab), ya "band kiya" par. */
export function newTake(dir, bar, bid, sp, p, cond, now, src = 'hand'){
  const px = dir === 'BUY' ? bid + (sp > 0 ? sp : SPREAD) : bid;   /* BUY ask par */
  return {id: now, t: bar ? bar.t : now - now % TF5, at: now, dir, px: Math.round(px * 100) / 100, bid,
    pct: p && !p.wait && !p.flat ? (dir === 'BUY' ? p.green : p.red) : null, cond: cond ? cond.dir : '', src};
}
export function resolveTakes(takes, bars5, now){
  let ch = false; const by = {}; closed(bars5, TF5, now).forEach(b => { by[b.t] = b });
  takes.forEach(x => {
    if(x.res) return; const b = by[x.t]; if(!b) return;
    const s = x.dir === 'BUY' ? 1 : -1;
    x.exit = x.dir === 'BUY' ? b.c : b.c + SPREAD; x.how = 'candle close';
    x.pl = Math.round((x.exit - x.px) * s * 100) / 100; x.res = x.pl > 0 ? 'WIN' : x.pl < 0 ? 'LOSS' : 'EVEN'; x.color = (b.c - b.o) * s > 0;
    ch = true;
  });
  return ch;
}
export function closeTake(x, bid, sp, now){
  if(x.res) return false;
  const s = x.dir === 'BUY' ? 1 : -1;
  x.exit = Math.round((x.dir === 'BUY' ? bid : bid + (sp > 0 ? sp : SPREAD)) * 100) / 100; x.how = 'haath se'; x.closedAt = now;
  x.pl = Math.round((x.exit - x.px) * s * 100) / 100; x.res = x.pl > 0 ? 'WIN' : x.pl < 0 ? 'LOSS' : 'EVEN';
  return true;
}
export function takeStats(takes){
  const d = takes.filter(x => x.res);
  const w = d.filter(x => x.res === 'WIN').length, pl = d.reduce((a, x) => a + x.pl, 0);
  return {n: d.length, w, wPct: d.length ? Math.round(1000 * w / d.length) / 10 : 0, pl: Math.round(pl * 100) / 100, open: takes.filter(x => !x.res).length};
}
