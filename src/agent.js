/* 🤖 AGENT page v1.0.0 (app v1.48.0) — user 9 Dec 2026: "AT Trading AI Agent jaisa — ek trade aur baaki sab uska decision dikhe,
   taaki final trade lena aasaan ho". SAMUSIGNAL AI me nayi page (user: "समूह सिग्नल में एक नया पेज").
   🎯 Signal: EK final trade (BUY LIMIT / SELL LIMIT, Entry / SL / TP1 / TP2) + 10 engine ka vote (kyun) + Engine Matrix (8 market)
   📊 Analysis: Timeframe ladder (M1–D1) · Market links (correlation) · Session journal
   📍 Levels: price map (candle-time, asli volume nahi) · key zones · stop pools · open gaps (FVG)
   📝 History: Paper / ✋ लिया / Signal log.  MT5 button abhi nahi (paper ke baad tay).
   Asli score: har engine ki accuracy + final niyam ka record isi pair ki pichhli candles se (agentrules.js). localStorage: sai_ag_*
   v1.1.0 (app v1.48.2, user "Final"): record spread + sakht fill ke baad · chune pair ka lamba record (TwelveData 5000 candle) ·
   3 samooh (x/3) · PAKKA nahi = ⛔ NO TRADE (Setting). */
import {LS, keys, series, quotes, feedStatus, feedAllBars, longBars} from './data.js';
import {SPECS, fmt, pipUsd} from './symbols.js';
import {AG_VERSION, MKTS, SHORT, ENGINES, GROUPS, MINREC, FILL_ATR, spOf, TFMS, analyzeMarket, profile, keyZones, stopPools, openGaps, ladderRow, alignment, links, sessions, group} from './agentrules.js';
import {newTrade, feedTrade, manualClose, livePl, tradeStats} from './patternrules.js';

const $ = id => document.getElementById(id);
const esc = s => String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const IST = {timeZone: 'Asia/Kolkata'};
const hm = t => new Date(t).toLocaleTimeString('en-GB', {...IST, hour: '2-digit', minute: '2-digit', hour12: false});
const DT = t => new Date(t).toLocaleString('en-GB', {...IST, day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', hour12: false});
const usd = v => (v >= 0 ? '+$' : '−$') + Math.abs(+v || 0).toFixed(2);
const sg = v => (v >= 0 ? '+' : '') + v;
const vc = d => d === 'SELL' ? 'var(--dn)' : 'var(--up)';
const nm = sym => SPECS[sym].n;
function toast(m, ms = 2600){ const t = $('toast'); t.textContent = m; t.style.display = 'block'; clearTimeout(toast.t); toast.t = setTimeout(() => t.style.display = 'none', ms) }

const TFS = [['5min', '5m'], ['15min', '15m'], ['1h', '1H']];
const tfL = tf => (TFS.find(x => x[0] === tf) || [0, tf])[1];
const MAX_MS = 15 * 60e3;                     /* analysis 15 min tak hi trade layak */
const CFG0 = {auto: true, expMin: 120, on: {}, noTrade: true};   /* v1.1: noTrade = PAKKA nahi to ⛔ NO TRADE */
const NT = r => S.cfg.noTrade !== false && r.q !== 'ok';
const S = {sym: LS.get('ag_sym', 'XAU/USD'), tf: LS.get('ag_tf', '15min'), tab: 'sig', htab: 'paper', lf: 'ALL', cfg: Object.assign({}, CFG0, LS.get('ag_cfg', {})),
  res: {}, bars: {}, h1: {}, at: 0, rtf: '', src: '', busy: false, step: '', trades: LS.get('ag_trades', []), log: LS.get('ag_log', []), live: {}, charts: [],
  lad: null, ladBusy: false, note: ''};
if(!MKTS.includes(S.sym)) S.sym = 'XAU/USD';
if(!TFS.some(x => x[0] === S.tf)) S.tf = '15min';
const saveCfg = () => LS.set('ag_cfg', S.cfg);
function purgeExp(){
  const x = S.trades.filter(t => t.res === 'EXPIRED'); if(!x.length) return false;
  const c = LS.get('ag_expN', {}); x.forEach(t => { c[t.kind] = (c[t.kind] || 0) + 1 }); LS.set('ag_expN', c);
  S.trades = S.trades.filter(t => t.res !== 'EXPIRED'); return true;
}
const saveTrades = () => { purgeExp(); S.trades = S.trades.slice(0, 300); LS.set('ag_trades', S.trades) };
if(purgeExp()) LS.set('ag_trades', S.trades);
const isOld = () => !S.at || Date.now() - S.at > MAX_MS;
const closedOf = (b, tf, now) => (b || []).filter(x => x.t + TFMS[tf] <= now);

/* ---------- 🔍 ANALYSIS: saare market (MT5 feed) ya sirf chuna pair (TwelveData) ---------- */
async function run(){
  if(S.busy) return;
  const s = keys(), tf = S.tf, now = Date.now();
  S.busy = true; S.step = '<span class="spin">◐</span> candles la rahe hain…'; render();
  try{
    const fs = await feedStatus(s, true), useFeed = fs.ok && LS.get('src', 'auto') !== 'td';
    const B = {}, H = {}; let src = '';
    if(useFeed){
      try{
        const A = await feedAllBars(s, tf), A1 = tf === '1h' ? A : await feedAllBars(s, '1h');
        MKTS.forEach(m => { const k = nm(m); if(A[k]) B[m] = A[k].bars; if(A1[k]) H[m] = A1[k].bars });
        src = 'MT5 feed (Exness)';
      }catch(e){}
    }
    if(!B[S.sym]){
      const g = await series(s, S.sym, tf, 300, true); B[S.sym] = g.bars;
      H[S.sym] = tf === '1h' ? g.bars : (await series(s, S.sym, '1h', 300, true)).bars;
      src = g.src === 'mt5' ? 'MT5 feed (Exness)' : 'TwelveData (sirf ye pair)';
    }
    /* v1.1: chune pair ka lamba record (TwelveData 5000 candle, 6 ghante cache) */
    let ext = null; S.extNote = '';
    try{
      S.step = '<span class="spin">◐</span> lamba record (TwelveData 5000 candle)…'; render();
      const LB = await longBars(s, S.sym, tf), LH = tf === '1h' ? LB : await longBars(s, S.sym, '1h');
      if(LB && LB.length > 400){
        const e = analyzeMarket(closedOf(LB, tf, now), closedOf(LH || [], '1h', now), {tf, on: S.cfg.on, sp: spOf(S.sym)});
        if(!e.err) ext = e;
      }else if(!s.tdKey) S.extNote = 'TwelveData key nahi — lamba record nahi (sirf MT5 feed ki 250 candle)';
    }catch(e){ S.extNote = 'lamba record nahi mila: ' + (e.message || e) }
    S.step = '<span class="spin">◐</span> 10 engine vote kar rahe hain…'; render();
    let Q = {}; try{ Q = await quotes(s, Object.keys(B), true) }catch(e){}
    const res = {}, bars = {}, h1 = {};
    for(const m of Object.keys(B)){
      const b = closedOf(B[m], tf, now), hb = closedOf(H[m] || [], '1h', now);
      const px = Q[m] && Q[m].p > 0 ? Q[m].p : (B[m].length ? B[m][B[m].length - 1].c : 0);
      if(px > 0) S.live[m] = px;
      const r = analyzeMarket(b, hb, {tf, px, on: S.cfg.on, sp: spOf(m), ext: m === S.sym ? ext : null});
      if(r.err){ if(m === S.sym) throw new Error(nm(m) + ': ' + r.err); continue }
      res[m] = Object.assign(r, {sym: m, sp: Q[m] ? Q[m].sp : 0}); bars[m] = b; h1[m] = hb;
    }
    S.res = res; S.bars = bars; S.h1 = h1; S.at = now; S.rtf = tf; S.src = src; S.lad = null;
    logSignals(res, now);
    const R = res[S.sym];
    S.step = `✓ ${hm(now)} · ${esc(src)} · ${Object.keys(res).length} market · ${nm(S.sym)} ${NT(R) ? '⛔ NO TRADE' : R.dir + ' LIMIT'} (samooh ${R.agreeG}/${R.actG})`;
    if(S.cfg.auto && !NT(R)){ const t = addTrade('paper', true); if(t) S.step += ' · 🤖 paper me juda' }
  }catch(e){
    S.step = `<span style="color:var(--dn)">❌ ${esc(e.message || String(e))}</span>`;
  }finally{ S.busy = false; render() }
}
/* signal log: har market ka final (wahi pair + disha 30 min me dobara nahi) */
function logSignals(res, now){
  Object.values(res).forEach(r => {
    const last = S.log.find(x => x.sym === r.sym);
    if(last && last.dir === r.dir && now - last.t < 30 * 60e3) return;
    const P = r.plan;
    S.log.unshift({t: now, sym: r.sym, tf: r.tf, dir: r.dir, e: P.entry, sl: P.sl, tp1: P.tp1, tp2: P.tp2, ag: r.agree, act: r.act, g: r.agreeG, q: r.q, nt: NT(r)});
  });
  S.log = S.log.slice(0, 300); LS.set('ag_log', S.log);
}

/* ---------- 📝 paper / ✋ liya ---------- */
const bucket = a => a >= 9 ? '9–10' : a >= 7 ? '7–8' : a >= 5 ? '5–6' : '0–4';
function addTrade(kind, silent){
  const r = S.res[S.sym];
  if(!r || isOld()){ if(!silent) toast('Analysis 15 min se purana — dobara ANALYSIS'); return null }
  if(S.trades.some(x => !x.done && x.kind === kind && x.sym === r.sym && x.dir === r.dir)){
    if(!silent) toast('Ye trade pehle se chalu hai (' + (kind === 'real' ? 'लिया' : 'paper') + ')'); return null }
  const sp = SPECS[r.sym], P = r.plan;
  let entry = P.entry, type = 'LIMIT';
  if(kind === 'real'){
    const v = prompt(`✋ ${sp.n} ${r.dir} LIMIT\nKis bhaav par liya / lagaya? (khaali = ${fmt(r.sym, entry)})`, fmt(r.sym, entry));
    if(v === null) return null;
    const n = parseFloat(String(v).replace(',', '.'));
    if(n > 0 && Math.abs(n - entry) > 1e-9){
      entry = n;
      const s = r.dir === 'BUY' ? 1 : -1, px = S.live[r.sym] || r.px;
      if(Math.abs(px - n) <= 0.25 * r.a) type = 'MARKET';
      if(s * (entry - P.sl) <= 0 || s * (P.tp1 - entry) <= 0){ alert('Ye bhaav SL / TP ke galat taraf hai — trade nahi juda'); return null }
    }
  }
  const T = newTrade({id: (kind === 'real' ? 'R' : 'P') + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), kind, sym: r.sym, name: sp.n, d: sp.d,
    dir: r.dir, type, k: bucket(r.agree), score: r.agree, q: r.q, entry, sl: P.sl, tp: P.tp1, usdU: pipUsd(r.sym, 0.01) / sp.pip, at: Date.now(), expMin: S.cfg.expMin, tf: r.tf});
  T.tp2 = P.tp2; T.act = r.act;
  S.trades.unshift(T); saveTrades();
  if(!silent) toast(`${kind === 'real' ? '✋ Record' : '📝 Paper'}: ${sp.n} ${r.dir} ${type} @ ${fmt(r.sym, entry)}`);
  return T;
}
async function updateTrades(){
  const open = S.trades.filter(x => !x.done); if(!open.length) return;
  const s = keys();
  if(!(await feedStatus(s)).ok){ S.note = '⚠ MT5 feed band — paper / record ka hisaab ruka hai, feed aate hi aage chalega'; if(S.tab === 'hist') render(); return }
  S.note = '';
  for(const sym of [...new Set(open.map(x => x.sym))]){
    let b1; try{ b1 = (await series(s, sym, '1min', 250)).bars }catch(e){ continue }
    const now = Date.now(), c1 = b1.filter(b => b.t + 60e3 <= now);
    for(const T of open.filter(x => x.sym === sym)){
      if(c1.length && T.next < c1[0].t){
        try{ const b5 = (await series(s, sym, '5min', 250)).bars.filter(b => b.t + 300e3 <= c1[0].t); feedTrade(T, b5, 300e3, now); T.coarse = true }catch(e){}
      }
      feedTrade(T, c1, 60e3, now);
    }
    try{ const q = (await quotes(s, [sym]))[sym]; if(q && q.p > 0) S.live[sym] = q.p }catch(e){}
  }
  saveTrades();
  if(S.tab === 'hist') render();
}
function closeTrade(id){
  const T = S.trades.find(x => x.id === id); if(!T || T.done) return;
  const px = S.live[T.sym];
  if(T.status === 'OPEN' && !(px > 0)){ toast('Live bhaav nahi mila — thodi der baad'); return }
  if(!confirm(T.status === 'PENDING' ? 'Ye pending order cancel karein?' : `Abhi ${fmt(T.sym, px)} par band karein?`)) return;
  manualClose(T, px); saveTrades(); render();
}

/* ---------- price map (Lightweight Charts) ---------- */
const toS = t => Math.floor(t / 1000) + 19800;
function drawMap(el){
  const r = S.res[S.sym], b = S.bars[S.sym];
  if(!window.LightweightCharts || !el || !r || !b) return;
  const B = b.slice(-120);
  const ch = LightweightCharts.createChart(el, {width: el.clientWidth || 340, height: el.clientHeight || 300,
    layout: {background: {type: 'solid', color: '#050505'}, textColor: '#a39a86', fontSize: 10},
    grid: {vertLines: {color: 'rgba(255,255,255,0.03)'}, horzLines: {color: 'rgba(255,255,255,0.04)'}},
    rightPriceScale: {borderColor: 'rgba(232,195,90,0.2)'}, timeScale: {borderColor: 'rgba(232,195,90,0.2)', timeVisible: true, secondsVisible: false, rightOffset: 6},
    handleScroll: false, handleScale: false, crosshair: {mode: 0}});
  S.charts.push(ch);
  const cs = ch.addCandlestickSeries({upColor: '#2fe08a', downColor: '#ff5d6c', borderVisible: false, wickUpColor: '#2fe08a', wickDownColor: '#ff5d6c', priceLineVisible: false});
  cs.setData(B.map(x => ({time: toS(x.t), open: x.o, high: x.h, low: x.l, close: x.c})));
  const lo = Math.min(...B.map(x => x.l)), hi = Math.max(...B.map(x => x.h)), P = r.plan;
  keyZones(S.h1[S.sym], r.px, r.last).filter(z => z.p >= lo && z.p <= hi).slice(0, 4)
    .forEach(z => cs.createPriceLine({price: z.p, color: 'rgba(124,196,240,0.45)', lineWidth: 1, lineStyle: 2, axisLabelVisible: false, title: z.grade}));
  cs.createPriceLine({price: P.entry, color: '#e8c35a', lineWidth: 2, lineStyle: 0, axisLabelVisible: true, title: 'LIMIT'});
  cs.createPriceLine({price: P.sl, color: '#ff5d6c', lineWidth: 1, lineStyle: 0, axisLabelVisible: true, title: 'SL'});
  cs.createPriceLine({price: P.tp1, color: '#2fe08a', lineWidth: 1, lineStyle: 0, axisLabelVisible: true, title: 'TP1'});
  cs.createPriceLine({price: P.tp2, color: '#2fe08a', lineWidth: 1, lineStyle: 2, axisLabelVisible: true, title: 'TP2'});
  ch.timeScale().fitContent();
}

/* ---------- 🎯 Signal ---------- */
const VB = v => v > 0 ? '<span class="vb u">▲</span>' : v < 0 ? '<span class="vb d">▼</span>' : '<span class="vb z">·</span>';
const accCol = a => a === null ? 'var(--mu2)' : a >= 55 ? 'var(--up)' : a >= 50 ? 'var(--gold)' : 'var(--dn)';
function finalHtml(r){
  const sym = r.sym, sp = SPECS[sym], P = r.plan, old = isOld(), usdU = pipUsd(sym, 0.01) / sp.pip, R = r.rec, nt = NT(r);
  const Q = {ok: ['✅ PAKKA — record pass + engine saath', 'var(--up)', 'rgba(47,224,138,0.12)'],
    weak: [nt ? '⚠ KAMZOR — record pass nahi' : '⚠ KAMZOR — lot chhota ya sirf paper', 'var(--gold)', 'rgba(232,195,90,0.12)'],
    few: ['ℹ KAM DATA — record pakka nahi', '#7cc4f0', 'rgba(124,196,240,0.1)']}[r.q];
  const days = R.n ? Math.max(1, Math.round((r.last - R.from) / 864e5)) : 0;
  const gl = (r.grp || []).map(g => { const G = GROUPS.find(x => x.k === g.k); return `${G.n} ${g.v > 0 ? '▲' : g.v < 0 ? '▼' : '·'}` }).join(' · ');
  return `<div class="pr fit" style="padding:14px">
    <div class="lbl" style="color:var(--gold)">⭐ FINAL TRADE · ${esc(sp.n)} · ${esc(tfL(r.tf))} · ${hm(S.at)}</div>
    <div style="text-align:center;margin:8px 0 2px">${nt ? `<div class="big" style="color:var(--mu);font-size:34px">⛔ NO TRADE</div>
      <div class="note">Jhukaav ${r.dir} LIMIT — neeche ka plan <b>sirf dekhne ke liye</b>, record PAKKA nahi</div>` : `<div class="big" style="color:${vc(r.dir)};font-size:34px">${r.dir === 'BUY' ? '🟢' : '🔴'} ${r.dir} LIMIT</div>`}
      <div class="note">Samooh <b style="color:var(--gold)">${r.agreeG}/${r.actG}</b> saath (${esc(gl)}) · engine ${r.agree}/${r.act} · ulte ${r.against}</div></div>
    <div style="margin-top:8px;border-radius:10px;padding:7px 10px;font-size:12.5px;font-weight:800;color:${Q[1]};background:${Q[2]};border:1px solid ${Q[1]}">${Q[0]}<div style="font-weight:600;font-size:11.5px;margin-top:2px">${esc(r.qy)}</div></div>
    <div class="lv lv4"${nt ? ' style="opacity:.5"' : ''}><div class="e">Entry<b class="mono">${fmt(sym, P.entry)}</b></div><div class="s">SL<b class="mono">${fmt(sym, P.sl)}</b></div><div class="t">TP1<b class="mono">${fmt(sym, P.tp1)}</b></div><div class="t">TP2<b class="mono">${fmt(sym, P.tp2)}</b></div></div>
    <div class="note" style="margin-top:6px">Live ${fmt(sym, r.px)} · ${P.lvl ? 'entry support / resistance (swing) ke paas' : 'entry 0.5 ATR pullback par'} · 0.01 lot: SL −$${(P.risk * usdU).toFixed(2)} · TP1 +$${(P.risk * usdU).toFixed(2)} · TP2 +$${(2 * P.risk * usdU).toFixed(2)}${r.sp ? ' · spread ' + r.sp : ''}</div>
    <div class="mini big" id="agMap" style="height:300px"></div>
    <div class="alert g" style="margin-top:8px;line-height:1.6"><b>📊 Isi niyam ka asli record</b> — ${esc(sp.n)} ${esc(tfL(r.tf))}, ${r.recLong ? 'TwelveData' : 'MT5 feed'} ki pichhli ${r.recN} candle${days ? ' (~' + days + ' din)' : ''}<br>
      ${R.n ? `Jab bhi ye niyam chala: <b>${R.n} trade · jeet ${R.pct}% (TP1) · औसत ${sg(R.R)}R</b> · TP2 tak ${R.tp2}<br>
      Samooh saath: ${R.bk.filter(x => x.n).map(x => `${x.l}: ${x.n} trade ${x.pct}% ${sg(x.R)}R`).join(' · ')}` : 'Pichhli candles me poora trade nahi bana — record nahi.'}<br>
      <span style="color:var(--mu)">Spread ${spOf(sym)} gina · LIMIT tabhi bhara jab bhaav ${FILL_ATR} ATR aage gaya (sirf chhoo kar laute = nahi bhara) · PAKKA = ${MINREC}+ trade, jeet 55%+, औसत +0.1R+, 2/3 samooh.${r.recLong ? '' : ' ' + esc(S.extNote || 'Lamba record sirf chune pair ka — is pair par ANALYSIS dobara dabao.')}</span></div>
    ${old ? '<div class="alert g" style="margin-top:8px">⏱ Ye analysis 15 min se purana hai — trade ke liye dobara ANALYSIS karo.</div>' : ''}
    <div class="btns" style="margin-top:10px"><button class="btn ghost" id="aPaper" ${old ? 'disabled' : ''}>📝 ${nt ? 'Phir bhi paper' : 'Paper trade'}</button>
      <button class="btn blue" id="aReal" ${old ? 'disabled' : ''}>✋ मैंने ट्रेड लिया</button></div>
    <div class="note" style="margin-top:6px">🔒 MT5 button abhi nahi — pehle 20–25 paper trade dekh kar tay karenge. LIMIT ${S.cfg.expMin / 60} ghante me na bhare to "nahi bhara".</div></div>`;
}
function whyHtml(r){
  const gH = (r.grp || []).map(g => { const G = GROUPS.find(x => x.k === g.k), with_ = g.v && ((g.v > 0) === (r.dir === 'BUY'));
    return `<div class="ev">${VB(g.v)}<div><b style="font-size:13px">${esc(G.ic)} ${esc(G.n)}</b> <span class="note">(${G.e.length} engine)</span>${g.v ? (with_ ? ' <span class="note" style="color:var(--up)">saath</span>' : ' <span class="note" style="color:var(--dn)">ulta</span>') : ''}</div><div></div></div>` }).join('');
  return `<div class="card"><h3>🧩 3 samooh — ek samooh = ek raay</h3>${gH}
    <div class="note" style="margin-top:6px">Trend wale 7 engine (Trend, Bada Trend, Momentum, MACD, Structure, Breakout, Session) asal me ek hi baat naapte hain — isliye unki ek hi raay gini jaati hai.</div></div>
    <div class="card"><h3>🧠 Kyun — 10 engine ka vote</h3>
    ${r.eng.map(e => { const E = ENGINES.find(x => x.k === e.k), with_ = e.v && ((e.v > 0) === (r.dir === 'BUY'));
      return `<div class="ev" style="${e.off ? 'opacity:.4' : ''}">${VB(e.v)}<div><b style="font-size:13px">${esc(E.ic)} ${esc(E.n)}</b>${e.v ? (with_ ? ' <span class="note" style="color:var(--up)">saath</span>' : ' <span class="note" style="color:var(--dn)">ulta</span>') : ''}
        <div class="note">${e.off ? 'Setting me OFF' : esc(e.why)}</div></div>
        <div class="acc" style="color:${accCol(e.acc)}">${e.acc === null ? '—' : e.acc + '%'}<div class="note" style="font-weight:600">${e.n} vote · w ${e.w}</div></div></div>` }).join('')}
    <div class="note" style="margin-top:8px">% = us engine ka <b>isi pair par asli</b> sahi-pan (vote ke ${r.H} candle baad bhaav usi taraf gaya). 50% se kam wale ka wazan 0 — wo faisle me nahi gina jaata.</div></div>`;
}
function matrixHtml(){
  const ms = MKTS.filter(m => S.res[m]);
  if(ms.length < 2) return `<div class="card"><h3>🧮 Engine Matrix</h3><div class="note">Saare market ke liye MT5 feed chahiye — abhi sirf ${nm(S.sym)}.</div></div>`;
  const cell = (v, m) => `<td class="${v > 0 ? 'u' : v < 0 ? 'd' : 'z'}${m === S.sym ? ' sel' : ''}">${v > 0 ? '▲' : v < 0 ? '▼' : '·'}</td>`;
  return `<div class="card" style="padding:12px 8px"><h3 style="padding-left:4px">🧮 Engine Matrix · ${esc(tfL(S.rtf))}</h3>
    <table class="mx"><tr><th></th>${ms.map(m => `<th class="${m === S.sym ? 'sel' : ''}" data-pick="${esc(m)}">${esc(SHORT[m])}</th>`).join('')}</tr>
    ${ENGINES.map(E => `<tr><td class="nm">${esc(E.ic)} ${esc(E.n)}</td>${ms.map(m => cell((S.res[m].eng.find(x => x.k === E.k) || {}).v, m)).join('')}</tr>`).join('')}
    <tr class="fin"><td class="nm" style="color:var(--gold)">FINAL</td>${ms.map(m => { const r = S.res[m], nt = NT(r); return `<td class="${nt ? 'z' : r.dir === 'BUY' ? 'u' : 'd'}${m === S.sym ? ' sel' : ''}" data-pick="${esc(m)}">${nt ? '⛔' : r.dir === 'BUY' ? '▲' : '▼'}<br>${r.agreeG}/${r.actG}</td>` }).join('')}</tr></table>
    <div class="note" style="margin-top:6px;padding-left:4px">Upar market ka naam ya FINAL dabao = wo market chuno. FINAL ke neeche = samooh saath (x/3). ⛔ = record PAKKA nahi.</div></div>`;
}
function marketsHtml(){
  const ms = MKTS.filter(m => S.res[m]); if(ms.length < 2) return '';
  const qi = {ok: '✅', weak: '⚠', few: 'ℹ'};
  return `<div class="card"><h3>🗂 Saare market</h3>${ms.map(m => { const r = S.res[m];
    return `<div class="mk" data-pick="${esc(m)}" style="cursor:pointer"><b>${esc(nm(m))}</b>${NT(r) ? `<span style="color:var(--mu);font-weight:800">⛔ NO TRADE <span class="note">jhukaav ${r.dir}</span></span>`
      : `<span style="color:${vc(r.dir)};font-weight:800">${r.dir === 'BUY' ? '▲' : '▼'} ${r.dir} LIMIT <span class="note">${fmt(m, r.plan.entry)}</span></span>`}
      <span class="note">${r.agreeG}/${r.actG}</span><span>${qi[r.q]} ${r.rec.n ? r.rec.pct + '%' : '—'}</span></div>` }).join('')}
    <div class="note" style="margin-top:6px">% = us market par isi niyam ki pichhli jeet (TP1, spread ke baad). ✅ pakka · ⚠ kamzor · ℹ kam data. Lamba record sirf chune pair ka — baaki market ka record chhota (ℹ).</div></div>`;
}
function sigHtml(){
  const r = S.res[S.sym];
  let h = `<div class="wrap"><button class="btn gold" id="aRun" style="width:100%;height:54px;font-size:17px;letter-spacing:2px" ${S.busy ? 'disabled' : ''}>🔍 ANALYSIS</button>
    <div class="note mono" style="text-align:center">${S.step || '10 engine · 3 samooh · 8 market · MT5 feed + TwelveData lamba record'}</div>`;
  if(!r){
    h += `<div class="card"><div class="empty">Pair aur TF chuno, phir <b>🔍 ANALYSIS</b> dabao.<br>10 engine vote karenge, aur sabse upar <b>sirf EK final trade</b> milega (BUY / SELL LIMIT + Entry, SL, TP1, TP2), saath me har engine ka asli record.</div></div>`;
    if(S.at && S.rtf === S.tf) h += `<div class="card"><div class="note">${esc(nm(S.sym))} ka data is analysis me nahi mila (MT5 feed me ye pair nahi?).</div></div>`;
    return h + '</div>';
  }
  return h + finalHtml(r) + whyHtml(r) + matrixHtml() + marketsHtml() + '</div>';
}

/* ---------- 📊 Analysis: TF ladder + links + sessions ---------- */
async function loadLadder(){
  if(S.ladBusy || (S.lad && S.lad.sym === S.sym && Date.now() - S.lad.at < 60e3)) return;
  S.ladBusy = true; render();
  const s = keys(), sym = S.sym, now = Date.now(), out = {sym, at: now, rows: {}, err: ''};
  try{
    const get = async tf => { try{ return closedOf((await series(s, sym, tf, 300)).bars, tf, now) }catch(e){ out.err = e.message; return null } };
    const h1 = S.h1[sym] && S.h1[sym].length ? S.h1[sym] : await get('1h');
    out.h1 = h1;
    out.rows = {M1: ladderRow(await get('1min')), M5: ladderRow(await get('5min')), M15: ladderRow(S.rtf === '15min' && S.bars[sym] ? S.bars[sym] : await get('15min')),
      H1: ladderRow(h1), H4: ladderRow(group(h1 || [], 4 * 3600e3)), D1: ladderRow(group(h1 || [], 864e5))};
  }catch(e){ out.err = e.message }
  S.lad = out; S.ladBusy = false; if(S.tab === 'ana') render();
}
function anaHtml(){
  const L = S.lad && S.lad.sym === S.sym ? S.lad : null, sym = S.sym, sp = SPECS[sym];
  let h = '<div class="wrap">';
  if(!L) h += `<div class="card"><div class="empty">${S.ladBusy ? '<span class="spin">◐</span> M1 se D1 tak candles la rahe hain…' : 'Timeframe ladder load nahi hua.'}</div></div>`;
  else{
    const rows = Object.entries(L.rows), al = alignment(rows.map(x => x[1]));
    const bc = b => b === 'BULL' ? 'var(--up)' : b === 'BEAR' ? 'var(--dn)' : 'var(--gold)';
    h += `<div class="card"><h3>🪜 Timeframe ladder · ${esc(sp.n)}</h3><table class="mono"><tr><th>TF</th><th>Bias</th><th>RSI</th><th>Range me</th><th>Trend quality</th></tr>
      ${rows.map(([k, x]) => x ? `<tr><td><b>${k}</b>${x.few ? '<span class="note">*</span>' : ''}</td><td style="color:${bc(x.bias)};font-weight:800">${x.bias === 'BULL' ? '▲ BULL' : x.bias === 'BEAR' ? '▼ BEAR' : '◆ MIX'}</td>
        <td>${x.mom}</td><td>${x.inR}%</td><td>${x.q.toFixed(2)}</td></tr>` : `<tr><td><b>${k}</b></td><td colspan="4" style="color:var(--mu2)">data nahi</td></tr>`).join('')}</table>
      <div class="alert g" style="margin-top:8px">Alignment <b>${al.pct}%</b> ${al.dir === 'BULL' ? '▲ BULL' : al.dir === 'BEAR' ? '▼ BEAR' : '◆ mila-jula'} (${al.u} upar · ${al.d} neeche / ${al.n})</div>
      <div class="note" style="margin-top:6px">Range me = 20 candle ke high-low me bhaav kahan (100% = top). Trend quality 0–1 = 20 candle me seedhi chaal kitni (1 = ekdam seedhi). * = kam candles (EMA 5/13, D1 par 3/8). H4 / D1 = 1H se jode (D1 ~12 din).</div>
      ${L.err ? `<div class="note" style="color:var(--gold)">⚠ ${esc(L.err)}</div>` : ''}</div>`;
  }
  /* market links */
  const others = MKTS.filter(m => m !== sym && S.h1[m] && S.h1[m].length > 30);
  if(S.h1[sym] && others.length){
    const Lk = links(S.h1[sym], others.map(m => ({sym: m, bars: S.h1[m]}))).sort((x, y) => Math.abs(y.c3 || 0) - Math.abs(x.c3 || 0));
    const cc = v => v === null ? 'var(--mu2)' : v > 0.3 ? 'var(--up)' : v < -0.3 ? 'var(--dn)' : 'var(--mu)';
    h += `<div class="card"><h3>🔗 Market links · ${esc(sp.n)} ke saath</h3><table class="mono"><tr><th>Market</th><th>Last</th><th>24h</th><th>Link 1D</th><th>Link 3D</th></tr>
      ${Lk.map(x => `<tr><td><b>${esc(nm(x.sym))}</b></td><td>${fmt(x.sym, x.last)}</td><td style="color:${(x.chg || 0) >= 0 ? 'var(--up)' : 'var(--dn)'}">${x.chg === null ? '—' : sg(x.chg) + '%'}</td>
        <td style="color:${cc(x.c1)}">${x.c1 === null ? '—' : sg(x.c1)}</td><td style="color:${cc(x.c3)}">${x.c3 === null ? '—' : sg(x.c3)}</td></tr>`).join('')}</table>
      <div class="note" style="margin-top:6px">1H chaal ka correlation: +1 = saath chalte, −1 = ulta. USD pehle wale pair (USDJPY…) aksar ulte dikhte hain.</div></div>`;
  }else if(S.at) h += '<div class="card"><h3>🔗 Market links</h3><div class="note">Saare market ka data (MT5 feed) chahiye.</div></div>';
  /* sessions */
  const J = sessions(L && L.h1 ? L.h1 : S.h1[sym], Date.now());
  if(J){
    const f = v => v === null || v === undefined ? '—' : fmt(sym, v);
    h += `<div class="card"><h3>🕐 Session journal · ${esc(sp.n)}</h3>
      ${J.asia ? `<div class="row"><span>Asia high / low</span><b class="mono">${f(J.asia.h)} / ${f(J.asia.l)}</b></div>
        <div class="row"><span>Asia width</span><b class="mono">${f(J.asia.h - J.asia.l)}${J.asiaAvg ? ' <span class="note">(aam ' + f(J.asiaAvg) + ')</span>' : ''}</b></div>
        ${J.wider !== null ? `<div class="row"><span>Isse chhota Asia</span><b>${J.wider}% din</b></div>` : ''}` : ''}
      <table class="mono" style="margin-top:6px"><tr><th>Aaj</th><th>Range</th><th>Chaal</th></tr>
      ${J.today.map(x => `<tr><td><b>${esc(x.nm)}</b>${x.live ? ' <span class="pill ok" style="padding:1px 6px;font-size:9px">LIVE</span>' : ''}</td><td>${f(x.r)}</td>
        <td style="color:${(x.mv || 0) >= 0 ? 'var(--up)' : 'var(--dn)'}">${x.mv === null ? '—' : (x.mv >= 0 ? '+' : '') + f(x.mv)}</td></tr>`).join('')}</table>
      <table class="mono" style="margin-top:10px"><tr><th>Aam session</th><th>Avg range</th><th>Din ka hissa</th><th>High/Low banaya</th></tr>
      ${J.usual.map(x => `<tr><td><b>${esc(x.nm)}</b></td><td>${f(x.avg)}</td><td>${x.share === null ? '—' : x.share + '%'}</td><td>${x.hl === null ? '—' : x.hl + '%'}</td></tr>`).join('')}</table>
      <div class="note" style="margin-top:6px">Pichhle ${J.days} din (UTC: Asia 00–07 · London 07–12 · Overlap 12–16 · NY PM 16–21; IST me +5:30). Pichhla vyavhar hai, aage ka andaza nahi.</div></div>`;
  }
  return h + '</div>';
}

/* ---------- 📍 Levels ---------- */
function lvlHtml(){
  const r = S.res[S.sym], sym = S.sym, sp = SPECS[sym];
  if(!r) return '<div class="wrap"><div class="card"><div class="empty">Pehle 🎯 Signal me <b>🔍 ANALYSIS</b> karo — levels usi data se bante hain.</div></div></div>';
  const b = S.bars[sym], px = r.px, f = v => fmt(sym, v), d = v => `<span style="color:${v >= 0 ? 'var(--up)' : 'var(--dn)'}">${v >= 0 ? '+' : '−'}${fmt(sym, Math.abs(v))}</span>`;
  const n24 = Math.max(20, Math.round(864e5 / TFMS[r.tf])), pf = profile(b.slice(-n24), 24), Z = keyZones(S.h1[sym], px, r.last), SP = stopPools(b, px), G = openGaps(b);
  let h = `<div class="wrap"><div class="note" style="text-align:center">${esc(sp.n)} · live ${f(px)} · ${esc(tfL(r.tf))} · ${hm(S.at)}</div>`;
  if(pf) h += `<div class="card"><h3>📊 Price map · 24 ghante</h3><div style="display:flex;flex-direction:column;gap:3px">
      ${pf.rows.map(x => { const va = x.p >= pf.val && x.p <= pf.vah, poc = Math.abs(x.p - pf.poc) < 1e-9;
        return `<div class="pbar"><span class="mono">${f(x.p)}</span><i class="${poc ? 'poc' : va ? 'va' : ''}" style="width:${Math.max(2, Math.round(x.v / pf.max * 100))}%"></i></div>` }).join('')}</div>
      <div class="row" style="margin-top:8px"><span>Value high</span><b class="mono">${f(pf.vah)}</b></div><div class="row"><span>Sabse busy bhaav</span><b class="mono" style="color:var(--gold)">${f(pf.poc)}</b></div><div class="row"><span>Value low</span><b class="mono">${f(pf.val)}</b></div>
      <div class="note">Candles ke samay se bana (kis bhaav par bhaav kitni der raha) — asli traded volume nahi.</div></div>`;
  h += `<div class="card"><h3>🎯 Key zones</h3>${Z.length ? `<table class="mono"><tr><th>Bhaav</th><th>Grade</th><th>Jod</th><th>Doori</th><th>ATR</th></tr>
      ${Z.map(z => `<tr><td style="color:#7cc4f0;font-weight:800">${f(z.p)}</td><td><span class="gr ${z.grade}">${z.grade}</span></td><td>${z.n}×</td><td>${d(z.dist)}</td><td>${sg(z.u)}</td></tr>`).join('')}</table>
      <div class="note" style="margin-top:6px">Jod = kitni cheezein ek jagah (swing high / low, kal ka high / low, Asia high / low, gol number). ATR = 1H ATR me doori.</div>` : '<div class="note">1H data kam — zone nahi bane.</div>'}</div>`;
  h += `<div class="card"><h3>🪤 Stop pools</h3>${SP.length ? `<table class="mono"><tr><th>Level</th><th>Taraf</th><th>Type</th><th>Touch</th><th>Doori</th></tr>
      ${SP.map(x => `<tr><td>${f(x.p)}</td><td style="color:${x.side === 'Upar' ? 'var(--up)' : 'var(--dn)'}">${x.side}</td><td>${x.type}</td><td>${x.n}×</td><td>${d(x.dist)}</td></tr>`).join('')}</table>
      <div class="note" style="margin-top:6px">Jo high / low abhi tak nahi toote — unke paar stop loss jama hote hain (bhaav wahan jaakar palat sakta hai). Equal = barabar high / low.</div>` : '<div class="note">Koi khula stop pool nahi.</div>'}</div>`;
  h += `<div class="card"><h3>🕳 Open gaps (FVG)</h3>${G.length ? `<table class="mono"><tr><th>Zone</th><th>Disha</th><th>Size</th><th>Umar</th></tr>
      ${G.map(x => `<tr><td>${f(x.lo)} – ${f(x.hi)}</td><td style="color:${x.dir === 'BULL' ? 'var(--up)' : 'var(--dn)'}">${x.dir}</td><td>${fmt(sym, x.size)}</td><td>${x.age} candle${x.touched ? ' · chhua' : ''}</td></tr>`).join('')}</table>
      <div class="note" style="margin-top:6px">3 candle ke beech ka khaali hissa jo abhi poora nahi bhara — bhaav aksar wapas aata hai.</div>` : '<div class="note">Koi khula gap nahi.</div>'}</div>`;
  return h + '</div>';
}

/* ---------- 📝 History ---------- */
const RES = {PENDING: ['⏳ PENDING', 'var(--gold)'], OPEN: ['▶ CHALU', '#7cc4f0'], TP: ['✅ TP1', 'var(--up)'], SL: ['❌ SL', 'var(--dn)'], TIME: ['⏱ 24 घं', 'var(--gold)'],
  MANUAL: ['✋ हाथ से', 'var(--gold)'], EXPIRED: ['⌛ नहीं भरा', 'var(--mu2)'], CANCEL: ['✖ cancel', 'var(--mu2)']};
function listHtml(kind){
  const L = S.trades.filter(x => x.kind === kind), st = tradeStats(L), real = kind === 'real';
  const row = T => {
    const R = RES[T.status] || [T.status, 'var(--mu)'], lp = T.done ? T.pl : livePl(T, S.live[T.sym]);
    return `<div class="pr" style="margin-bottom:8px"><div class="r1"><b style="color:${vc(T.dir)}">${T.dir} ${esc(T.type)}</b> <span>${esc(T.name)}</span>
        <span style="flex:1"></span><b style="color:${R[1]}">${R[0]}</b></div>
      <div class="note">${T.q === 'ok' ? '✅ ' : T.q === 'weak' ? '⚠ ' : 'ℹ '}agreement ${T.score}/${T.act || 10} · ${esc(tfL(T.tf))} · ${DT(T.at)}${T.coarse ? ' · ⚠ kuch hissa 5-min se' : ''}</div>
      <div class="lv"><div class="e">Entry<b class="mono">${(+T.entry).toFixed(T.d)}</b></div><div class="s">SL<b class="mono">${(+T.sl).toFixed(T.d)}</b></div><div class="t">TP1<b class="mono">${(+T.tp).toFixed(T.d)}</b></div></div>
      <div class="row" style="border:0;padding-bottom:0"><span class="l2">${T.fillT && T.status !== 'PENDING' ? 'bhara ' + hm(T.fillT) : 'abhi bhara nahi'}${T.endT ? ' · band ' + DT(T.endT) : ''}</span>
        <b style="color:${lp >= 0 ? 'var(--up)' : 'var(--dn)'}">${T.status === 'PENDING' || T.res === 'CANCEL' ? '' : usd(lp)}</b></div>
      ${T.done ? '' : `<button class="btn red" data-close="${esc(T.id)}" style="width:100%;margin-top:8px;height:38px">${T.status === 'PENDING' ? '✖ Cancel' : '✖ Abhi band karo'}</button>`}</div>`;
  };
  return `<div class="card"><h3>${real ? '✋ मैंने लिए trade' : '📝 Paper trades'} <button id="lClr" style="float:right;background:none;border:0;color:#ff8a95;font-size:10px;font-weight:800">RESET</button></h3>
    <div class="tiles"><div class="tile">Band<b>${st.n}</b></div><div class="tile">Jeet %<b style="color:${!st.n ? 'var(--mu)' : st.pct >= 50 ? 'var(--up)' : 'var(--dn)'}">${st.n ? st.pct + '%' : '—'}</b></div><div class="tile">Net (0.01)<b style="font-size:15px">${usd(st.sum)}</b></div><div class="tile">Chalu<b>${st.open}+${st.pend}</b></div></div>
    <div class="note" style="margin-top:8px">✅ ${st.w} · ❌ ${st.l} · ⌛ nahi bhare / cancel ${st.exp + ((LS.get('ag_expN', {}))[kind] || 0)}. TP = TP1, 0.01 lot, spread nahi gina. Ek candle me TP aur SL dono = SL.</div>
    ${S.note ? `<div class="alert g" style="margin-top:8px">${esc(S.note)}</div>` : ''}</div>
    ${st.byPat.length ? `<div class="card"><h3>🤝 Agreement ke hisaab se</h3><table class="mono"><tr><th>Agreement</th><th>Trade</th><th>Jeet</th><th>Net $</th></tr>
      ${st.byPat.map(x => `<tr><td>${esc(x.k)}</td><td>${x.n}</td><td style="color:${x.pct >= 50 ? 'var(--up)' : 'var(--dn)'}">${x.pct}%</td><td>${usd(x.sum)}</td></tr>`).join('')}</table>
      <div class="note" style="margin:10px 0 4px">Quality (trade ke samay)</div><table class="mono"><tr><th>Quality</th><th>Trade</th><th>Jeet</th><th>Net $</th></tr>
      ${st.byQ.map(x => `<tr><td>${x.k === 'ok' ? '✅ pakka' : x.k === 'weak' ? '⚠ kamzor' : 'ℹ kam data'}</td><td>${x.n}</td><td>${x.pct}%</td><td>${usd(x.sum)}</td></tr>`).join('')}</table></div>` : ''}
    <div class="card">${L.length ? L.slice(0, 60).map(row).join('') : `<div class="empty">${real ? 'Abhi koi record nahi. Analysis ke baad "✋ मैंने ट्रेड लिया" dabao.' : 'Abhi koi paper trade nahi. Analysis ke baad "📝 Paper trade" dabao (ya Setting me Auto Paper ON).'}</div>`}</div>`;
}
function logHtml(){
  const L = S.log.filter(x => S.lf === 'ALL' || x.sym === S.lf);
  return `<div class="card" style="padding:10px"><div class="chips2">${['ALL', ...MKTS].map(m => `<button class="chip ${S.lf === m ? 'on' : ''}" data-lf="${esc(m)}">${m === 'ALL' ? 'All' : esc(nm(m))}</button>`).join('')}</div></div>
    <div class="card" style="padding:10px 8px">${L.length ? `<table class="mono" style="font-size:11px"><tr><th>Samay</th><th>Market</th><th>Side</th><th>Entry</th><th>SL</th><th>TP1</th><th>TP2</th></tr>
      ${L.slice(0, 100).map(x => `<tr><td>${DT(x.t)}</td><td>${esc(nm(x.sym))}</td><td style="color:${x.nt ? 'var(--mu)' : vc(x.dir)};font-weight:800">${x.nt ? '⛔ ' : ''}${x.dir}<span class="note"> ${x.g !== undefined ? x.g + '/3' : x.ag + '/' + x.act}</span></td>
        <td>${fmt(x.sym, x.e)}</td><td>${fmt(x.sym, x.sl)}</td><td>${fmt(x.sym, x.tp1)}</td><td>${fmt(x.sym, x.tp2)}</td></tr>`).join('')}</table>
      <div class="note" style="margin-top:6px">Har ANALYSIS ka final (har market). Wahi market + wahi disha 30 min me dobara nahi likha jaata. <button id="logClr" style="background:none;border:0;color:#ff8a95;font-size:10px;font-weight:800">LOG SAAF</button></div>`
      : '<div class="empty">Abhi koi signal nahi — ANALYSIS karo.</div>'}</div>`;
}
function histHtml(){
  const tabs = [['paper', '📝 Paper'], ['real', '✋ लिया'], ['log', '📜 Signals']];
  return `<div class="wrap"><div class="seg" style="margin:0">${tabs.map(([k, l]) => `<button data-ht="${k}" class="${S.htab === k ? 'on' : ''}">${l}</button>`).join('')}</div>
    ${S.htab === 'log' ? logHtml() : listHtml(S.htab)}</div>`;
}

/* ---------- ⚙ Setting ---------- */
function setHtml(){
  const c = S.cfg, seg = (k, vals, lab) => `<div class="seg">${vals.map(v => `<button data-set="${k}" data-v="${v}" class="${c[k] === v ? 'on' : ''}">${lab ? lab(v) : v}</button>`).join('')}</div>`;
  return `<div class="wrap"><div class="card set">
      <div class="tg"><span class="sg">⛔ NO TRADE dikhao<small>Record PAKKA nahi (✅) to trade ki jagah NO TRADE · Auto Paper bhi nahi</small></span><input type="checkbox" id="sNT" ${c.noTrade !== false ? 'checked' : ''}></div>
      <div class="tg"><span class="sg">🤖 Auto Paper<small>Har ANALYSIS ka chune pair ka FINAL apne aap paper me (NO TRADE par nahi)</small></span><input type="checkbox" id="sAuto" ${c.auto ? 'checked' : ''}></div>
      <div><div class="sg">LIMIT kitni der tak rahe<small>Itne time me nahi bhara to "nahi bhara" (paper + record)</small></div>${seg('expMin', [60, 120, 240], v => v / 60 + ' घं')}</div></div>
    <div class="card"><h3>🧠 Engine ON / OFF</h3>
      ${ENGINES.map(e => `<label class="tg"><span>${esc(e.ic)} ${esc(e.n)} <span class="note">· ${esc(e.s)}</span></span><input type="checkbox" data-eng="${e.k}" ${c.on[e.k] === false ? '' : 'checked'}></label>`).join('')}
      <div class="note" style="margin-top:6px">OFF engine faisle me nahi gina jaata (agla ANALYSIS).</div></div>
    <div class="card"><h3>ℹ Kaise kaam karta hai</h3><div class="note" style="line-height:1.7">
      1) Har engine har band candle par ▲ / ▼ / · deta hai.<br>
      2) Engine ki accuracy = isi pair ki pichhli candles me vote ke kuch candle baad (15m / 1H par 4 candle, 5m par 6) bhaav usi taraf gaya ya nahi — sirf us waqt tak ka data (aage ka nahi).<br>
      3) Wazan: 50% se kam = 0, 60% = 1, 70%+ = 2. Har samooh (Trend 7 · Palat 1 · Level / Candle 2) ka wazan wala jod = us samooh ki ek raay; 3 raay jod kar disha.<br>
      4) Trade: BUY LIMIT paas ke support par (SELL LIMIT resistance par), SL ~1 ATR, TP1 = 1R, TP2 = 2R.<br>
      5) Yahi niyam pichhli candles par chala kar record — spread gin kar, LIMIT tabhi bhara jab bhaav ${FILL_ATR} ATR aage gaya. Chune pair ka record TwelveData ki 5000 candle se (1 credit, 6 ghante yaad).<br>
      6) ✅ PAKKA = ${MINREC}+ trade, jeet 55%+, औसत +0.1R+, kam se kam 2/3 samooh saath. Warna ⛔ NO TRADE.</div></div>
    <div class="note" style="text-align:center">AGENT v${AG_VERSION}</div></div>`;
}

/* ---------- render ---------- */
function render(){
  S.charts.forEach(c => { try{ c.remove() }catch(e){} }); S.charts = [];
  const showCtrl = S.tab === 'sig' || S.tab === 'ana' || S.tab === 'lvl';
  $('ctrl').innerHTML = showCtrl ? `<div class="wrap"><div class="card" style="padding:10px 12px">
      <div class="chips2">${MKTS.map(m => { const r = S.res[m]; return `<button class="chip ${m === S.sym ? 'on' : ''}" data-pick="${esc(m)}">${esc(nm(m))}${r && m !== S.sym ? ` <span style="color:${vc(r.dir)}">${r.dir === 'BUY' ? '▲' : '▼'}</span>` : ''}</button>` }).join('')}</div>
      ${S.tab === 'sig' ? `<div class="seg">${TFS.map(([v, l]) => `<button data-tf="${v}" class="${S.tf === v ? 'on' : ''}">${l}</button>`).join('')}</div>` : ''}</div></div>` : '';
  $('main').innerHTML = S.tab === 'sig' ? sigHtml() : S.tab === 'ana' ? anaHtml() : S.tab === 'lvl' ? lvlHtml() : S.tab === 'hist' ? histHtml() : setHtml();
  const nOpen = S.trades.filter(x => !x.done).length;
  $('nav').innerHTML = [['sig', '🎯', 'Signal'], ['ana', '📊', 'Analysis'], ['lvl', '📍', 'Levels'], ['hist', '📝', 'History' + (nOpen ? ' ' + nOpen : '')], ['set', '⚙', 'Setting']]
    .map(([k, i, l]) => `<button data-tab="${k}" class="${S.tab === k ? 'on' : ''}"><b>${i}</b>${l}</button>`).join('');
  bind();
  if(S.tab === 'sig' && $('agMap')){ try{ drawMap($('agMap')) }catch(e){ $('agMap').innerHTML = '<div class="empty">chart nahi bana</div>' } }
}
function pick(m){
  if(!MKTS.includes(m) || m === S.sym) return;
  S.sym = m; LS.set('ag_sym', m); S.lad = null;
  if(!S.res[m] && S.step && !S.busy) S.step = '';
  render(); window.scrollTo(0, 0);
  if(S.tab === 'ana') loadLadder();
}
function bind(){
  document.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { S.tab = b.dataset.tab; render(); window.scrollTo(0, 0); if(S.tab === 'hist') updateTrades(); if(S.tab === 'ana') loadLadder() });
  document.querySelectorAll('[data-pick]').forEach(b => b.onclick = () => pick(b.dataset.pick));
  document.querySelectorAll('[data-tf]').forEach(b => b.onclick = () => { if(S.tf === b.dataset.tf) return; S.tf = b.dataset.tf; LS.set('ag_tf', S.tf); S.res = {}; S.at = 0; S.step = ''; render() });
  if($('aRun')) $('aRun').onclick = run;
  if($('aPaper')) $('aPaper').onclick = () => { if(addTrade('paper')) render() };
  if($('aReal')) $('aReal').onclick = () => { if(addTrade('real')) render() };
  document.querySelectorAll('[data-ht]').forEach(b => b.onclick = () => { S.htab = b.dataset.ht; render() });
  document.querySelectorAll('[data-lf]').forEach(b => b.onclick = () => { S.lf = b.dataset.lf; render() });
  if($('logClr')) $('logClr').onclick = () => { if(!confirm('Saara signal log saaf karein?')) return; S.log = []; LS.set('ag_log', []); render() };
  document.querySelectorAll('[data-close]').forEach(b => b.onclick = () => closeTrade(b.dataset.close));
  if($('lClr')) $('lClr').onclick = () => { const k = S.htab; if(!confirm((k === 'real' ? 'Saare "लिया" record' : 'Saare paper trade') + ' saaf karein?')) return; S.trades = S.trades.filter(x => x.kind !== k); const c = LS.get('ag_expN', {}); delete c[k]; LS.set('ag_expN', c); saveTrades(); render() };
  document.querySelectorAll('[data-set]').forEach(b => b.onclick = () => { const k = b.dataset.set, v = b.dataset.v; S.cfg[k] = isNaN(+v) ? v : +v; saveCfg(); render() });
  if($('sAuto')) $('sAuto').onchange = e => { S.cfg.auto = e.target.checked; saveCfg() };
  if($('sNT')) $('sNT').onchange = e => { S.cfg.noTrade = e.target.checked; saveCfg(); render() };
  document.querySelectorAll('[data-eng]').forEach(c => c.onchange = () => { S.cfg.on[c.dataset.eng] = c.checked; saveCfg() });
}
function clock(){ const c = $('clock'); if(c) c.innerHTML = `<b>${hm(Date.now())}</b><br>IST` }
async function hardRefresh(){
  toast('⟳ naya version la rahe hain…');
  try{ const r = navigator.serviceWorker && await navigator.serviceWorker.getRegistration(); if(r) await r.update() }catch(e){}
  location.reload();
}

$('pVer').textContent = 'v' + AG_VERSION;
$('pRef').onclick = hardRefresh;
render(); clock(); updateTrades();
let wasOld = false;
setInterval(() => { clock(); const o = isOld(); if(S.tab === 'sig' && S.at && o && !wasOld) render(); wasOld = o }, 30e3);
setInterval(() => { if(!document.hidden) updateTrades() }, 30e3);
document.addEventListener('visibilitychange', () => { if(!document.hidden) updateTrades() });
