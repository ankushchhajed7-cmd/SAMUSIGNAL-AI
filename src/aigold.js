/* 🏛 AI GOLD page (app v1.50.0, AI GOLD v1.0.0) — AI GOLD INTELLIGENCE का Phase 1 dashboard.
   VPS का collector (repo AI-SAMU-INTELLIGENCE v0.2.0) हर 30 सेकंड Firebase /personalfx/aigold/<last4> पर लिखता है:
   balance / equity / P&L, daily loss + drawdown (EA की गिनती), EA guard, MT5 / VPS हाल।
   यह page सिर्फ़ पढ़ता है — कोई order, command या setting नहीं भेजता। हर 15 सेकंड नया data (छोटा, ~1-2 KB)। */
import {LS, keys, fbUrl} from './data.js';
import {AG_VERSION, AG_NODE, accountList, pickAccount, freshness, stateInfo, useFrac, useCls, money, usdOf, chips, sparkPath, checkPayload} from './aigoldrules.js';

const $ = id => document.getElementById(id);
const esc = s => String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const POLL_MS = 15000;
const S = {list: [], pick: LS.get('ag_acct', ''), err: '', busy: false, at: 0};

function toast(m, ms = 2600){ const t = $('toast'); t.textContent = m; t.style.display = 'block'; clearTimeout(toast.t); toast.t = setTimeout(() => t.style.display = 'none', ms) }

async function load(){
  if(S.busy) return;
  S.busy = true;
  try{
    const u = fbUrl(keys(), AG_NODE);
    if(!u) throw new Error('Firebase URL नहीं मिला (Settings देखें)');
    const r = await fetch(u, {cache: 'no-store'});
    if(!r.ok) throw new Error('Firebase HTTP ' + r.status);
    S.list = accountList(await r.json());
    S.err = '';
    S.at = Date.now();
  }catch(e){ S.err = String(e.message || e) }
  S.busy = false;
  render();
}

const cls = v => v > 0 ? 'up' : (v < 0 ? 'dn' : '');

function riskRow(label, pct, lim, extra){
  const f = useFrac(pct, lim), c = useCls(f);
  return `<div class="rl"><span>${label}</span><span class="mono">${(+pct || 0).toFixed(2)}% <small>/ ${(+lim || 0).toFixed(1)}%</small></span></div>
    <div class="bar"><i class="${c}" style="width:${Math.max(f * 100, f > 0 ? 2 : 0).toFixed(1)}%"></i></div>
    <div class="sub">${extra}</div>`;
}

function render(){
  const now = Date.now();
  const p = pickAccount(S.list, S.pick);
  const f = p ? freshness(p.at, now) : null;
  document.body.classList.toggle('stale', !!(f && f.level === 'stale'));
  $('staleBar').textContent = f && f.level === 'stale'
    ? `⚠ Data ${f.text} का है — VPS पर collector / MT5 चल रहा है? (STATUS बटन देखें)` : '';

  $('chips').innerHTML = (p ? chips(p, now) : []).map(c => `<span class="pill ${c.cls}">${esc(c.t)}</span>`).join('')
    + (S.err ? `<span class="pill bad">${esc(S.err)}</span>` : '');

  const bad = checkPayload(p);
  if(bad){
    $('main').innerHTML = `<div class="card empty mirror"><div class="big mt">AI GOLD INTELLIGENCE</div>
      <div class="sub" style="font-size:13px">${esc(bad)}</div>
      <div class="sub">VPS पर <b>AI-SAMU-INTELLIGENCE v0.2.0</b> का collector चालू होते ही (INSTALL.bat → START) हर 30 सेकंड यहाँ data आएगा।
      MT5 पर <b>AI GOLD INTELLIGENCE EA v1.00</b> chart पर लगाने से सुरक्षा (EA GUARD) चालू होगी।</div></div>`;
    $('foot').innerHTML = footText();
    return;
  }

  const a = p.acct || {}, r = p.risk || {}, pl = p.pl || {}, ea = p.ea || {}, mt = p.mt5 || {};
  const st = stateInfo(r.state, r.paused);
  const cur = esc(a.cur || '');
  const centNote = a.cent ? ` · cent: ${money(a.eq)} ${cur} = $${money(usdOf(a.eq, true))}` : '';
  const accBtns = S.list.length > 1 ? `<div class="acc">${S.list.map(x => `<button data-acc="${esc(x.key)}" class="${x.key === p.key ? 'on' : ''}">…${esc(x.key)}</button>`).join('')}</div>` : '';

  let html = accBtns;
  if(!mt.ok){
    html += `<div class="ban bad"><div class="t">MT5 से जुड़ाव नहीं</div><div class="s">VPS ज़िंदा है, पर collector MT5 terminal से नहीं जुड़ पा रहा। …8433 वाला MT5 खुला और login है?</div></div>`;
  }else{
    html += `<div class="ban ${st.cls}"><div class="t">${esc(st.title)}</div><div class="s">${esc(st.sub)}${r.src === 'python' ? ' <b>(EA बंद — Python सिर्फ़ गिन रहा है, कोई trade बंद नहीं कर सकता)</b>' : ''}</div></div>`;
    html += `<div class="card mirror"><div class="k">Equity · …${esc(mt.acct || p.key)} ${esc((mt.type || '').toUpperCase())} · <span class="nc">${esc(mt.symbol || '')}</span></div>
      <div class="eq mt mono">${money(a.eq)}</div>
      <div class="cur">${cur}${centNote}</div>
      <div class="gr3">
        <div class="st"><div class="k">Balance</div><b class="ms mono">${money(a.bal)}</b></div>
        <div class="st"><div class="k">Floating</div><b class="mono ${cls(a.fl)}">${money(a.fl, 2, true)}</b></div>
        <div class="st"><div class="k">Margin lvl</div><b class="mono">${a.ml ? money(a.ml, 0) + '%' : '—'}</b></div>
      </div>
      ${p.eq24 && p.eq24.length > 1 ? `<svg class="spark" viewBox="0 0 300 70" preserveAspectRatio="none"><path d="${sparkPath(p.eq24, 300, 70, 4)}" fill="none" stroke="url(#gs)" stroke-width="2.2"/>
        <defs><linearGradient id="gs" x1="0" x2="1"><stop offset="0" stop-color="#c4c8d0"/><stop offset="1" stop-color="#e8c35a"/></linearGradient></defs></svg>
        <div class="sub" style="margin-top:2px">Equity — पिछले 24 घंटे</div>` : ''}
    </div>`;
    html += `<div class="card"><div class="k">Profit / Loss <span class="hi">(बंद हुए trades, server दिन)</span></div>
      <div class="gr3">
        <div class="st"><div class="k hi">आज</div><b class="mono ${cls(pl.day)}">${money(pl.day, 2, true)}</b></div>
        <div class="st"><div class="k hi">हफ़्ता</div><b class="mono ${cls(pl.week)}">${money(pl.week, 2, true)}</b></div>
        <div class="st"><div class="k hi">महीना</div><b class="mono ${cls(pl.month)}">${money(pl.month, 2, true)}</b></div>
      </div>
      <div class="sub">आज बंद trades <b>${pl.closed_day || 0}</b> · महीने में <b>${pl.closed_month || 0}</b> (जीत ${pl.wins_month || 0} / हार ${pl.losses_month || 0}) · AI GOLD के अपने आज <b>${money(pl.own_day, 2, true)}</b></div>
    </div>`;
    html += `<div class="card"><div class="k hi">सुरक्षा (EA) — ${r.src === 'ea' ? 'EA की गिनती' : 'Python की गिनती (EA बंद)'}</div>
      ${riskRow('Daily loss', r.dl, r.dl_lim, `दिन शुरू equity <b>${money(r.day_eq)}</b>${r.day_partial ? ' (अंदाज़ा — collector दिन के बीच चालू हुआ)' : ''} · आज नए trade बंद at <b>${money((+r.day_eq || 0) * (1 - (+r.dl_lim || 0) / 100))}</b>`)}
      ${riskRow('Max drawdown', r.dd, r.dd_lim, `Start balance <b>${money(r.start)}</b> · floor <b>${money(r.floor)}</b> (यहाँ EA अपने trade बंद करके रुकेगा)`)}
      <div class="gr2">
        <div class="st"><div class="k hi">नए trade</div><b class="${r.allow_new ? 'up' : 'go'}">${r.allow_new ? 'ALLOWED' : 'बंद'}</b></div>
        <div class="st"><div class="k hi">खुले trade</div><b class="mono">${a.own || 0} <span style="font-size:11px;color:var(--mu)">AI · कुल ${a.pos || 0}</span></b></div>
      </div>
      <div class="sub">EA ${ea.ok ? `चालू (file ${ea.age ?? '—'} सेकंड पुरानी) · spread ${ea.spread ?? '—'} pts` : '<b class="dn">बंद / नहीं मिला</b> — MT5 पर EA लगाएँ'}</div>
    </div>`;
    html += `<div class="card"><div class="k">Engines</div>
      <div class="eng"><span>🤖 AI Signal (6 agents)</span><span class="tag">Phase 3 में बनेगा</span></div>
      <div class="eng"><span>📐 Fixed Strategy</span><span class="tag">Phase 2 में बनेगा</span></div>
      <div class="eng"><span>🪜 Hedge Ladder (PERSONAL FX v10.97)</span><span class="tag">शुरू में बंद</span></div>
    </div>`;
  }
  $('main').innerHTML = html;
  $('foot').innerHTML = footText(p);
}

function footText(p){
  const v = p ? `VPS collector v${esc(p.v || '—')} · आख़िरी data ${esc(p.at_ist || '—')} IST<br>` : '';
  return v + 'यह page सिर्फ़ देखने के लिए है — कोई order या command नहीं भेजता। हर 15 सेकंड अपने-आप नया।';
}

async function hardRefresh(){
  toast('⟳ नया version ला रहे हैं…');
  try{ const r = navigator.serviceWorker && await navigator.serviceWorker.getRegistration(); if(r) await r.update() }catch(e){}
  location.reload();
}

$('pVer').textContent = 'v' + AG_VERSION;
$('pRef').onclick = hardRefresh;
$('main').addEventListener('click', e => {
  const b = e.target.closest('[data-acc]');
  if(!b) return;
  S.pick = b.dataset.acc; LS.set('ag_acct', S.pick); render();
});
load();
setInterval(() => { if(!document.hidden) load() }, POLL_MS);
setInterval(render, 5000);   // "कितना पुराना" हर 5 सेकंड ताज़ा
document.addEventListener('visibilitychange', () => { if(!document.hidden) load() });
