/* 🔁 COPY TRADING v1.3.1 — page. Niyam copyrules.js me.
   VPS pe "Copy Manager" (Samusignal/copy-manager) har account ke liye ALAG MT5 khud banata hai —
   VPS ke aapke apne MT5 (10 / 11 wale) ko nahi chhoota. Yahan se koi bhi MASTER + uske neeche kai SLAVE.
   Password TAALE me (VPS ki RSA chaabi) — Firebase me padhne layak kabhi nahi. localStorage: sai_copy_* */
import {LS, keys, fbUrl} from './data.js';
import {COPY_VERSION, DEF_CFG, fingerprint, encryptPw, validate, buildAcc, replacePlan, groups, slavesOf, vpsHealth, accState, lotText} from './copyrules.js';

const $ = id => document.getElementById(id);
const esc = s => String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const usd = v => (v >= 0 ? '+' : '−') + Math.abs(+v || 0).toFixed(2);
const money = v => (+v || 0).toLocaleString('en-US', {maximumFractionDigits: 2});
const INSTALL = "[Net.ServicePointManager]::SecurityProtocol='Tls12';iex(iwr https://raw.githubusercontent.com/ankushchhajed7-cmd/samusignal/main/copy-manager/install.ps1 -UseBasicParsing).Content";

const S = {tab: LS.get('copy_tab', 'list'), acc: {}, st: {}, vps: null, vpsl: {}, rpin: '', at: 0, err: '', fp: '', pin: LS.get('copy_fp', ''),
  form: null, open: LS.get('copy_open', {}), busy: false};

/* ---------- Firebase ---------- */
async function fb(method, p, body){
  const u = fbUrl(keys(), p); if(!u) throw new Error('Firebase URL नहीं (SamuSignal Settings)');
  const r = await fetch(u, {method, cache: 'no-store', headers: {'Content-Type': 'application/json'}, body: body === undefined ? undefined : JSON.stringify(body)});
  if(!r.ok) throw new Error('Firebase HTTP ' + r.status);
  return method === 'GET' ? r.json() : true;
}
async function load(){
  try{
    const [acc, st, vpsl, rpin, opts] = await Promise.all([fb('GET', 'copy2/acc'), fb('GET', 'copy2/st'), fb('GET', 'copy2/vpsl'), fb('GET', 'copy2/pin'), fb('GET', 'copy2/opts')]);
    S.opts = opts || {};
    S.acc = acc || {}; S.st = st || {}; S.vpsl = vpsl || {}; S.rpin = rpin || ''; S.at = Date.now(); S.err = '';
    /* chuna hua VPS (Firebase /copy2/pin); chaabi ki pehchaan khud dobara nikaal ke milao */
    const v = S.rpin && S.vpsl[S.rpin];
    S.vps = v && v.pub && v.pub.n && await fingerprint(v.pub.n) === S.rpin ? v : null;
    S.fp = S.vps ? S.rpin : '';
  }catch(e){ S.err = e.message }
  render();
}

/* ---------- toast ---------- */
let tT = 0;
function toast(m){ const el = $('toast'); el.textContent = m; el.style.display = 'block'; clearTimeout(tT); tT = setTimeout(() => { el.style.display = 'none' }, 3500) }

/* ---------- render ---------- */
/* Firebase me jitne VPS ne report bheji (naya pehle) */
const cands = () => Object.entries(S.vpsl || {}).filter(([k, v]) => v && v.at).sort((a, b) => b[1].at - a[1].at);
/* VPS chuna nahi gaya to saaf batao: chalu VPS hai (chuno) / chup hai / mila hi nahi */
function noVps(){
  const c = cands(), now = Date.now();
  if(c.some(([k, v]) => now - v.at < 120e3)) return {txt: 'VPS मिला — ऊपर "यही मेरा VPS" दबाएँ', cls: 'warn'};
  if(c.length) return {txt: 'VPS Copy Manager ' + Math.round((now - c[0][1].at) / 60e3) + ' min से चुप', cls: 'bad'};
  return {txt: S.at ? 'VPS से अभी कोई रिपोर्ट नहीं — 🖥 VPS tab देखें' : 'जाँच रहे हैं…', cls: S.at ? 'bad' : 'warn'};
}
function render(){
  const h = S.vps ? vpsHealth(S.vps, Date.now()) : noVps();
  const pinOk = S.fp && S.pin === S.fp;
  $('chips').innerHTML = `<span class="pill ${h.cls}">🖥 ${esc(h.txt)}</span>` +
    (S.fp ? `<span class="pill ${pinOk ? 'ok' : 'warn'}">🔐 ${pinOk ? 'चाबी पक्की' : 'चाबी पक्की करें'}</span>` : '') +
    (S.err ? `<span class="pill bad">${esc(S.err)}</span>` : '') +
    `<span class="pill">v${COPY_VERSION}</span>`;
  $('nav').innerHTML = [['list', '🔁', 'COPY'], ['add', '➕', 'अकाउंट'], ['vps', '🖥', 'VPS']].map(([k, ic, t]) =>
    `<button data-tab="${k}" class="${S.tab === k ? 'on' : ''}"><b>${ic}</b>${t}</button>`).join('');
  $('main').innerHTML = `<div class="wrap">${keyBanner()}${S.tab === 'add' ? formView() : S.tab === 'vps' ? vpsView() : listView()}</div>`;
}

function keyBanner(){
  if(!S.fp) return vpsPick();
  if(S.pin === S.fp) return '';
  const changed = S.pin && S.pin !== S.fp;
  return `<div class="alert ${changed ? '' : 'g'}">${changed
    ? '⚠️ VPS की चाबी <b>बदल गई</b> (पहले ' + esc(S.pin) + ')। नया VPS लगाया है तो ठीक है — वरना कोई और VPS बनकर पासवर्ड माँग सकता है। नए VPS पर सारे पासवर्ड दोबारा डालने होंगे।'
    : '🔐 VPS की पासवर्ड-चाबी: install window में जो चाबी दिखी, वही यहाँ है?'}
    <div class="mono" style="font-size:16px;font-weight:800;color:var(--gold);margin:6px 0">${esc(S.fp)}</div>
    <button class="btn gold" data-act="pin" data-l="${esc(S.fp)}" style="height:38px">हाँ, यह मेरा VPS है</button></div>`;
}
/* कोई VPS नहीं चुना — जिन VPS पर Copy Manager चालू है उनकी list */
function vpsPick(){
  const now = Date.now();
  const live = Object.entries(S.vpsl).filter(([fp, v]) => v && v.at && now - v.at < 120e3);
  if(!live.length) return '';
  return `<div class="alert g">🖥 <b>कौन सा VPS कॉपी चलाएगा?</b> सिर्फ़ चुना हुआ VPS MT5 चलाएगा, बाकी चुप रहेंगे (ताकि ट्रेड दो बार कॉपी न हो)। install window में दिखी चाबी से मिलाकर चुनें।
    ${live.map(([fp, v]) => `<div class="row" style="align-items:center"><span><b class="mono" style="color:var(--gold)">${esc(fp)}</b><br><span class="l2">${esc(v.host || '')} · RAM ${v.ram ? (v.ram.total / 1024).toFixed(0) + ' GB' : '—'} · ${v.terms ? Object.keys(v.terms).length : 0} terminal</span></span>
      <button class="btn gold sm" data-act="pin" data-l="${esc(fp)}">यही मेरा VPS</button></div>`).join('')}</div>`;
}

function listView(){
  const g = groups(S.acc);
  if(!g.masters.length && !g.orphans.length)
    return `<div class="card empty">अभी कोई अकाउंट नहीं।<br>➕ <b>अकाउंट</b> से पहले एक <b>MASTER</b> डालें, फिर उसके नीचे <b>SLAVE</b>।<br><br>
      VPS पर Copy Manager नहीं लगा? 🖥 <b>VPS</b> tab देखें।</div>`;
  let h = '';
  for(const {m, slaves} of g.masters){
    h += `<div class="card">${accRow(m, true)}
      <div class="det">${slaves.length ? slaves.map(s => accRow(s, false)).join('') : '<div class="note">इस Master के नीचे अभी कोई Slave नहीं — ➕ से जोड़ें।</div>'}</div>
      <div class="btns" style="margin-top:10px"><button class="btn ghost" data-act="addslave" data-l="${esc(m.login)}">➕ इसके नीचे SLAVE</button></div></div>`;
  }
  if(g.orphans.length) h += `<div class="card"><h3>Master नहीं मिला</h3>${g.orphans.map(s => accRow(s, false)).join('')}</div>`;
  return h;
}

function accRow(a, isM){
  const st = S.st[a.login], term = S.vps && S.vps.terms ? S.vps.terms[a.login] : null;
  const k = accState(a, st, term, Date.now());
  const open = !!S.open[a.login];
  let body = '';
  if(st && st.login){
    body += `<div class="lv"><div>Balance<b>${money(st.bal)}</b></div><div>Equity<b>${money(st.eq)}</b></div>` +
      (isM ? `<div>खुले / pending<b>${st.n} / ${st.np}</b></div>` : `<div>Copied P/L<b style="color:${st.pl >= 0 ? 'var(--up)' : '#ff8a95'}">${usd(st.pl)}</b></div>`) + `</div>`;
  }
  if(open) body += detail(a, st, isM);
  return `<div class="pr ${k.k === 'LIVE' ? 'go' : ''}" style="margin-top:${isM ? 0 : 8}px">
    <div class="r1"><span class="dir ${isM ? 'BUY' : 'NO'}">${isM ? '👑 MASTER' : 'SLAVE'}</span>
      <span class="nm mono">${esc(a.login)}${a.name ? ' <small style="color:var(--mu);font-weight:600">' + esc(a.name) + '</small>' : ''}</span>
      <button class="sw ${a.on !== false ? 'on' : ''}" data-act="onoff" data-l="${esc(a.login)}" aria-label="ON/OFF"><i></i></button></div>
    <div class="st"><span class="pill ${k.cls}">${esc(k.txt)}</span> · ${esc(a.server)}${isM ? '' : ' · ' + esc(lotText(a.cfg)) + (a.cfg && a.cfg.reverse ? ' · उल्टा' : '')}</div>
    ${body}
    <div class="btns" style="margin-top:8px">
      <button class="btn ghost sm" data-act="more" data-l="${esc(a.login)}">${open ? 'कम' : 'और'}</button>
      <button class="btn ghost sm" data-act="edit" data-l="${esc(a.login)}">Edit</button>
      ${isM ? '' : `<button class="btn red sm" data-act="closeall" data-l="${esc(a.login)}">सब बंद</button>`}
      <button class="btn red sm" data-act="del" data-l="${esc(a.login)}">हटाओ</button></div></div>`;
}

function detail(a, st, isM){
  if(!st || !st.login){
    if(st && st.tlog && st.tlog.length) return `<div class="det">${st.whyTxt ? `<div class="st b">🔎 ${esc(st.whyTxt)}</div>` : ''}<div class="note">VPS पर नए MT5 की log (आख़िरी लाइनें):</div><div class="note mono" style="font-size:10.5px;word-break:break-word">${st.tlog.map(esc).join('<br>')}</div></div>`;
    return '<div class="note" style="margin-top:8px">अभी VPS से data नहीं आया।</div>';
  }
  let h = '<div class="det">';
  if(isM){
    h += st.pos && st.pos.length ? `<table><tr><th>Symbol</th><th>Type</th><th>Lot</th><th>P/L</th></tr>${st.pos.map(p =>
      `<tr><td>${esc(p.sym)}</td><td>${p.t}</td><td>${p.v}</td><td style="color:${p.pl >= 0 ? 'var(--up)' : '#ff8a95'}">${usd(p.pl)}</td></tr>`).join('')}</table>` : '<div class="note">कोई खुला ट्रेड नहीं</div>';
    if(st.pend && st.pend.length) h += `<div class="note">Pending: ${st.pend.map(p => esc(p.sym + ' ' + p.t + ' ' + p.v + ' @ ' + p.p)).join(' · ')}</div>`;
  }else{
    h += st.rows && st.rows.length ? `<table><tr><th>Symbol</th><th>Master</th><th>मेरा</th><th>P/L</th><th>हाल</th></tr>${st.rows.map(r =>
      `<tr><td>${esc(r.dsym || r.sym)} ${r.t}</td><td>${r.sv || '—'}</td><td>${r.dv || '—'}</td><td style="color:${r.dp >= 0 ? 'var(--up)' : '#ff8a95'}">${r.d ? usd(r.dp) : '—'}</td><td>${esc(r.st)}</td></tr>`).join('')}</table>` : '<div class="note">Master में अभी कोई ट्रेड नहीं</div>';
    if(st.warn) h += `<div class="st b">⚠️ ${esc(st.warn)}</div>`;
    if(st.dd) h += `<button class="btn gold" data-act="resetdd" data-l="${esc(a.login)}" style="height:38px">Loss limit reset — copy फिर चालू</button>`;
    if(st.log && st.log.length) h += `<div class="note mono" style="font-size:10.5px">${st.log.slice(0, 6).map(esc).join('<br>')}</div>`;
  }
  return h + '</div>';
}

/* ---------- form ---------- */
function newForm(role, master){ return {edit: false, role: role || 'M', login: '', password: '', server: '', name: '', chartSym: '', master: master || '', on: true, cfg: Object.assign({}, DEF_CFG)} }
function formView(){
  const f = S.form || (S.form = newForm());
  const masters = Object.values(S.acc).filter(a => a && a.role === 'M' && a.login !== f.login);
  const c = f.cfg;
  const seg = (name, val, opts) => `<div class="seg">${opts.map(([v, t]) => `<button data-set="${name}" data-v="${v}" class="${String(val) === String(v) ? 'on' : ''}">${t}</button>`).join('')}</div>`;
  const inp = (name, val, ph, type = 'text', extra = '') => `<input class="in" data-f="${name}" value="${esc(val)}" placeholder="${esc(ph)}" type="${type}" ${extra}>`;
  const chk = (name, val, t) => `<label class="ck"><input type="checkbox" data-f="${name}" ${val ? 'checked' : ''}> ${t}</label>`;
  let h = `<div class="card set"><h3>${f.edit ? 'अकाउंट बदलें · ' + esc(f.login) : 'नया अकाउंट'}</h3>
    <div class="sg">भूमिका${seg('role', f.role, [['M', '👑 MASTER (जिसका कॉपी होगा)'], ['S', 'SLAVE (जिसमें कॉपी होगा)']])}</div>
    <div class="sg">Login (अकाउंट नंबर)${f.edit ? '<small>नया नंबर डालेंगे तो ' + esc(f.origLogin) + ' की जगह नया अकाउंट लगेगा (पुराना अपने आप हटेगा' + (f.role === 'M' ? ', इसके Slave नए Master को कॉपी करेंगे' : '') + ')।</small>' : ''}${inp('login', f.login, '12345678', 'text', 'inputmode="numeric"')}</div>
    <div class="sg">Password<small>${f.role === 'M' ? 'Master के लिए Investor (read-only) password भी चलेगा।' : 'Slave के लिए Main (trading) password ज़रूरी।'}${f.edit ? ' वही अकाउंट: खाली छोड़ें = पुराना रहेगा। नया अकाउंट नंबर: नया password ज़रूरी।' : ''}</small>${inp('password', f.password, f.edit ? '(पुराना ही)' : 'password', 'password', 'autocomplete="new-password"')}</div>
    <div class="sg">Server<small>MT5 में login के समय वाला नाम, जैसे Exness-MT5Real8</small>${inp('server', f.server, 'Broker-Server')}</div>
    <div class="sg">नाम (अपनी पहचान के लिए)${inp('name', f.name, 'जैसे: Gold master')}</div>`;
  if(f.role === 'S'){
    h += `<div class="sg">किसका कॉपी करे (Master)${masters.length ? `<div class="seg">${masters.map(m => `<button data-set="master" data-v="${esc(m.login)}" class="${String(f.master) === String(m.login) ? 'on' : ''}">${esc(m.login)}${m.name ? ' · ' + esc(m.name) : ''}</button>`).join('')}</div>` : '<div class="st b">पहले एक MASTER डालें</div>'}</div>
      <div class="sg">Lot${seg('cfg.lotMode', c.lotMode, [['SAME', 'Same'], ['MULT', '× गुणा'], ['FIXED', 'Fixed'], ['RATIO', 'Balance अनुपात']])}</div>
      ${c.lotMode === 'MULT' ? `<div class="sg">Multiplier<small>Master 0.10 और ×0.5 = 0.05</small>${inp('cfg.mult', c.mult, '1', 'number', 'step="0.01"')}</div>` : ''}
      ${c.lotMode === 'FIXED' ? `<div class="sg">Fixed lot${inp('cfg.fixLot', c.fixLot, '0.01', 'number', 'step="0.01"')}</div>` : ''}
      <div class="sg">एक ट्रेड का Max lot${inp('cfg.maxLot', c.maxLot, '1', 'number', 'step="0.01"')}</div>
      ${chk('cfg.reverse', c.reverse, 'उल्टा कॉपी (BUY → SELL)')}
      ${chk('cfg.sltp', c.sltp, 'SL / TP भी कॉपी')}
      ${chk('cfg.copyPend', c.copyPend, 'Pending orders भी कॉपी')}
      ${chk('cfg.copyOld', c.copyOld, 'ON करते समय पहले से खुले ट्रेड भी कॉपी')}
      <div class="sg">Symbols${seg('cfg.symMode', c.symMode, [['ALL', 'सब'], ['ALLOW', 'सिर्फ़ ये'], ['BLOCK', 'ये नहीं']])}</div>
      ${c.symMode !== 'ALL' ? `<div class="sg">List<small>जैसे XAUUSD,BTCUSD</small>${inp('cfg.symList', c.symList, 'XAUUSD,EURUSD')}</div>` : ''}
      <div class="sg">मेरे broker का suffix<small>Master XAUUSD और Slave में XAUUSDm हो तो: m</small>${inp('cfg.suffix', c.suffix, '')}</div>
      <div class="sg">Symbol map (ज़रूरत हो तो)<small>XAUUSD+=XAUUSDm;EURUSD+=EURUSDm</small>${inp('cfg.symMap', c.symMap, '')}</div>
      <div class="sg">Max copied ट्रेड${inp('cfg.maxPos', c.maxPos, '50', 'number')}</div>
      <div class="sg">Copy loss limit $ (0 = बंद)<small>Copied ट्रेड इतने $ घाटे में → नया कॉपी रुकेगा</small>${inp('cfg.ddUsd', c.ddUsd, '0', 'number')}</div>
      ${chk('cfg.ddClose', c.ddClose, 'Limit पर सब copied ट्रेड बंद भी करो')}`;
  }
  h += `<details><summary class="note">Advanced</summary><div class="sg" style="margin-top:8px">Chart symbol<small>VPS वाले MT5 में EA इसी चार्ट पर लगेगा। खाली = EURUSD${f.role === 'S' ? ' + suffix' : ''}। आपके broker में न हो तो डालें (जैसे XAUUSDm)।</small>${inp('chartSym', f.chartSym, '')}</div></details>
    <div class="btns"><button class="btn gold" data-act="save" ${S.busy ? 'disabled' : ''}>${S.busy ? '<span class="spin">⟳</span>' : f.edit ? 'सेव करें' : 'जोड़ें'}</button>
    <button class="btn ghost" data-act="cancel">रद्द</button></div>
    <div class="note">🔐 Password आपके फ़ोन पर ही VPS की चाबी से ताले में बंद होता है — Firebase में पढ़ने लायक कभी नहीं जाता। VPS पर Copy Manager उस अकाउंट के लिए अलग MT5 खुद बनाकर login करेगा (1–2 min)।</div></div>`;
  return h;
}

function vpsView(){
  const c0 = cands()[0];
  const v = S.vps || (c0 ? c0[1] : null), h = S.vps ? vpsHealth(v, Date.now()) : noVps();
  let x = `<div class="card"><h3>VPS Copy Manager</h3><div class="row"><span>हाल</span><span class="pill ${h.cls}">${esc(h.txt)}</span></div>`;
  if(S.err) x += `<div class="st b">Firebase: ${esc(S.err)}</div>`;
  if(!S.vps && v) x += `<div class="note">नीचे आख़िरी रिपोर्ट भेजने वाला VPS (${esc(c0[0])}) — अभी चुना नहीं गया, ${Math.round((Date.now() - v.at) / 1000)} sec पहले की रिपोर्ट।</div>`;
  if(!v && S.at) x += `<div class="note">Firebase में किसी VPS की रिपोर्ट नहीं (<b>/copy2/vpsl</b> खाली)। VPS पर देखें:<br>1) <b>C:\\SamuCopy2</b> फ़ोल्डर बना? नहीं → VPS Helper ने अभी नहीं रखा: <b>C:\\SamuVpsHelper\\helper.log</b> में "Copy Manager" वाली लाइन देखें, या नीचे वाली install लाइन खुद चला दें।<br>2) बना है → <b>C:\\SamuCopy2\\manager.log</b> की आख़िरी लाइनें देखें (Firebase 401 = config.json में fbAuth नहीं)।</div>`;
  if(v){
    x += `<div class="row"><span>Version</span><b>${esc(v.ver)}</b></div>
      <div class="row"><span>RAM खाली</span><b>${v.ram ? (v.ram.free / 1024).toFixed(1) + ' / ' + (v.ram.total / 1024).toFixed(1) + ' GB' : '—'}</b></div>
      <div class="row"><span>C: खाली</span><b style="color:${v.disk != null && v.disk < 3 ? '#ff8a95' : 'inherit'}">${v.disk != null ? v.disk.toFixed(1) + ' GB' + (v.disk < 3 ? ' ⚠️ कम — नया MT5 नहीं बनेगा' : '') : '—'}</b></div>
      <div class="row"><span>MT5</span><span class="l2" style="text-align:right">${esc(v.mt5 || 'नहीं मिला')}</span></div>
      <div class="row"><span>EA</span><span>${v.ea ? '✅ तैयार' : '⚠️ ' + esc(v.eaMsg || 'तैयार नहीं')}</span></div>
      <div class="row"><span>चाबी</span><span class="mono">${esc(S.fp)} ${S.pin === S.fp ? '✅' : ''}</span></div>
      <div class="row"><span>Host</span><b>${esc(v.host || '—')}</b></div>
      <div class="row" style="align-items:center"><span>Copy वाले MT5<br><span class="l2">${v.hidden === true ? 'VPS स्क्रीन पर छुपे (पीछे चल रहे)' : v.hidden === false ? 'VPS स्क्रीन पर दिख रहे' : 'v1.08 के बाद'}</span></span>
        ${S.vps ? `<button class="btn ghost sm" data-act="winshow" data-l="${S.opts && S.opts.show ? '0' : '1'}">${S.opts && S.opts.show ? '🙈 छुपाओ' : '👁 दिखाओ'}</button>` : ''}</div>
      <div class="row"><span>Terminals</span><b>${v.terms ? Object.keys(v.terms).length : 0}</b></div>`;
    if(v.terms) x += Object.entries(v.terms).map(([l, t]) => `<div class="row"><span class="mono">${esc(l)} · ${t.role === 'M' ? 'MASTER' : 'SLAVE'}</span><span class="l2">${t.run ? '🟢 चालू' : '🔴 बंद'} ${esc(t.msg || '')}</span></div>`).join('');
    if(v.log && v.log.length) x += `<div class="note mono" style="font-size:10.5px;margin-top:8px">${v.log.slice().reverse().map(esc).join('<br>')}</div>`;
    /* v1.3.1: VPS par kaun sa MT5 kitni RAM le raha (sabse bhari upar) */
    if(v.mt5ram && v.mt5ram.length){
      const tot = v.mt5ram.reduce((n, r) => n + (+r.mb || 0), 0);
      x += `</div><div class="card"><h3>RAM कौन ले रहा है</h3>
        <div class="note">VPS पर चल रहे सारे MT5 (सबसे भारी ऊपर)। कुल MT5: <b>${(tot / 1024).toFixed(2)} GB</b>${v.ram ? ' · खाली: <b>' + (v.ram.free / 1024).toFixed(1) + ' GB</b>' : ''}${v.mgrMb ? ' · Copy Manager: ' + v.mgrMb + ' MB' : ''}</div>
        <table style="margin-top:6px"><tr><th>MT5</th><th>Account</th><th>RAM</th></tr>${v.mt5ram.map(r =>
          `<tr><td>${r.copy ? '🔁 ' : ''}${esc(r.name)}</td><td class="mono">${esc(r.login || '—')}${r.server ? '<br><span class="l2">' + esc(r.server) + '</span>' : ''}</td><td class="mono" style="color:${r.mb >= 400 ? '#ff8a95' : r.mb >= 250 ? 'var(--gold)' : 'inherit'}">${r.mb} MB</td></tr>`).join('')}</table>
        <div class="note" style="margin-top:6px">🔁 = Copy वाले (ऐप से हटाएँ तो अपने आप बंद)। बाकी आपके अपने MT5 हैं — जिन पर कोई EA नहीं चल रहा, उन्हें VPS पर खुद बंद करने से RAM खाली होगी। Gold Killer / PERSONAL FX / scanner वाले बंद न करें।</div>`;
    }
  }
  x += `</div><div class="card"><h3>नए VPS पर लगाना (एक बार)</h3><ol class="note" style="padding-left:18px;margin:0">
    <li>VPS पर MetaTrader 5 install करें, एक बार खोलकर बंद करें। (आपके अपने अकाउंट वाले MT5 चलते रहें — उन्हें कुछ नहीं होगा।)</li>
    <li>PowerShell खोलें, यह लाइन चलाएँ:</li></ol>
    <div class="mono note" style="word-break:break-all;background:rgba(0,0,0,.4);border-radius:10px;padding:8px;margin:8px 0;color:var(--tx)">${esc(INSTALL)}</div>
    <button class="btn ghost" data-act="copycmd" style="height:38px;width:100%">📋 लाइन कॉपी करें</button>
    <ol class="note" start="3" style="padding-left:18px;margin:8px 0 0"><li>Notepad में FirebaseAuth भरा हो तो बस बंद करें।</li>
    <li>Window में दिखी चाबी यहाँ से मिलाकर "यही मेरा VPS" दबाएँ। (पुराने VPS पर VPS Helper ने भी Copy Manager रखा हो तो वह चुप रहेगा।)</li>
    <li>VPS से <b>Sign out न करें</b> — सिर्फ़ Disconnect (×) करें, वरना MT5 बंद हो जाएँगे।</li></ol></div>`;
  return x;
}

/* ---------- actions ---------- */
function setPath(o, k, v){ const ks = k.split('.'); let t = o; for(const x of ks.slice(0, -1)) t = t[x]; t[ks.at(-1)] = v }
async function save(){
  const f = S.form, editing = f.edit;
  const errs = validate(f, S.acc, editing);
  if(errs.length){ toast(errs[0]); return }
  if(!S.vps || !S.vps.pub) { toast(noVps().txt); return }
  if(S.pin !== S.fp){ toast('पहले VPS की चाबी पक्की करें (ऊपर पीला डिब्बा)'); return }
  S.busy = true; render();
  try{
    const login = String(f.login).trim(), orig = editing && f.origLogin ? String(f.origLogin) : '';
    const moved = !!orig && orig !== login;
    if(moved){
      const st = S.st[orig], openN = st ? (+st.n || 0) + (+st.np || 0) : 0, sl = S.acc[orig] && S.acc[orig].role === 'M' ? slavesOf(S.acc, orig).length : 0;
      if(!confirm(`${orig} की जगह ${login} लगेगा।\nVPS पर ${orig} का MT5 बंद होकर हटेगा` + (sl ? `, इसके ${sl} Slave अब ${login} को कॉपी करेंगे` : '') + '।' +
        (openN ? `\n⚠️ ${orig} में अभी ${openN} ट्रेड / pending खुले दिख रहे हैं` + (S.acc[orig] && S.acc[orig].role === 'S' ? ' — ये broker पर खुले रहेंगे पर sync नहीं होंगे।' : '।') : '') + '\nआगे बढ़ें?')){ S.busy = false; render(); return }
    }
    const old = moved ? null : S.acc[login];
    const enc = f.password ? await encryptPw(S.vps.pub, f.password) : '';
    if(!enc && !(old && old.enc)) throw new Error('Password डालें');
    const a = buildAcc(f, enc, old);
    if(moved){
      const u = replacePlan(S.acc, orig, a);
      await fb('PATCH', 'copy2', u);                    // ek saath: naya + purana hatao + slave naye master par
      delete S.acc[orig]; delete S.st[orig];
      for(const [k, v] of Object.entries(u)) if(/\/master$/.test(k) && S.acc[k.split('/')[1]]) S.acc[k.split('/')[1]].master = v;
    }else await fb('PUT', 'copy2/acc/' + a.login, a);
    S.acc[a.login] = a; S.form = null; S.tab = 'list'; LS.set('copy_tab', 'list');
    toast(moved ? `${orig} की जगह ${a.login} लग गया — VPS 1–3 min में नया MT5 शुरू करेगा` : editing ? 'सेव हुआ' : 'जुड़ गया — VPS 1–2 min में MT5 शुरू करेगा');
  }catch(e){ toast(e.message) }
  S.busy = false; render();
}
async function act(a, login){
  const acc = S.acc[login];
  if(a === 'pin'){
    const fp = login || S.fp, v = S.vpsl[fp];
    if(!v || !v.pub || await fingerprint(v.pub.n) !== fp){ toast('इस VPS की चाबी ठीक नहीं'); return }
    const others = Object.keys(S.acc).length && S.rpin && S.rpin !== fp;
    if(others && !confirm('VPS बदल रहे हैं। पुराना VPS अपने MT5 बंद कर देगा। नए VPS पर हर अकाउंट का पासवर्ड दोबारा (Edit से) डालना होगा। आगे बढ़ें?')) return;
    try{ await fb('PUT', 'copy2/pin', fp) }catch(e){ toast(e.message); return }
    S.pin = fp; LS.set('copy_fp', fp); toast('VPS चुना + चाबी पक्की — अब अकाउंट जोड़ सकते हैं'); load(); return
  }
  if(a === 'more'){ S.open[login] = !S.open[login]; LS.set('copy_open', S.open); render(); return }
  if(a === 'addslave'){ S.form = newForm('S', login); S.tab = 'add'; render(); return }
  if(a === 'cancel'){ S.form = null; S.tab = 'list'; render(); return }
  if(a === 'save') return save();
  if(a === 'winshow'){ const show = login === '1'; try{ await fb('PUT', 'copy2/opts/show', show); S.opts = Object.assign({}, S.opts, {show}); toast(show ? 'VPS पर Copy वाले MT5 1 min में दिखेंगे' : 'VPS पर Copy वाले MT5 1 min में छुप जाएँगे (पीछे चलते रहेंगे)') }catch(e){ toast(e.message) } render(); return }
  if(a === 'copycmd'){ try{ await navigator.clipboard.writeText(INSTALL); toast('कॉपी हो गई') }catch(e){ toast('कॉपी नहीं हुई — लंबा दबाकर कॉपी करें') } return }
  if(!acc) return;
  try{
    if(a === 'edit'){
      S.form = {edit: true, origLogin: acc.login, role: acc.role, login: acc.login, password: '', server: acc.server, name: acc.name || '', chartSym: acc.chartSym || '',
        master: acc.master || '', on: acc.on !== false, cfg: Object.assign({}, DEF_CFG, acc.cfg || {})};
      S.tab = 'add'; render(); return;
    }
    if(a === 'onoff'){ const on = acc.on === false; await fb('PATCH', 'copy2/acc/' + login, {on}); acc.on = on;
      toast(acc.role === 'M' ? (on ? 'Master ON — इसके Slave कॉपी करेंगे' : 'Master OFF — इसके Slave नया कॉपी नहीं करेंगे') : (on ? 'Copy ON' : 'Copy OFF — नए ट्रेड नहीं, पुराने का SL/TP/close sync चलता रहेगा')) }
    if(a === 'closeall'){ if(!confirm(login + ' के सारे COPIED ट्रेड अभी बंद करें?')) return;
      await fb('PATCH', 'copy2/acc/' + login, {cmd: 'CLOSEALL', cmdId: Date.now()}); toast('भेजा — VPS कुछ sec में बंद करेगा') }
    if(a === 'resetdd'){ await fb('PATCH', 'copy2/acc/' + login, {cmd: 'RESETDD', cmdId: Date.now()}); toast('Loss limit reset भेजा') }
    if(a === 'del'){
      if(acc.role === 'M' && slavesOf(S.acc, login).length){ toast('पहले इसके Slave हटाएँ या दूसरे Master पर लगाएँ'); return }
      const st = S.st[login];
      const openN = acc.role === 'S' && st && st.n ? st.n : 0;
      if(!confirm(openN ? `⚠️ ${login} में ${openN} copied ट्रेड खुले हैं। हटाने पर वे broker पर खुले रहेंगे (SL/TP के साथ) पर कोई sync नहीं होगा।\nपहले "सब बंद" दबाना बेहतर है। फिर भी हटाएँ?`
        : `${login} हटाएँ? VPS पर इसका MT5 बंद होकर मिट जाएगा।`)) return;
      await fb('DELETE', 'copy2/acc/' + login); await fb('DELETE', 'copy2/st/' + login).catch(() => {});
      delete S.acc[login]; toast('हटाया — VPS कुछ sec में terminal बंद करेगा');
    }
  }catch(e){ toast(e.message) }
  render();
}

document.addEventListener('click', e => {
  const t = e.target.closest('[data-tab],[data-act],[data-set]'); if(!t) return;
  if(t.dataset.tab){ S.tab = t.dataset.tab; LS.set('copy_tab', S.tab); if(S.tab === 'add' && S.form && S.form.edit && t.dataset.tab === 'add'){} render(); return }
  if(t.dataset.set){ setPath(S.form, t.dataset.set, t.dataset.v); if(t.dataset.set === 'role' && t.dataset.v === 'S' && !S.form.master){ const m = Object.values(S.acc).find(a => a && a.role === 'M'); if(m) S.form.master = m.login } render(); return }
  act(t.dataset.act, t.dataset.l);
});
document.addEventListener('input', e => {
  const t = e.target; if(!t.dataset || !t.dataset.f || !S.form) return;
  setPath(S.form, t.dataset.f, t.type === 'checkbox' ? t.checked : t.value);
});
document.addEventListener('change', e => {
  const t = e.target; if(t.type === 'checkbox' && t.dataset.f && S.form) setPath(S.form, t.dataset.f, t.checked);
});

render();
load();
setInterval(() => { if(document.visibilityState === 'visible' && S.tab !== 'add') load() }, 5000);
