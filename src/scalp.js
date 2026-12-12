/* ⚡ SCALP 5M page (app v1.49.0, SCALP v1.0.0) — user 12 Dec 2026 "Final":
   upar se: (1) MARKET CONDITION — BUY / SELL  (2) chal rahi 5m candle HARI % / LAAL %  (3) 🚀 MT5 button  (4) ✋ मैंने ट्रेड लिया
   (5) TradingView live chart. Sirf GOLD — table sirf gold ke asli M1 data se bani hai (doosre pair ka record nahi).
   Har number asli: % = data/scalp-prob.json (Exness gold M1, 19,944 poori candle) · condition ka record = wahi data + abhi ka feed ·
   apna record = isi phone par page khula ho tab. App khud kabhi order nahi bhejta — sirf 🚀 + confirm. */
import {LS, keys, series, quotes, feedStatus, fbUrl} from './data.js';
import {accounts, orderKey, ORDER_ST} from './bridge.js';
import {SC_VERSION, BLBL, TF5, candleProb, minuteOf, condNow, condRecord, noteSuggestion, resolveLog, logStats, newTake, resolveTakes, closeTake, takeStats, SPREAD} from './scalprules.js';

const SYM = 'XAU/USD', NAME = 'XAUUSD';
const $ = id => document.getElementById(id);
const esc = s => String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const IST = {timeZone: 'Asia/Kolkata'};
const hm = t => new Date(t).toLocaleTimeString('en-GB', {...IST, hour: '2-digit', minute: '2-digit', hour12: false});
const DT = t => new Date(t).toLocaleString('en-GB', {...IST, day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', hour12: false});
const DAY = t => new Date(t).toLocaleDateString('en-GB', {...IST, day: 'numeric', month: 'short'});
const usd = v => (v >= 0 ? '+$' : '−$') + Math.abs(+v || 0).toFixed(2);
const f2 = v => isFinite(v) ? (+v).toFixed(2) : '—';
const pc = (a, b) => b ? Math.round(1000 * a / b) / 10 : 0;
const N = v => (+v).toLocaleString('en-IN');
function toast(m, ms = 2600){ const t = $('toast'); t.textContent = m; t.style.display = 'block'; clearTimeout(toast.t); toast.t = setTimeout(() => t.style.display = 'none', ms) }

const S = {T: null, b5: [], h1: [], px: 0, sp: 0, src: '', err: '', at: 0, h1At: 0, busy: false, accts: [], pick: LS.get('sc_pick', []),
  log: LS.get('sc_log', []), takes: LS.get('sc_takes', []), send: null, an: null, anBusy: false};
const saveLog = () => LS.set('sc_log', S.log.slice(0, 400));
const saveTakes = () => LS.set('sc_takes', S.takes.slice(0, 300));

/* ---------- data ---------- */
async function loadTable(){
  try{ const r = await fetch('data/scalp-prob.json', {cache: 'no-cache'}); S.T = await r.json() }catch(e){ S.err = 'Table (data/scalp-prob.json) nahi khuli' }
}
async function pull(force){
  if(S.busy || (!force && document.hidden)) return;
  const now = Date.now(), gap = S.src === 'td' ? 120e3 : 15e3;   /* peeche: sirf nateeja ginne ke liye; ANALYSIS par turant taaza */
  if(!force && now - S.at < gap - 200) return;
  S.busy = true;
  try{
    const s = keys();
    const r5 = await series(s, SYM, '5min', 300);
    S.b5 = r5.bars; S.src = r5.src;
    if(force || !S.h1.length || now - S.h1At > (S.src === 'td' ? 600e3 : 60e3)){ const r1 = await series(s, SYM, '1h', 300); S.h1 = r1.bars; S.h1At = now }
    let px = 0, sp = 0;
    if(S.src === 'mt5'){ try{ const q = (await quotes(s, [SYM]))[SYM]; if(q && q.p > 0){ px = q.p; sp = q.sp || 0 } }catch(e){} }
    S.px = px > 0 ? px : (S.b5.length ? S.b5[S.b5.length - 1].c : 0); S.sp = sp;
    const bar = curBar(now);
    if(bar && bar.t + TF5 > now && S.px){ const last = S.b5[S.b5.length - 1]; last.c = S.px; last.h = Math.max(last.h, S.px); last.l = Math.min(last.l, S.px) }
    S.err = ''; S.at = now;
    if(resolveLog(S.log, S.b5, now)) saveLog();
    if(resolveTakes(S.takes, S.b5, now)) saveTakes();
  }catch(e){ S.err = e.message || String(e); S.at = now }
  S.busy = false;
  render();
}
/* 🔍 ANALYSIS: taaza data -> us pal ki tasveer (snapshot). Har candle ka pehla ANALYSIS apne record me. */
async function analyze(){
  if(S.anBusy) return;
  S.anBusy = true; $('anBtn').innerHTML = '<span class="spin">◐</span> ANALYSIS हो रहा है…';
  while(S.busy) await new Promise(z => setTimeout(z, 100));
  await pull(true);
  const now = Date.now(), bar = curBar(now);
  if(!bar || !S.px) S.an = {at: now, err: S.err || 'अभी की candle नहीं मिली — market बंद है या data रुका है'};
  else{
    const p = prob(now, bar), cond = condNow(S.h1, now);
    S.an = {at: now, bar: Object.assign({}, bar), px: S.px, sp: S.sp, p, cond, crec: condRecord(S.b5, S.h1, now)};
    if(noteSuggestion(S.log, bar, p, S.px, cond, now)) saveLog();
  }
  S.anBusy = false; $('anBtn').innerHTML = '🔍 ANALYSIS';
  render();
  const m = $('main'); if(m && m.scrollIntoView) m.scrollIntoView({behavior: 'smooth', block: 'start'});
}
/* chal rahi candle (0–5 min purani) */
function curBar(now){
  const b = S.b5[S.b5.length - 1];
  return b && now - b.t >= 0 && now - b.t < TF5 ? b : null;
}
function prob(now, bar){ return S.T ? candleProb(S.T, minuteOf(bar.t, now), S.px - bar.o) : null }

/* ---------- render ---------- */
function chips(now){
  const out = [];
  if(S.src === 'mt5') out.push('<span class="pill ok">● MT5 feed (Exness)</span>');
  else if(S.src === 'td') out.push('<span class="pill warn">● TwelveData (ANALYSIS par taaza)</span>');
  else out.push('<span class="pill bad">● Data nahi</span>');
  if(S.px) out.push(`<span class="pill mono">${NAME} ${f2(S.px)}${S.sp ? ' · spread ' + f2(S.sp) : ''}</span>`);
  if(S.at) out.push(`<span class="pill">update ${Math.max(0, Math.round((now - S.at) / 1000))}s pehle</span>`);
  $('chips').innerHTML = out.join('');
}
function condCard(){
  const T = S.T, c = S.an.cond;
  if(!c) return `<div class="card"><div class="k">1 · Market condition</div><div class="cond NONE">—</div><div class="sub">1H ki band candles kam / nahi mili${S.err ? ' — ' + esc(S.err) : ''}.</div></div>`;
  const nm = {BUY: 'BUY CONDITION', SELL: 'SELL CONDITION', NONE: 'साफ़ नहीं'}[c.dir];
  const why = c.dir === 'NONE' ? `भाव ${f2(c.c)} और EMA20 ${f2(c.ema)} — दोनों एक तरफ़ नहीं (मिला-जुला)` :
    `भाव ${f2(c.c)} EMA20 (${f2(c.ema)}) के ${c.dir === 'BUY' ? 'ऊपर' : 'नीचे'} और EMA ${c.dir === 'BUY' ? 'चढ़' : 'गिर'} रहा (${f2(c.ema0)} → ${f2(c.ema)})`;
  let rec = '';
  if(c.dir !== 'NONE' && T){
    const r = T.cond[c.dir], L = S.an.crec[c.dir];
    rec = `<div class="sub">📊 पुराना असली record (gold, ${DAY(T.from)}–${DAY(T.to)}): ${N(r.n)} बार ये हालत थी → उसके बाद की 5m candle उसी रंग में बंद हुई <b>${pc(r.ok, r.n)}%</b>.`
      + (L.n ? `<br>📡 अभी के feed data पर: ${L.n} candle में <b>${pc(L.ok, L.n)}%</b>${L.n < 50 ? ' (कम data)' : ''}.` : '') + '</div>'
      + `<div class="alert">ये ~50% है — condition सिर्फ़ 1 घंटे का बड़ा रुख बताती है, अगले 5 मिनट की दिशा नहीं। फ़ैसला नीचे वाली candle % देखकर।</div>`;
  }
  return `<div class="card"><div class="k">1 · Market condition (1H)</div><div class="cond ${c.dir}">${nm}</div>
    <div class="sub">${why} · 1H candle ${hm(c.t)} की (बंद)</div>${rec}</div>`;
}
function candleCard(now){
  const bar = S.an.bar;
  if(!bar) return `<div class="card"><div class="k">2 · चल रही 5m candle</div><div class="sub">${S.err ? '⚠ ' + esc(S.err) : S.at ? 'अभी की candle नहीं मिली — market बंद है या data रुका है.' : '<span class="spin">◐</span> data ला रहे हैं…'}</div></div>`;
  const ms = t => { const x = Math.max(0, Math.floor((t - bar.t) / 1000)); return Math.floor(x / 60) + ':' + String(x % 60).padStart(2, '0') };
  const sec = Math.floor((S.an.at - bar.t) / 1000), live = now < bar.t + TF5;
  const p = S.an.p, mv = S.an.px - bar.o;
  const head = `<div class="k">2 · 5m candle ${hm(bar.t)}–${hm(bar.t + TF5)} · ANALYSIS <span class="mono">${ms(S.an.at)}</span> पर${live ? ` · अभी <span class="mono">${ms(now)}</span> / 5:00` : ' · बंद'}</div>`;
  const line = `<div class="sub mono">open ${f2(bar.o)} → ANALYSIS के वक़्त ${f2(S.an.px)} (<b style="color:${mv >= 0 ? 'var(--up)' : '#ff8a95'}">${mv >= 0 ? '+' : '−'}$${Math.abs(mv).toFixed(2)}</b>)</div>`;
  if(!p) return `<div class="card">${head}${line}<div class="sub">Table nahi khuli.</div></div>`;
  if(p.wait) return `<div class="card">${head}<div class="gr2"><div class="pc g"><div class="t">🟢 हरी</div><div class="n">—</div></div><div class="pc r"><div class="t">🔴 लाल</div><div class="n">—</div></div></div>
    ${line}<div class="sub">पहला मिनट चल रहा था — % 1 मिनट पूरा होने के बाद मिलता है (table पूरे मिनट के data से बनी है). <b>${Math.max(0, 60 - sec)} sec</b> बाद फिर ANALYSIS दबाओ.</div></div>`;
  if(p.flat) return `<div class="card">${head}<div class="gr2"><div class="pc g"><div class="t">🟢 हरी</div><div class="n">50%</div></div><div class="pc r"><div class="t">🔴 लाल</div><div class="n">50%</div></div></div>
    ${line}<div class="sub">भाव ठीक open पर — कोई झुकाव नहीं.</div></div>`;
  const T = S.T, gBig = p.green >= p.red, weak = Math.max(p.green, p.red) < 60;
  return `<div class="card">${head}
    <div class="gr2"><div class="pc g${gBig ? ' big' : ''}"><div class="t">🟢 हरी (BUY)</div><div class="n mono">${p.green}%</div></div>
      <div class="pc r${gBig ? '' : ' big'}"><div class="t">🔴 लाल (SELL)</div><div class="n mono">${p.red}%</div></div></div>
    <div class="split"><i style="width:${p.green}%;background:var(--up)"></i><i style="width:${p.red}%;background:var(--dn)"></i></div>
    ${line}
    <div class="sub">मिनट ${p.m} पूरा, चाल ${BLBL[p.b]} — पुरानी <b>${N(p.n)}</b> ऐसी gold candle (${DAY(T.from)}–${DAY(T.to)}) में से. पहले आधे ${p.h1}% · दूसरे आधे ${p.h2}% (स्थिर).</div>
    <div class="sug">सुझाव (सिर्फ़ सुझाव): ${weak ? '<span class="dir" style="color:var(--gold);border:1px solid var(--line)">रुको — झुकाव कमज़ोर (60% से कम)</span>' : `<span class="dir ${p.lean}">${p.lean} MARKET</span>`}</div>
    <div class="alert r">⚠ ये <b>candle के रंग</b> की संभावना है, कमाई की नहीं। यहाँ से close तक भाव ${p.lean === 'BUY' ? 'और ऊपर' : 'और नीचे'} गया सिर्फ़ <b>${p.onward}%</b> बार — यानी अभी ${p.lean} लेने पर आगे की जीत ~50% और spread (~$${SPREAD}) का खर्च अलग। पुराना record = भविष्य की गारंटी नहीं।</div>
  </div>`;
}
const acctName = a => (a.real ? 'REAL ' : 'DEMO ') + a.login;
function chosen(){ const c = S.accts.filter(a => S.pick.includes(a.login)); if(c.length) return c; const d = S.accts.find(a => !a.real); return d ? [d] : [] }   /* na chuna = pehla DEMO; REAL sirf khud chunne par */
function mt5Card(){
  const p = S.an.p, lean = p && !p.wait && !p.flat && Math.max(p.green, p.red) >= 60 ? p.lean : null;
  const ch = chosen().map(a => a.login);
  const acc = S.accts.length ? `<div class="acc">${S.accts.map(a => `<button data-act="acc" data-l="${esc(a.login)}" class="${ch.includes(a.login) ? 'on' : ''}${a.real ? ' real' : ''}">${a.real ? '🔴 ' : ''}${esc(acctName(a))}</button>`).join('')}</div>`
    : '<div class="note" style="color:var(--gold);margin-top:6px">⚠ Koi PERSONAL FX account online nahi dikha — order Firebase me rahega, EA chalu hote hi lagega.</div>';
  return `<div class="card"><div class="k">3 · MT5 (PERSONAL FX)</div>
    <div class="btns" style="margin-top:8px"><button class="btn b${lean === 'SELL' ? ' dim' : ''}" data-act="mt5" data-d="BUY">🚀 MT5 BUY MARKET</button>
      <button class="btn s${lean === 'BUY' ? ' dim' : ''}" data-act="mt5" data-d="SELL">🚀 MT5 SELL MARKET</button></div>
    ${acc}<div class="note" style="margin-top:6px">Lot, SL / TP — PERSONAL FX EA ke apne niyam. Har baar confirm poochega. 🔴 REAL = asli paisa.</div>${sendHtml()}</div>`;
}
function sendHtml(){
  if(!S.send) return '';
  const rows = S.send.keys.map(x => { const o = S.send.st[x.key], st = o && ORDER_ST[o.status] || ORDER_ST.NEW;
    return `<div class="note">${esc(x.acct || 'koi bhi account')}: <b style="color:var(--${st[1] === 'up' ? 'up' : st[1] === 'dn' ? 'dn' : st[1] === 'mu' ? 'mu' : 'gold'})">${st[0]}</b>${o && o.msg ? ' · ' + esc(o.msg) : ''}</div>` }).join('');
  return `<div style="margin-top:8px;border-top:1px dashed var(--line);padding-top:8px"><div class="note">🚀 ${esc(S.send.txt)} · ${hm(S.send.at)}</div>${rows}${S.send.slow ? '<div class="note">EA ne 2 min me jawab nahi diya — MT5 / VPS dekho.</div>' : ''}</div>`;
}
const tookBtn = () => `<div class="card"><div class="k">4 · ट्रेड लिया?</div><button class="btn gold" data-act="took" style="margin-top:8px">✋ मैंने ट्रेड लिया</button>
    <div class="note" style="margin-top:6px">दबाओ → BUY / SELL चुनो. Entry = उस वक़्त का भाव (BUY ask पर). नतीजा candle close पर गिनेगा, या "बंद किया" दबाओ. 0.01 lot = $1 प्रति $1 चाल.</div></div>`;
function tookCard(){
  const st = takeStats(S.takes), L = logStats(S.log);
  const rows = S.takes.slice(0, 8).map(x => `<div class="row"><span class="dir ${x.dir}">${x.dir}</span>
    <div>${DT(x.at)} · ${f2(x.px)}${x.src === 'mt5' ? ' · 🚀' : ''}<div class="l2">${x.pct !== null ? 'उस वक़्त ' + x.pct + '% · ' : ''}${x.res ? (x.how === 'candle close' ? 'candle close ' : 'बंद ') + f2(x.exit) + (x.how === 'candle close' ? ' (हिसाब, असली exit नहीं)' : '') : 'candle खुली'}</div></div>
    ${x.res ? `<span class="res ${x.res}">${usd(x.pl)}</span>` : `<button class="mini" data-act="close" data-id="${x.id}">बंद किया</button>`}</div>`).join('');
  return `<div class="card"><div class="k">✋ मेरे ट्रेड (इस फ़ोन पर)</div>
    <div class="tiles"><div class="tile">ट्रेड<b>${st.n}</b></div><div class="tile">जीत<b>${st.n ? st.wPct + '%' : '—'}</b></div><div class="tile">Net (0.01)<b style="color:${st.pl >= 0 ? 'var(--up)' : '#ff8a95'}">${st.n ? usd(st.pl) : '—'}</b></div><div class="tile">खुले<b>${st.open}</b></div></div>
    ${rows ? '<div style="margin-top:6px">' + rows + '</div>' : '<div class="note" style="margin-top:8px">अभी कोई ट्रेड नहीं.</div>'}
    <div class="k" style="margin-top:14px">🤖 page के सुझाव का अपना record (इस फ़ोन पर)</div>
    <div class="tiles"><div class="tile">candle<b>${L.n}</b></div><div class="tile">रंग सही<b>${L.n ? L.okPct + '%' : '—'}</b></div><div class="tile">आगे चाल सही<b>${L.n ? L.onPct + '%' : '—'}</b></div><div class="tile">Net spread बाद<b style="color:${L.pl >= 0 ? 'var(--up)' : '#ff8a95'}">${L.n ? usd(L.pl) : '—'}</b></div></div>
    <div class="note" style="margin-top:6px">${L.n ? `उम्मीद (table) ${L.expPct}% रंग सही. ` : ''}हर candle का पहला ANALYSIS (मिनट 1 के बाद) गिना जाता है — उसी पल का भाव. "Net" = उसी वक़्त सुझाव की तरफ़ लेकर candle close तक, spread $${SPREAD} घटाकर.${L.n < 50 ? ` <b style="color:var(--gold)">${L.n} — 50 से कम, अभी भरोसा मत करो.</b>` : ''}</div>
    ${S.takes.length || S.log.length ? '<div style="text-align:right;margin-top:6px"><button class="mini" data-act="clear">record साफ़ करो</button></div>' : ''}</div>`;
}
function tableHtml(now){
  const T = S.T; if(!T) return '';
  const p = S.an && S.an.p;
  const cols = T.buckets.map((b, i) => `<th>${BLBL[i]}</th>`).join('');
  const rows = [1, 2, 3, 4].map(m => `<tr><td class="hd">मिनट ${m}</td>${T.tab[m].map((r, i) => `<td class="${p && p.m === m && p.b === i ? 'cur' : ''}">${pc(r.same, r.n)}%<small>${N(r.n)}</small></td>`).join('')}</tr>`).join('');
  const on = []; [1, 2, 3, 4].forEach(m => T.tab[m].forEach(r => on.push(pc(r.on, r.n))));
  return `<div class="card"><details><summary>📋 पूरी table — असली data (टैप करो)</summary>
    <div class="note" style="margin:8px 0">हर खाना: candle खुलने के बाद इतने मिनट पर भाव open से इतना ऊपर / नीचे था → candle <b>उसी तरफ़</b> बंद हुई कितने % (नीचे छोटा = कितनी candle). सुनहरा खाना = आख़िरी ANALYSIS.</div>
    <table><tr><th></th>${cols}</tr>${rows}</table>
    <div class="note" style="margin-top:8px">आगे की चाल (उस मिनट से close तक उसी तरफ़): हर खाने में ${Math.min(...on)}–${Math.max(...on)}% — यानी कोई कमाई वाला किनारा नहीं, सिर्फ़ रंग का अंदाज़ा.</div>
    <div class="note">स्रोत: ${esc(T.src)}, ${DAY(T.from)}–${DAY(T.to)} ${new Date(T.to).getFullYear()}, ${N(T.candles)} पूरी 5m candle. Condition: ${esc(T.cond.rule)}. (tools/scalp-prob.mjs)</div>
  </details></div>`;
}
let tabKey = '';
function render(){
  const now = Date.now();
  chips(now);
  if(!S.an) $('main').innerHTML = `<div class="note" style="text-align:center">ऊपर chart देखो → <b>🔍 ANALYSIS</b> दबाओ → फिर condition, हरी / लाल %, MT5 और "मैंने ट्रेड लिया" यहाँ दिखेंगे.${S.T ? '' : ' (table load हो रही है…)'}</div>`;
  else if(S.an.err) $('main').innerHTML = `<div class="stale">⚠ ${esc(S.an.err)}</div>`;
  else $('main').innerHTML = (now >= S.an.bar.t + TF5 ? '<div class="stale">⏱ ये candle बंद हो गई — नई candle के लिए फिर 🔍 ANALYSIS दबाओ</div>' : '')
    + condCard() + candleCard(now) + mt5Card() + tookBtn();
  $('rec').innerHTML = tookCard();
  const p = S.an && S.an.p, k = p ? p.m + '|' + p.b : '-';
  if(k !== tabKey || !$('tabBox').innerHTML){ const open = $('tabBox').querySelector('details[open]'); tabKey = k; $('tabBox').innerHTML = tableHtml(now); if(open){ const d = $('tabBox').querySelector('details'); if(d) d.open = true } }
}

/* ---------- actions ---------- */
async function loadAccts(){ try{ S.accts = (await accounts(keys())).filter(a => a.online) }catch(e){ S.accts = [] } S.pick = S.pick.filter(l => S.accts.some(a => a.login === l)) }
async function sendMt5(dir){
  while(S.busy) await new Promise(z => setTimeout(z, 100));
  await pull(true);   /* order se pehle taaza bhaav */
  const now = Date.now(), bar = curBar(now), p = bar ? prob(now, bar) : null;
  if(!S.px){ toast('Live bhaav nahi — data aane do'); return }
  await loadAccts();
  const ch = S.accts.length ? chosen() : [], real = ch.some(a => a.real), s = keys();
  const msg = `🚀 PERSONAL FX ko entry\n\n${NAME} ${dir} MARKET · live ${f2(S.px)}` +
    (p && !p.wait && !p.flat ? `\nचल रही candle: हरी ${p.green}% / लाल ${p.red}%` + (p.lean !== dir ? `\n⚠ Aap candle ke jhukaav ke ULTE (${p.lean}) ja rahe ho` : '') : '') +
    '\n\n' + (ch.length ? 'Account: ' + ch.map(acctName).join(', ') : '⚠ Koi PERSONAL FX account online nahi — order Firebase me rahega') +
    (real ? '\n\n🔴🔴 REAL ACCOUNT — asli paisa! Pakka?' : '') +
    '\n\nLot, SL / TP, hedge — PERSONAL FX EA ke niyam. Us pair par trade pehle se ho to EA SKIP kar sakta hai.\nYaad: aage ki chaal ka purana record ~50% hai.\n\nBhejein?';
  if(!confirm(msg)) return;
  const batch = 'K' + now.toString(36), sent = [];
  try{
    for(const a of (ch.length ? ch : [null])){
      const key = orderKey(now + sent.length);
      const body = {id: now + sent.length, pair: NAME, type: dir + 'MARKET', entry: 0, live: +(+S.px).toFixed(2), at: now, exp: 60, status: 'NEW',
        src: 'SAMUSIGNAL AI SCALP', batch, leg: 1, legs: 1};
      if(a) body.acct = a.login;
      const r = await fetch(fbUrl(s, 'personalfx/orders/' + key), {method: 'PUT', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body)});
      if(!r.ok) throw new Error(r.status === 401 || r.status === 403 ? 'Firebase ne mana kiya (auth)' : 'HTTP ' + r.status);
      sent.push({key, acct: a ? acctName(a) : ''});
    }
  }catch(e){ if(!sent.length){ alert('Order nahi gaya — ' + e.message); return } toast('Kuch account par nahi gaya: ' + e.message) }
  toast(`🚀 Gaya — ${NAME} ${dir} MARKET`);
  S.takes.unshift(newTake(dir, bar, S.px, S.sp, p, condNow(S.h1, now), now, 'mt5')); saveTakes();
  S.send = {keys: sent, st: {}, at: now, txt: `${NAME} ${dir} MARKET`}; render();
  for(let i = 0; i < 40; i++){
    for(const x of sent){ try{ const q = await fetch(fbUrl(s, 'personalfx/orders/' + x.key), {cache: 'no-store'}); if(q.ok){ const o = await q.json(); if(o) S.send.st[x.key] = o } }catch(e){} }
    render();
    if(sent.every(x => S.send.st[x.key] && S.send.st[x.key].status && S.send.st[x.key].status !== 'NEW')) return;
    await new Promise(z => setTimeout(z, 3000));
  }
  S.send.slow = true; render();
}
async function openTook(){
  while(S.busy) await new Promise(z => setTimeout(z, 100));
  await pull(true);   /* entry = taaza bhaav */
  const now = Date.now(), bar = curBar(now), p = bar ? prob(now, bar) : null;
  if(!S.px){ toast('Live bhaav nahi — data aane do'); return }
  $('sheetIn').innerHTML = `<div class="k">✋ मैंने ट्रेड लिया · ${NAME} · अभी ${f2(S.px)}</div>
    ${p && !p.wait && !p.flat ? `<div class="note">चल रही candle: हरी ${p.green}% / लाल ${p.red}%</div>` : ''}
    <div class="btns"><button class="btn b" data-act="tk" data-d="BUY">BUY लिया</button><button class="btn s" data-act="tk" data-d="SELL">SELL लिया</button></div>
    <button class="btn ghost" data-act="shut">रद्द</button>`;
  $('sheet').style.display = 'flex';
}
function onClick(e){
  const b = e.target.closest('[data-act]'); if(!b) return;
  const a = b.dataset.act, now = Date.now();
  if(a === 'mt5') sendMt5(b.dataset.d);
  else if(a === 'acc'){ const l = b.dataset.l, cur = chosen().map(x => x.login); S.pick = cur.includes(l) ? cur.filter(x => x !== l) : cur.concat(l); LS.set('sc_pick', S.pick); render() }
  else if(a === 'took') openTook();
  else if(a === 'tk'){ const bar = curBar(now); S.takes.unshift(newTake(b.dataset.d, bar, S.px, S.sp, bar ? prob(now, bar) : null, condNow(S.h1, now), now)); saveTakes(); $('sheet').style.display = 'none'; toast('✋ लिख लिया — ' + b.dataset.d + ' @ ' + f2(S.takes[0].px)); render() }
  else if(a === 'shut') $('sheet').style.display = 'none';
  else if(a === 'close'){ const x = S.takes.find(t => String(t.id) === b.dataset.id); if(x && S.px && closeTake(x, S.px, S.sp, now)){ saveTakes(); toast('बंद: ' + usd(x.pl)); render() } }
  else if(a === 'clear'){ if(confirm('✋ मेरे ट्रेड और 🤖 page का record — दोनों साफ़ करें?')){ S.takes = []; S.log = []; saveTakes(); saveLog(); render() } }
}

/* ---------- TradingView ---------- */
function mountTV(){
  const box = $('tvBox');
  box.innerHTML = '<div class="msg">TradingView chart load ho raha hai…</div><div class="tradingview-widget-container" style="height:100%;width:100%;position:relative"><div class="tradingview-widget-container__widget" style="height:100%;width:100%"></div></div>';
  const sc = document.createElement('script');
  sc.src = 'https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js'; sc.async = true;
  sc.innerHTML = JSON.stringify({autosize: true, symbol: 'OANDA:XAUUSD', interval: '5', timezone: 'Asia/Kolkata', theme: 'dark', style: '1', locale: 'in',
    backgroundColor: '#0b0b0b', gridColor: 'rgba(255,255,255,0.04)', hide_side_toolbar: true, allow_symbol_change: false, save_image: false, calendar: false,
    support_host: 'https://www.tradingview.com'});
  sc.onerror = () => { const m = box.querySelector('.msg'); if(m) m.textContent = 'TradingView nahi khula — internet dekho' };
  box.lastChild.appendChild(sc);
}
async function hardRefresh(){
  toast('⟳ naya version la rahe hain…');
  try{ const r = navigator.serviceWorker && await navigator.serviceWorker.getRegistration(); if(r) await r.update() }catch(e){}
  location.reload();
}

$('pVer').textContent = 'v' + SC_VERSION;
$('pRef').onclick = hardRefresh;
$('main').addEventListener('click', onClick);
$('rec').addEventListener('click', onClick);
$('anBtn').onclick = analyze;
$('sheet').addEventListener('click', e => { if(e.target === $('sheet')) $('sheet').style.display = 'none'; else onClick(e) });
render(); mountTV();
loadTable().then(() => { render(); pull(true) });
loadAccts().then(render);
setInterval(() => { if(!document.hidden) render() }, 1000);
setInterval(pull, 1000);
document.addEventListener('visibilitychange', () => { if(!document.hidden) pull() });
