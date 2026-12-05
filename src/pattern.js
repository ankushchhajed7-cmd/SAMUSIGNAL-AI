/* 🧩 PATTERN page v1.4.1 (app v1.47.5: ⌛ nahi bhara trade list se apne aap hat-ta, ginti bachti) · v1.4.0 (app v1.47.4: 🚀 TRADE TO MT5 · PERSONAL FX — sirf entry jaati hai, baaki EA) · v1.3.0 (app v1.47.3: hamesha EK trade + asli quality ✅ / ⚠ / ℹ) · v1.2.0 (app v1.47.2: FINAL = Backtest Lab ka asli record, nakli 'bharosa' hataya) · v1.1.0 (app v1.47.1: sirf EK chart — sabse pakka) · v1.0.0 (app v1.47.0) — user 4 Dec 2026:
   upar TradingView live chart, neeche ANALYSIS button. Analysis 14 pattern-chart (S/R, HH/HL, M, W, Supply/Demand, Triangle,
   H&S, Channel, Sweep, Retest, Fibo, Flag, Wedge, FVG) se milata hai; jo fit baithe (score >= 70) unke chart lakeer ke saath,
   aur sabse achhe ka trade: MARKET / LIMIT / STOP + Entry, SL, TP.
   📝 Paper trade (auto bhi) · ✋ मैंने ट्रेड लिया (khud ka record) · 🚀 TRADE TO MT5 · PERSONAL FX (v1.4.0, user 5 Dec: sirf entry
   — dir + MARKET / LIMIT / STOP + bhaav — Firebase /personalfx/orders; lot, SL / TP, hedge, cycle sab PERSONAL FX EA ke niyam).
   Data: MT5 feed (Exness) → na mile to TwelveData. localStorage: sai_pt_* */
import {LS, keys, series, quotes, feedStatus, fbUrl} from './data.js';
import {accounts, orderKey, ORDER_ST} from './bridge.js';   /* v1.4.0: 🚀 PERSONAL FX */
import {SPECS, PAIRS, fmt, pipUsd} from './symbols.js';
import {TF_MS} from './engine.js';
import {PT_VERSION, PATTERNS, patName, analyzeAll, pickOne, newTrade, feedTrade, manualClose, livePl, tradeStats} from './patternrules.js';

const $ = id => document.getElementById(id);
const esc = s => String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const IST = {timeZone: 'Asia/Kolkata'};
const hm = t => new Date(t).toLocaleTimeString('en-GB', {...IST, hour: '2-digit', minute: '2-digit', hour12: false});
const DT = t => new Date(t).toLocaleString('en-GB', {...IST, day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', hour12: false});
const usd = v => (v >= 0 ? '+$' : '−$') + Math.abs(+v || 0).toFixed(2);
const COL = {up: '#2fe08a', dn: '#ff5d6c', gold: '#e8c35a', mu: '#8f877a'};
const vc = d => d === 'SELL' ? 'var(--dn)' : 'var(--up)';
function toast(m, ms = 2600){ const t = $('toast'); t.textContent = m; t.style.display = 'block'; clearTimeout(toast.t); toast.t = setTimeout(() => t.style.display = 'none', ms) }

const TFS = [['5min', '5m'], ['15min', '15m'], ['1h', '1H']];
const TVI = {'5min': '5', '15min': '15', '1h': '60'};
const MAX_MS = 15 * 60e3;                 /* analysis 15 min tak hi trade layak */
const CFG0 = {min: 70, auto: true, expMin: 240, tvSrc: 'OANDA', on: {}, mt5: true};   /* v1.4.0: mt5 = 🚀 button ON */
const S = {sym: LS.get('pt_sym', 'XAU/USD'), tf: LS.get('pt_tf', '15min'), tab: 'an', cfg: Object.assign({}, CFG0, LS.get('pt_cfg', {})),
  res: null, busy: false, step: '', trades: LS.get('pt_trades', []), live: {}, charts: [], tvKey: '', note: '',
  accts: [], pick: LS.get('pt_acct', []), send: null};   /* v1.4.0: PERSONAL FX accounts (online) + chune hue + bheje order ka haal */
if(S.cfg.mt5 === undefined || LS.get('pt_mt5v', 0) < 1){ S.cfg.mt5 = true; LS.set('pt_mt5v', 1); LS.set('pt_cfg', S.cfg) }   /* v1.4.0: pehli baar ON */
if(!SPECS[S.sym]) S.sym = 'XAU/USD';
if(!TVI[S.tf]) S.tf = '15min';
const saveCfg = () => LS.set('pt_cfg', S.cfg);
/* v1.4.1: user 5 Dec — "nahi bhara wale trade list se auto remove". EXPIRED hatao, sirf ginti rakho (sai_pt_expN {paper, real}) */
function purgeExp(){
  const x = S.trades.filter(t => t.res === 'EXPIRED'); if(!x.length) return false;
  const c = LS.get('pt_expN', {}); x.forEach(t => { c[t.kind] = (c[t.kind] || 0) + 1 }); LS.set('pt_expN', c);
  S.trades = S.trades.filter(t => t.res !== 'EXPIRED'); return true;
}
const saveTrades = () => { purgeExp(); S.trades = S.trades.slice(0, 300); LS.set('pt_trades', S.trades) };
if(purgeExp()) LS.set('pt_trades', S.trades);   /* purane jama "nahi bhara" bhi hatao */

/* ---------- TradingView live chart (sirf dikhane ke liye; analysis apne candles se) ---------- */
const tvSym = sym => sym === 'BTC/USD' ? 'BITSTAMP:BTCUSD' : (S.cfg.tvSrc || 'OANDA') + ':' + SPECS[sym].n;
function mountTV(force){
  const key = S.sym + '|' + S.tf + '|' + S.cfg.tvSrc;
  if(!force && S.tvKey === key) return; S.tvKey = key;
  const box = $('tvBox');
  box.innerHTML = '<div class="msg">TradingView chart load ho raha hai…</div><div class="tradingview-widget-container" style="height:100%;width:100%;position:relative"><div class="tradingview-widget-container__widget" style="height:100%;width:100%"></div></div>';
  const sc = document.createElement('script');
  sc.src = 'https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js'; sc.async = true;
  sc.innerHTML = JSON.stringify({autosize: true, symbol: tvSym(S.sym), interval: TVI[S.tf], timezone: 'Asia/Kolkata', theme: 'dark', style: '1', locale: 'in',
    backgroundColor: '#0b0b0b', gridColor: 'rgba(255,255,255,0.04)', hide_side_toolbar: false, allow_symbol_change: false, save_image: false, calendar: false,
    support_host: 'https://www.tradingview.com'});
  sc.onerror = () => { const m = box.querySelector('.msg'); if(m) m.textContent = 'TradingView nahi khula — internet dekho' };
  box.lastChild.appendChild(sc);
}

/* ---------- 📊 asli record (SAMU Backtest Lab research/pattern-14 -> data/pattern-stats.json) ---------- */
let ST = null;
async function loadStats(){
  if(ST) return ST;
  try{ const r = await fetch('data/pattern-stats.json', {cache: 'no-cache'}); ST = r.ok ? await r.json() : null }catch(e){ ST = null }
  return ST || {rec: {}, data: {}};
}
const recTxt = x => x ? `${x.n} trade · jeet ${x.pct}% · औसत ${x.R >= 0 ? '+' : ''}${x.R}R` : 'record nahi';

/* ---------- 🔍 ANALYSIS ---------- */
async function run(){
  if(S.busy) return;
  const s = keys(), sym = S.sym, tf = S.tf, sp = SPECS[sym];
  S.busy = true; S.step = '<span class="spin">◐</span> candles la rahe hain…'; render();
  try{
    await feedStatus(s, true);
    const got = await series(s, sym, tf, 300, true), now = Date.now();
    const all = got.bars, closed = all.filter(b => b.t + TF_MS[tf] <= now);
    if(closed.length < 100) throw new Error(`Sirf ${closed.length} candle mili — kam se kam 100 chahiye`);
    S.step = '<span class="spin">◐</span> 14 chart se mila rahe hain…'; render();
    let px = 0; try{ const q = (await quotes(s, [sym], true))[sym]; if(q && q.p > 0){ px = q.p; S.live[sym] = q.p } }catch(e){}
    if(!(px > 0)) px = all[all.length - 1].c;
    const r = analyzeAll(closed, {px, on: S.cfg.on, minScore: S.cfg.min, now});
    const st = await loadStats(), rk = sp.n + '|' + tf;
    Object.assign(r, pickOne(r, st.rec[rk]), {rk, rd: st.data[sp.n] || null, rAt: st.at || ''});
    S.res = Object.assign(r, {sym, tf, src: got.src === 'mt5' ? 'MT5 feed (Exness)' : 'TwelveData', bars: all.slice(-200), usdU: pipUsd(sym, 0.01) / sp.pip});
    S.step = `✓ ${hm(now)} · ${esc(S.res.src)} · ${closed.length} candle · ${r.best ? '⭐ ' + esc(patName(r.best.k)) + ' (asli record)' : 'NO TRADE'}`;
    if(S.cfg.auto && r.best){ const t = addTrade('paper', r.best, true); if(t) S.step += ' · 🤖 paper me juda' }
  }catch(e){
    S.step = `<span style="color:var(--dn)">❌ ${esc(e.message || String(e))}</span>`;
  }finally{ S.busy = false; render() }
}
const isOld = r => !r || Date.now() - r.at > MAX_MS;

/* ---------- 📝 paper / ✋ liya ---------- */
function addTrade(kind, it, silent){
  const r = S.res;
  if(!r || isOld(r)){ toast('Analysis 15 min se purana — dobara ANALYSIS'); return null }
  if(S.trades.some(x => !x.done && x.kind === kind && x.sym === r.sym && x.k === it.k && x.dir === it.dir)){
    if(!silent) toast('Ye trade pehle se chalu hai (' + (kind === 'real' ? 'लिया' : 'paper') + ')'); return null }
  const sp = SPECS[r.sym];
  let entry = it.plan.entry, type = it.plan.type;
  if(kind === 'real'){
    const v = prompt(`✋ ${sp.n} ${it.dir} ${type}\nKis bhaav par liya / lagaya? (khaali = ${fmt(r.sym, entry)})`, fmt(r.sym, entry));
    if(v === null) return null;
    const n = parseFloat(String(v).replace(',', '.'));
    if(n > 0 && Math.abs(n - entry) > 1e-9){
      entry = n;
      const s = it.dir === 'BUY' ? 1 : -1, px = S.live[r.sym] || r.px;
      if(type !== 'MARKET' && Math.abs(px - n) <= 0.25 * r.a) type = 'MARKET';
      if(s * (entry - it.plan.sl) <= 0 || s * (it.plan.tp - entry) <= 0){ alert('Ye bhaav SL / TP ke galat taraf hai — trade nahi juda'); return null }
    }
  }
  const T = newTrade({id: (kind === 'real' ? 'R' : 'P') + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), kind, sym: r.sym, name: sp.n, d: sp.d,
    dir: it.dir, type, k: it.k, score: it.score, q: r.best && r.best.k === it.k ? r.q : '', entry, sl: it.plan.sl, tp: it.plan.tp, usdU: r.usdU, at: Date.now(), expMin: S.cfg.expMin, tf: r.tf});
  S.trades.unshift(T); saveTrades();
  if(!silent) toast(`${kind === 'real' ? '✋ Record' : '📝 Paper'}: ${sp.n} ${it.dir} ${type} @ ${fmt(r.sym, entry)}`);
  return T;
}
async function updateTrades(){
  const open = S.trades.filter(x => !x.done); if(!open.length) return;
  const s = keys();
  if(!(await feedStatus(s)).ok){ S.note = '⚠ MT5 feed band — paper / record ka hisaab ruka hai, feed aate hi aage chalega'; if(S.tab !== 'an') render(); return }
  S.note = '';
  for(const sym of [...new Set(open.map(x => x.sym))]){
    let b1; try{ b1 = (await series(s, sym, '1min', 250)).bars }catch(e){ continue }
    const now = Date.now(), c1 = b1.filter(b => b.t + 60e3 <= now);
    for(const T of open.filter(x => x.sym === sym)){
      if(c1.length && T.next < c1[0].t){                     /* app der tak band tha -> beech ka 5-min se */
        try{ const b5 = (await series(s, sym, '5min', 250)).bars.filter(b => b.t + 300e3 <= c1[0].t); feedTrade(T, b5, 300e3, now); T.coarse = true }catch(e){}
      }
      feedTrade(T, c1, 60e3, now);
    }
    try{ const q = (await quotes(s, [sym]))[sym]; if(q && q.p > 0) S.live[sym] = q.p }catch(e){}
  }
  saveTrades();
  if(S.tab !== 'an') render();
}
function closeTrade(id){
  const T = S.trades.find(x => x.id === id); if(!T || T.done) return;
  const px = S.live[T.sym];
  if(T.status === 'OPEN' && !(px > 0)){ toast('Live bhaav nahi mila — thodi der baad'); return }
  if(!confirm(T.status === 'PENDING' ? 'Ye pending order cancel karein?' : `Abhi ${fmt(T.sym, px)} par band karein?`)) return;
  manualClose(T, px); saveTrades(); render();
}

/* ---------- chhote chart (Lightweight Charts) ---------- */
const toS = t => Math.floor(t / 1000) + 19800;          /* IST me time axis */
function drawMini(el, it){
  const withPlan = el && el.dataset.plan === '1';
  if(!window.LightweightCharts || !el) return;
  const r = S.res, bars = r.bars, d = (it && it.draw) || {};
  const times = [...(d.segs || []).flatMap(x => [x.t1]), ...(d.marks || []).map(x => x.t)].filter(Boolean);
  const startT = Math.min(bars[Math.max(0, bars.length - 110)].t, ...(times.length ? times : [Infinity]));
  const B = bars.filter(b => b.t >= startT).slice(-170);
  const ch = LightweightCharts.createChart(el, {width: el.clientWidth || 340, height: el.clientHeight || 230,
    layout: {background: {type: 'solid', color: '#050505'}, textColor: '#a39a86', fontSize: 10},
    grid: {vertLines: {color: 'rgba(255,255,255,0.03)'}, horzLines: {color: 'rgba(255,255,255,0.04)'}},
    rightPriceScale: {borderColor: 'rgba(232,195,90,0.2)'}, timeScale: {borderColor: 'rgba(232,195,90,0.2)', timeVisible: true, secondsVisible: false, rightOffset: 6},
    handleScroll: false, handleScale: false, crosshair: {mode: 0}});
  S.charts.push(ch);
  const cs = ch.addCandlestickSeries({upColor: '#2fe08a', downColor: '#ff5d6c', borderVisible: false, wickUpColor: '#2fe08a', wickDownColor: '#ff5d6c', priceLineVisible: false});
  cs.setData(B.map(b => ({time: toS(b.t), open: b.o, high: b.h, low: b.l, close: b.c})));
  const first = B[0].t;
  (d.segs || []).forEach(x => {
    let {t1, p1, t2, p2} = x; if(!(t2 > t1)) return;
    if(t1 < first){ if(t2 <= first) return; p1 = p1 + (p2 - p1) * (first - t1) / (t2 - t1); t1 = first }
    const ls = ch.addLineSeries({color: COL[x.c] || COL.mu, lineWidth: 2, priceLineVisible: false, lastValueVisible: false, crosshairMarkerVisible: false});
    ls.setData([{time: toS(t1), value: p1}, {time: toS(t2), value: p2}]);
  });
  (d.lines || []).forEach(x => cs.createPriceLine({price: x.p, color: COL[x.c] || COL.mu, lineWidth: 1, lineStyle: 2, axisLabelVisible: false, title: x.t || ''}));
  if(it && withPlan){ const P = it.plan;
  cs.createPriceLine({price: P.entry, color: COL.gold, lineWidth: 2, lineStyle: 0, axisLabelVisible: true, title: P.type});
  cs.createPriceLine({price: P.sl, color: COL.dn, lineWidth: 1, lineStyle: 0, axisLabelVisible: true, title: 'SL'});
  cs.createPriceLine({price: P.tp, color: COL.up, lineWidth: 1, lineStyle: 0, axisLabelVisible: true, title: 'TP'}) }
  const mk = (d.marks || []).filter(x => x.t >= first).sort((a, b) => a.t - b.t)
    .map(x => ({time: toS(x.t), position: x.pos === 'above' ? 'aboveBar' : 'belowBar', color: COL[x.c] || COL.mu, shape: x.pos === 'above' ? 'arrowDown' : 'arrowUp', text: x.text}));
  if(mk.length) cs.setMarkers(mk);
  ch.timeScale().fitContent();
}

/* ---------- UI ---------- */
const otName = (dir, type) => `${dir} ${type}`;
/* ---------- v1.4.0: 🚀 TRADE TO MT5 · PERSONAL FX (sirf entry; baaki EA) ---------- */
const acctName = a => (a.real ? 'REAL ' : 'DEMO ') + a.login;
function chosenAccts(){ const c = S.accts.filter(a => S.pick.includes(a.login)); if(c.length) return c; const d = S.accts.find(a => !a.real) || S.accts[0]; return d ? [d] : [] }   /* na chuna ho to pehle DEMO (REAL sirf khud chunne par) */
function acctLine(){
  if(!S.accts.length) return '<div class="note" style="margin-top:4px;color:var(--gold)">⚠ Koi PERSONAL FX account online nahi dikha — order Firebase me rahega, EA chalu hote hi lagega.</div>';
  return `<div class="note" style="margin-top:4px">Account: ${chosenAccts().map(a => `<b style="color:${a.real ? 'var(--dn)' : '#7cc4f0'}">${esc(acctName(a))}</b>`).join(' + ')}${S.accts.length > 1 ? ' · badlo: ⚙ Setting' : ''}</div>`;
}
async function loadAccts(){
  try{ S.accts = (await accounts(keys())).filter(a => a.online) }catch(e){ S.accts = [] }
  S.pick = S.pick.filter(l => S.accts.some(a => a.login === l));
  if(S.tab === 'set' || (S.tab === 'an' && S.res && !S.send)) render();
}
/* order type bhaav ke hisaab se sahi taraf? (EA galat taraf ka pending broker se fail karwata) */
function liveType(dir, type, entry, px, a){
  if(type === 'MARKET' || !(px > 0)) return type;
  const s = dir === 'BUY' ? 1 : -1, ok = type === 'LIMIT' ? s * (px - entry) > 0 : s * (entry - px) > 0;
  return ok && Math.abs(px - entry) > 0.05 * a ? type : 'MARKET';
}
async function sendMt5(k){
  const r = S.res, it = r && r.list.find(x => x.k === k);
  if(!r || !it){ toast('Pehle ANALYSIS karo'); return }
  if(isOld(r)){ toast('Analysis 15 min se purana — dobara ANALYSIS'); render(); return }
  const s = keys(), sp = SPECS[r.sym];
  await loadAccts();
  const chosen = S.accts.length ? chosenAccts() : [], real = chosen.some(a => a.real);
  let px = r.px; try{ const q = (await quotes(s, [r.sym], true))[r.sym] || {}; if(q.p > 0) px = q.p }catch(e){}
  const type = liveType(it.dir, it.plan.type, it.plan.entry, px, r.a), entry = type === 'MARKET' ? 0 : +(+it.plan.entry).toFixed(sp.d);
  const msg = `🚀 PERSONAL FX ko entry\n\n${sp.n} ${it.dir} ${type}${type === 'MARKET' ? '' : ' @ ' + fmt(r.sym, entry)}\n${patName(it.k)} · live ${fmt(r.sym, px)}` +
    (type !== it.plan.type ? `\n⚠ ${it.plan.type} ka bhaav ab galat taraf / bahut paas — MARKET jayega` : '') +
    '\n\n' + (chosen.length ? 'Account: ' + chosen.map(acctName).join(', ') : '⚠ Koi PERSONAL FX account online nahi — order Firebase me rahega') +
    (real ? '\n\n🔴🔴 REAL ACCOUNT — asli paisa! Pakka?' : '') + (r.q !== 'ok' ? '\n⚠ Pattern ka record pakka nahi (' + (r.q === 'weak' ? 'kamzor' : 'record nahi') + ').' : '') +
    `\n\nYe app ka SL / TP EA par NAHI lagega. Lot, SL / TP, hedge, $2 cycle — PERSONAL FX ke niyam. Us pair par trade pehle se ho to EA SKIP karega.${type === 'MARKET' ? '' : '\nLIMIT / STOP 60 min me na bhare to EA hata dega.'}\n\nBhejein?`;
  if(!confirm(msg)) return;
  const now = Date.now(), batch = 'P' + now.toString(36), sent = [];
  try{
    for(const a of (chosen.length ? chosen : [null])){
      const key = orderKey(now + sent.length);
      const body = {id: now + sent.length, pair: sp.n, type: it.dir + type, entry, live: +(+px).toFixed(sp.d), at: now, exp: 60, status: 'NEW',
        src: 'SAMUSIGNAL AI PATTERN', pat: it.k, batch, leg: 1, legs: 1};
      if(a) body.acct = a.login;
      const res = await fetch(fbUrl(s, 'personalfx/orders/' + key), {method: 'PUT', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body)});
      if(!res.ok) throw new Error(res.status === 401 || res.status === 403 ? 'Firebase ne mana kiya (auth)' : 'HTTP ' + res.status);
      sent.push({key, acct: a ? acctName(a) : ''});
    }
  }catch(e){ if(!sent.length){ alert('Order nahi gaya — ' + e.message); return } toast('Kuch account par nahi gaya: ' + e.message) }
  toast(`🚀 Gaya — ${sp.n} ${it.dir} ${type}`);
  S.send = {keys: sent, st: {}, at: now, txt: `${sp.n} ${it.dir} ${type}`}; renderSend();
  for(let i = 0; i < 40; i++){
    for(const x of sent){ try{ const q = await fetch(fbUrl(s, 'personalfx/orders/' + x.key), {cache: 'no-store'}); if(q.ok){ const o = await q.json(); if(o) S.send.st[x.key] = o } }catch(e){} }
    renderSend();
    if(sent.every(x => S.send.st[x.key] && S.send.st[x.key].status && S.send.st[x.key].status !== 'NEW')) return;
    await new Promise(z => setTimeout(z, 3000));
  }
  S.send.slow = true; renderSend();
}
function sendHtml(){
  if(!S.send) return '';
  const col = c => ({up: 'var(--up)', dn: 'var(--dn)', gold: 'var(--gold)', mu: 'var(--mu)'}[c] || 'var(--mu)');
  return `<div class="note" style="margin-top:8px">🚀 ${esc(S.send.txt)} · ${hm(S.send.at)}</div>` + S.send.keys.map(x => { const o = S.send.st[x.key] || {}, st = o.status || 'NEW', L = ORDER_ST[st] || [st, 'mu'];
    return `<div style="border:1px solid ${col(L[1])};border-radius:10px;padding:8px 10px;margin-top:6px"><b style="color:${col(L[1])}">${esc(L[0])}</b>${x.acct ? ' · ' + esc(x.acct) : ''}
      <div class="note mono">${esc(String(o.msg || o.note || o.res || (st === 'NEW' ? 'EA order padh raha hai…' : '')))}</div></div>` }).join('') +
    (S.send.slow ? '<div class="note" style="margin-top:6px">2 min me EA ka jawab nahi — PERSONAL FX chalu hai? (WebRequest / AppPollSec)</div>' : '');
}
function renderSend(){ const el = $('ptSend'); if(el) el.innerHTML = sendHtml() }
function levels(sym, it, usdU){
  const P = it.plan, risk = Math.abs(P.entry - P.sl) * usdU, rew = Math.abs(P.tp - P.entry) * usdU;
  return `<div class="lv"><div class="e">Entry<b class="mono">${fmt(sym, P.entry)}</b></div><div class="s">SL<b class="mono">${fmt(sym, P.sl)}</b></div><div class="t">TP<b class="mono">${fmt(sym, P.tp)}</b></div></div>
    <div class="note" style="margin-top:6px">Risk:Reward <b style="color:var(--gold)">1 : ${P.rr}</b> · 0.01 lot par SL −$${risk.toFixed(2)} · TP +$${rew.toFixed(2)}</div>`;
}
function tradeBtns(k, old){
  return `<div class="btns" style="margin-top:10px"><button class="btn ghost" data-paper="${esc(k)}" ${old ? 'disabled' : ''}>📝 Paper trade</button>
    <button class="btn blue" data-real="${esc(k)}" ${old ? 'disabled' : ''}>✋ मैंने ट्रेड लिया</button></div>
    ${S.cfg.mt5 ? `<button class="btn mt5" data-mt5="${esc(k)}" style="width:100%;margin-top:8px" ${old ? 'disabled' : ''}>🚀 TRADE TO MT5 · PERSONAL FX</button>
    <div class="note" style="margin-top:4px">Sirf entry jayegi (disha + order type + bhaav). Lot, SL / TP, hedge, $2 cycle — sab PERSONAL FX EA ke niyam. LIMIT / STOP 60 min me na bhare to EA hata dega.</div>
    ${acctLine()}<div id="ptSend">${sendHtml()}</div>`
    : `<button class="btn lock" data-mt5off="1" style="width:100%;margin-top:8px">🔒 MT5 band — ⚙ Setting me ON karo</button>`}`;
}
/* v1.1.0: user — "3-4 chart = confusion. Sirf EK — sabse zyada sambhavna wala chart, uska SL / TP / order type". Baaki 14 sirf ek band list me (bina chart / button). */
/* v1.1.0: user — "jo chart sabse upar, wahi shuru me; baaki uske neeche" — baaki charts sirf dekhne ke liye (score kram me), bina SL / TP / button */
function restCharts(r){
  const ord = PATTERNS.filter(P => !(r.best && r.best.k === P.k)).map(P => ({P, it: r.list.find(x => x.k === P.k), ms: r.miss.find(x => x.k === P.k)}))
    .sort((x, y) => (y.it ? y.it.score + (y.it.fit ? 100 : 0) : -1) - (x.it ? x.it.score + (x.it.fit ? 100 : 0) : -1));
  return `<div class="lbl" style="margin:6px 4px 0">${r.best ? `BAAKI ${ord.length} CHART — sirf dekhne ke liye (trade upar wale ⭐ ka)` : `${ord.length} CHART — sirf dekhne ke liye`}</div>` + ord.map(({P, it, ms}) => {
    const tag = it ? (it.fit ? `<span class="nofit" style="color:var(--up);border-color:rgba(47,224,138,0.4)">✓ ${it.dir} ${it.score}</span>` : `<span class="nofit">✗ ${it.dir} ${it.score}</span>`) : '<span class="nofit">✗ NOT FIT</span>';
    const why = (it ? (it.fit ? it.why[0] : `match ${it.score} — ${r.minScore} se kam`) : ms ? ms.why : '') + (it && it.fit ? ` · record: ${recTxt(it.rec)}${it.rec && it.rec.ok ? ' ✓' : ' ✗'}` : '');
    return `<div class="pr dim" style="${it && it.fit ? 'opacity:.8' : ''}"><div class="r1"><span class="nm" style="font-size:14px">${esc(P.ic)} ${esc(P.n)}</span>${tag}</div>
      <div class="note" style="margin-top:4px">${esc(why)}</div><div class="mini sm" data-mini="${esc(P.k)}"></div></div>`;
  }).join('');
}
function anHtml(){
  const r = S.res;
  if(!r) return `<div class="card"><div class="empty">ऊपर chart देखो, फिर <b>🔍 ANALYSIS</b> दबाओ।<br>14 chart में से <b>सिर्फ़ एक</b> — जिसकी संभावना सबसे ज़्यादा — उसका order (MARKET / LIMIT / STOP), SL और TP मिलेगा।</div></div>`;
  const sym = r.sym, sp = SPECS[sym], old = isOld(r), b = r.best;
  const trC = r.tr.dir === 'UP' ? 'var(--up)' : r.tr.dir === 'DOWN' ? 'var(--dn)' : 'var(--gold)';
  let h = `<div class="card"><div class="lbl">${esc(sp.n)} · ${esc(TFS.find(x => x[0] === r.tf)[1])} · ${hm(r.at)}</div>
      <div class="big" style="color:${trC};font-size:24px">${r.tr.dir === 'UP' ? '🟢 UPTREND' : r.tr.dir === 'DOWN' ? '🔴 DOWNTREND' : '⚪ RANGE'}</div>
      <div class="note">Live ${fmt(sym, r.px)} · ATR ${r.a.toFixed(sp.d)} · ${esc(r.src)}</div>
      ${old ? '<div class="alert g" style="margin-top:8px">⏱ Ye analysis 15 min se purana hai — trade ke liye dobara ANALYSIS karo.</div>' : ''}</div>`;
  if(b){
    const P = PATTERNS.find(x => x.k === b.k), c = b.rec, tfL = TFS.find(x => x[0] === r.tf)[1];
    const Q = {ok: ['✅ PAKKA — asli record pass', 'var(--up)', 'rgba(47,224,138,0.12)'], weak: ['⚠ KAMZOR — abhi ka sabse achha, par record ghaate / kam ka', 'var(--gold)', 'rgba(232,195,90,0.12)'],
      norec: ['ℹ RECORD NAHI — is pair / TF ka backtest nahi', '#7cc4f0', 'rgba(124,196,240,0.1)']}[r.q];
    const sgn = v => (v >= 0 ? '+' : '') + v;
    h += `<div class="pr fit" style="padding:14px">
      <div class="lbl" style="color:var(--gold)">⭐ ABHI KA EK CHART</div>
      <div class="r1" style="margin-top:4px"><span class="nm" style="font-size:18px">${esc(P.ic)} ${esc(P.n)}</span>${c ? `<span class="sc" style="color:${c.R >= 0 ? 'var(--up)' : 'var(--dn)'}">${sgn(c.R)}<small>R</small></span>` : ''}</div>
      <div style="margin-top:8px;border-radius:10px;padding:7px 10px;font-size:12.5px;font-weight:800;color:${Q[1]};background:${Q[2]};border:1px solid ${Q[1]}">${Q[0]}</div>
      <div style="text-align:center;margin:10px 0 4px"><div class="big" style="color:${vc(b.dir)};font-size:34px">${b.dir === 'BUY' ? '🟢' : '🔴'} ${esc(otName(b.dir, b.plan.type))}</div>
        <div class="note">${b.plan.type === 'MARKET' ? 'Bhaav abhi entry par hai — seedha market' : b.plan.type === 'LIMIT' ? 'Bhaav wapas entry par aaye tab bharega' : 'Bhaav entry ke paar jaaye tab bharega (breakout)'}</div></div>
      <div class="mini big" data-mini="${esc(b.k)}" data-plan="1"></div>
      ${levels(sym, b, r.usdU)}
      <ul class="why">${b.why.map(w => `<li>${esc(w)}</li>`).join('')}</ul>
      ${c ? `<div class="alert g" style="margin-top:8px;line-height:1.6"><b>📊 Asli record</b> — ${esc(sp.n)} ${esc(tfL)}, Exness ${r.rd ? esc(r.rd.from) + ' → ' + esc(r.rd.to) + ' (' + r.rd.days + ' din)' : ''}<br>
        Jab bhi ye chart fit baitha: <b>${c.n} trade · jeet ${c.pct}% · औसत ${sgn(c.R)}R</b> (har $1 risk par ${c.R >= 0 ? '~$' + c.R + ' fayda' : '~$' + Math.abs(c.R) + ' nuksan'}, spread ke baad)<br>
        Pehla 60%: ${sgn(c.RA)}R · baad ka 40%: ${sgn(c.RB)}R${r.q === 'ok' && c.pct < 40 ? '<br>Jeet % kam hai par TP bada (1:' + b.plan.rr + ') — isliye kul fayde me' : ''}${r.q === 'weak' ? '<br>Abhi koi pass wala chart nahi — ye unme sabse achha hai. Lot chhota rakho ya paper par parkho.' : ''}</div>`
        : '<div class="note" style="margin-top:8px">Is pair / TF ka Backtest Lab record nahi — sirf chart match se chuna. Paper par parkho.</div>'}
      <div class="note" style="margin-top:6px">Chart match ${b.score}${b.fit ? '' : ' (fit se kam)'} · ${r.agree.length ? `saath: ${r.agree.map(x => esc(patName(x.k))).join(', ')}` : 'koi aur fit chart saath nahi'}${r.againstL.length ? ` · ulte: ${r.againstL.map(x => esc(patName(x.k))).join(', ')}` : ''}. Pichhla record hai, aage ki guarantee nahi.</div>
      ${tradeBtns(b.k, old)}</div>`;
  }else{
    h += `<div class="card" style="text-align:center;border-color:var(--gold)"><div class="big" style="color:var(--gold)">… pattern nahi bana</div>
      <div class="note" style="margin-top:6px">Is candle par koi pattern saaf nahi (bahut kam hota hai) — agli candle par dobara ANALYSIS.</div></div>`;
  }
  h += restCharts(r);
  return h;
}
const RES = {PENDING: ['⏳ PENDING', 'var(--gold)'], OPEN: ['▶ CHALU', '#7cc4f0'], TP: ['✅ TP', 'var(--up)'], SL: ['❌ SL', 'var(--dn)'], TIME: ['⏱ 24 घं', 'var(--gold)'],
  MANUAL: ['✋ हाथ से', 'var(--gold)'], EXPIRED: ['⌛ नहीं भरा', 'var(--mu2)'], CANCEL: ['✖ cancel', 'var(--mu2)']};
function listHtml(kind){
  const L = S.trades.filter(x => x.kind === kind), st = tradeStats(L), real = kind === 'real';
  const row = T => {
    const R = RES[T.status] || [T.status, 'var(--mu)'], lp = T.done ? T.pl : livePl(T, S.live[T.sym]);
    return `<div class="pr" style="margin-bottom:8px"><div class="r1"><b style="color:${vc(T.dir)}">${T.dir} ${esc(T.type)}</b> <span>${esc(T.name)}</span>
        <span style="flex:1"></span><b style="color:${R[1]}">${R[0]}</b></div>
      <div class="note">${T.q === 'ok' ? '✅ ' : T.q === 'weak' ? '⚠ ' : T.q === 'norec' ? 'ℹ ' : ''}${esc(patName(T.k))}${T.score ? ' · score ' + T.score : ''}${T.tf ? ' · ' + esc((TFS.find(x => x[0] === T.tf) || [0, T.tf])[1]) : ''} · ${DT(T.at)}${T.coarse ? ' · ⚠ kuch hissa 5-min se' : ''}</div>
      <div class="lv"><div class="e">Entry<b class="mono">${(+T.entry).toFixed(T.d)}</b></div><div class="s">SL<b class="mono">${(+T.sl).toFixed(T.d)}</b></div><div class="t">TP<b class="mono">${(+T.tp).toFixed(T.d)}</b></div></div>
      <div class="row" style="border:0;padding-bottom:0"><span class="l2">${T.fillT && T.status !== 'PENDING' ? 'bhara ' + hm(T.fillT) : 'abhi bhara nahi'}${T.endT ? ' · band ' + DT(T.endT) : ''}${T.mae ? ' · sabse ulta ' + usd(T.mae) : ''}</span>
        <b style="color:${lp >= 0 ? 'var(--up)' : 'var(--dn)'}">${T.status === 'PENDING' || T.res === 'EXPIRED' || T.res === 'CANCEL' ? '' : usd(lp)}</b></div>
      ${T.done ? '' : `<button class="btn red" data-close="${esc(T.id)}" style="width:100%;margin-top:8px;height:38px">${T.status === 'PENDING' ? '✖ Cancel' : '✖ Abhi band karo'}</button>`}</div>`;
  };
  return `<div class="wrap"><div class="card"><h3>${real ? '✋ मैंने लिए trade' : '📝 Paper trades'} <button id="lClr" style="float:right;background:none;border:0;color:#ff8a95;font-size:10px;font-weight:800">RESET</button></h3>
    <div class="tiles"><div class="tile">Band<b>${st.n}</b></div><div class="tile">Jeet %<b style="color:${!st.n ? 'var(--mu)' : st.pct >= 50 ? 'var(--up)' : 'var(--dn)'}">${st.n ? st.pct + '%' : '—'}</b></div><div class="tile">Net (0.01)<b style="font-size:15px">${usd(st.sum)}</b></div><div class="tile">Chalu<b>${st.open}+${st.pend}</b></div></div>
    <div class="note" style="margin-top:8px">✅ ${st.w} · ❌ ${st.l} · ⌛ nahi bhare / cancel ${st.exp + ((LS.get('pt_expN', {}))[kind] || 0)} (nahi bhare list se apne aap hat jaate). Hisaab 0.01 lot par, spread nahi gina. Ek candle me TP aur SL dono = SL maana.</div>
    ${S.note ? `<div class="alert g" style="margin-top:8px">${esc(S.note)}</div>` : ''}</div>
    ${st.byPat.length ? `<div class="card"><h3>🧩 Kaunsa pattern kitna sahi</h3><table class="mono"><tr><th>Pattern</th><th>Trade</th><th>Jeet</th><th>Net $</th></tr>
      ${st.byPat.map(x => `<tr><td>${esc(patName(x.k))}</td><td>${x.n}</td><td style="color:${x.pct >= 50 ? 'var(--up)' : 'var(--dn)'}">${x.pct}%</td><td>${usd(x.sum)}</td></tr>`).join('')}</table>
      <div class="note" style="margin:10px 0 4px">Quality (FINAL ke samay)</div><table class="mono"><tr><th>Quality</th><th>Trade</th><th>Jeet</th><th>Net $</th></tr>
      ${st.byQ.map(x => `<tr><td>${x.k === 'ok' ? '✅ pakka' : x.k === 'weak' ? '⚠ kamzor' : x.k === 'norec' ? 'ℹ record nahi' : '—'}</td><td>${x.n}</td><td>${x.pct}%</td><td>${usd(x.sum)}</td></tr>`).join('')}</table>
      <div class="note" style="margin:10px 0 4px">Order type</div><table class="mono"><tr><th>Type</th><th>Trade</th><th>Jeet</th><th>Net $</th></tr>
      ${st.byType.map(x => `<tr><td>${esc(x.k)}</td><td>${x.n}</td><td>${x.pct}%</td><td>${usd(x.sum)}</td></tr>`).join('')}</table></div>` : ''}
    <div class="card">${L.length ? L.slice(0, 60).map(row).join('') : `<div class="empty">${real ? 'Abhi koi record nahi. Analysis ke baad "✋ मैंने ट्रेड लिया" dabao.' : 'Abhi koi paper trade nahi. Analysis ke baad "📝 Paper trade" dabao (ya Setting me Auto Paper ON).'}</div>`}</div></div>`;
}
function setHtml(){
  const c = S.cfg, seg = (k, vals, lab) => `<div class="seg">${vals.map(v => `<button data-set="${k}" data-v="${v}" class="${c[k] === v ? 'on' : ''}">${lab ? lab(v) : v}</button>`).join('')}</div>`;
  return `<div class="wrap"><div class="card set">
      <div><div class="sg">Fit kab maanein (score)<small>Is se kam score wala chart "fit nahi" — default 70</small></div>${seg('min', [60, 65, 70, 75, 80])}</div>
      <div class="tg"><span class="sg">🤖 Auto Paper<small>Har ANALYSIS ka FINAL trade apne aap paper me</small></span><input type="checkbox" id="sAuto" ${c.auto ? 'checked' : ''}></div>
      <div><div class="sg">LIMIT / STOP kitni der tak rahe<small>Itne time me nahi bhara to "nahi bhara" (paper + record)</small></div>${seg('expMin', [60, 120, 240, 480], v => v / 60 + ' घं')}</div>
      <div><div class="sg">TradingView chart ka data<small>Sirf upar wala chart; analysis MT5 feed (Exness) se</small></div>${seg('tvSrc', ['OANDA', 'FOREXCOM', 'PEPPERSTONE'])}</div></div>
    <div class="card"><h3>🧩 Patterns ON / OFF</h3>
      ${PATTERNS.map(p => `<label class="tg"><span>${esc(p.ic)} ${esc(p.n)} <span class="note">· ${esc(p.s)}</span></span><input type="checkbox" data-pat="${p.k}" ${c.on[p.k] === false ? '' : 'checked'}></label>`).join('')}</div>
    <div class="card"><h3>🚀 MT5 · PERSONAL FX</h3>
      <label class="tg"><span class="sg">🚀 TRADE TO MT5 button<small>ON = FINAL trade ki sirf entry PERSONAL FX ko; lot, SL / TP, hedge, cycle EA ke niyam</small></span><input type="checkbox" id="sMt5" ${c.mt5 ? 'checked' : ''}></label>
      ${S.accts.length ? S.accts.map(a => `<label class="tg"><span><b style="color:${a.real ? 'var(--dn)' : '#7cc4f0'}">${esc(acctName(a))}</b> <span class="note">${esc(a.server || '')} · lot ${(+a.lot || 0).toFixed(2)}</span></span><input type="checkbox" data-acct="${esc(a.login)}" ${chosenAccts().some(x => x.login === a.login) ? 'checked' : ''}></label>`).join('')
        : '<div class="note" style="margin-top:6px">Koi PERSONAL FX account online nahi dikha (EA chalu + App Bridge ON chahiye).</div>'}
      <div class="note" style="margin-top:6px">Koi na chuno to pehla DEMO account (REAL sirf aap khud chuno to). Har bhejne se pehle confirm aata hai.</div></div>
    <div class="note" style="text-align:center">PATTERN v${PT_VERSION}</div></div>`;
}
function render(){
  S.charts.forEach(c => { try{ c.remove() }catch(e){} }); S.charts = [];
  const an = S.tab === 'an';
  $('tvBox').style.display = an ? '' : 'none';
  $('ctrl').innerHTML = an ? `<div class="wrap"><div class="card" style="padding:12px">
      <div style="display:flex;gap:8px;align-items:center"><select id="pPair" style="flex:1;height:42px;border-radius:12px;background:#0d0d0d;color:var(--tx);border:1px solid var(--line);padding:0 10px;font-weight:800;font-size:15px">
        ${['XAU/USD'].concat(PAIRS.filter(p => p !== 'XAU/USD')).map(p => `<option value="${esc(p)}" ${p === S.sym ? 'selected' : ''}>${esc(SPECS[p].n)}</option>`).join('')}</select>
        <div class="seg" style="margin:0;flex:none">${TFS.map(([v, l]) => `<button data-tf="${v}" class="${S.tf === v ? 'on' : ''}" style="min-width:44px">${l}</button>`).join('')}</div></div></div></div>` : '';
  let main = '';
  if(an) main = `<div class="wrap"><button class="btn gold" id="pRun" style="width:100%;height:54px;font-size:17px;letter-spacing:2px" ${S.busy ? 'disabled' : ''}>🔍 ANALYSIS</button>
      <div class="note mono" id="pStep" style="text-align:center">${S.step || '14 chart · MT5 feed (Exness) ki candles · ' + esc(SPECS[S.sym].n) + ' ' + esc(TFS.find(x => x[0] === S.tf)[1])}</div>${anHtml()}</div>`;
  else if(S.tab === 'paper') main = listHtml('paper');
  else if(S.tab === 'real') main = listHtml('real');
  else main = setHtml();
  $('main').innerHTML = main;
  const nOpen = k => S.trades.filter(x => x.kind === k && !x.done).length;
  $('nav').innerHTML = [['an', '🔍', 'Analysis'], ['paper', '📝', 'Paper' + (nOpen('paper') ? ' ' + nOpen('paper') : '')], ['real', '✋', 'लिया' + (nOpen('real') ? ' ' + nOpen('real') : '')], ['set', '⚙', 'Setting']]
    .map(([k, i, l]) => `<button data-tab="${k}" class="${S.tab === k ? 'on' : ''}"><b>${i}</b>${l}</button>`).join('');
  bind();
  if(an){ mountTV(); if(S.res) document.querySelectorAll('[data-mini]').forEach(el => { const it = S.res.list.find(x => x.k === el.dataset.mini) || null; try{ drawMini(el, it) }catch(e){ el.innerHTML = '<div class="empty">chart nahi bana</div>' } }) }
}
function bind(){
  document.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { S.tab = b.dataset.tab; render(); window.scrollTo(0, 0); if(S.tab !== 'an') updateTrades(); if(S.tab === 'set') loadAccts() });
  if($('pPair')) $('pPair').onchange = e => { S.sym = e.target.value; LS.set('pt_sym', S.sym); S.res = null; S.step = ''; render() };
  document.querySelectorAll('[data-tf]').forEach(b => b.onclick = () => { S.tf = b.dataset.tf; LS.set('pt_tf', S.tf); S.res = null; S.step = ''; render() });
  if($('pRun')) $('pRun').onclick = run;
  document.querySelectorAll('[data-paper]').forEach(b => b.onclick = () => { const it = S.res && S.res.list.find(x => x.k === b.dataset.paper); if(it && addTrade('paper', it)) render() });
  document.querySelectorAll('[data-real]').forEach(b => b.onclick = () => { const it = S.res && S.res.list.find(x => x.k === b.dataset.real); if(it && addTrade('real', it)) render() });
  document.querySelectorAll('[data-mt5]').forEach(b => b.onclick = () => sendMt5(b.dataset.mt5));   /* v1.4.0 */
  document.querySelectorAll('[data-mt5off]').forEach(b => b.onclick = () => { S.tab = 'set'; render(); window.scrollTo(0, 0) });
  if($('sMt5')) $('sMt5').onchange = e => { S.cfg.mt5 = e.target.checked; saveCfg() };
  document.querySelectorAll('[data-acct]').forEach(b => b.onchange = () => { const l = b.dataset.acct; S.pick = chosenAccts().map(a => a.login).filter(x => x !== l); if(b.checked) S.pick.push(l); LS.set('pt_acct', S.pick); render() });
  document.querySelectorAll('[data-close]').forEach(b => b.onclick = () => closeTrade(b.dataset.close));
  if($('lClr')) $('lClr').onclick = () => { const k = S.tab; if(!confirm((k === 'real' ? 'Saare "लिया" record' : 'Saare paper trade') + ' saaf karein?')) return; S.trades = S.trades.filter(x => x.kind !== k); const c = LS.get('pt_expN', {}); delete c[k]; LS.set('pt_expN', c); saveTrades(); render() };
  document.querySelectorAll('[data-set]').forEach(b => b.onclick = () => { const k = b.dataset.set, v = b.dataset.v; S.cfg[k] = isNaN(+v) ? v : +v; saveCfg(); if(k === 'min' && S.res) S.res = null; render() });
  if($('sAuto')) $('sAuto').onchange = e => { S.cfg.auto = e.target.checked; saveCfg() };
  document.querySelectorAll('[data-pat]').forEach(c => c.onchange = () => { S.cfg.on[c.dataset.pat] = c.checked ? true : false; saveCfg() });
}
function clock(){ const c = $('clock'); if(c) c.innerHTML = `<b>${hm(Date.now())}</b><br>IST` }
async function hardRefresh(){
  toast('⟳ naya version la rahe hain…');
  try{ const r = navigator.serviceWorker && await navigator.serviceWorker.getRegistration(); if(r) await r.update() }catch(e){}
  location.reload();
}

$('pVer').textContent = 'v' + PT_VERSION;
loadStats();
$('pRef').onclick = hardRefresh;
render(); clock(); updateTrades(); loadAccts();   /* v1.4.0 */
let wasOld = false;
setInterval(() => { clock(); const o = isOld(S.res); if(S.tab === 'an' && S.res && o && !wasOld) render(); wasOld = o }, 30e3);
setInterval(() => { if(!document.hidden) updateTrades() }, 30e3);
document.addEventListener('visibilitychange', () => { if(!document.hidden) updateTrades() });
