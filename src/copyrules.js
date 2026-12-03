/* 🔁 COPY TRADING — niyam (pure, test hote hain). Page: copy.js
   VPS: Samusignal/copy-manager (Copy Manager v1.00) har account ke liye apna MT5 banata hai.
   Firebase:  /copy2/acc/<login>  <- app likhta hai (password TAALE me: VPS ki RSA chaabi se)
              /copy2/st/<login>   <- VPS (master ke trades / slave ke copied trades)
              /copy2/vpsl/<chaabi> <- har VPS ki report (chaabi, RAM, terminals, log)
              /copy2/pin          <- app: kaun sa VPS chalega (sirf wahi MT5 chalata hai) */
export const COPY_VERSION = '1.3.0';

export const DEF_CFG = {lotMode: 'SAME', mult: 1, fixLot: 0.01, maxLot: 1, reverse: false, sltp: true, copyOld: false, copyPend: true,
  maxDev: 0, maxPos: 50, ddUsd: 0, ddClose: false, symMap: '', suffix: '', symMode: 'ALL', symList: ''};

/* VPS ki chaabi ki pehchaan — Copy Manager (rules.mjs fingerprint) jaisi hi */
export async function fingerprint(n){
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(n)));
  const h = [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('').slice(0, 16).toUpperCase();
  return h.match(/.{4}/g).join('-');
}
/* password ko VPS ki public chaabi se taale me band karo (RSA-OAEP SHA-256) */
export async function encryptPw(pub, pw){
  const k = await crypto.subtle.importKey('jwk', {kty: 'RSA', n: pub.n, e: pub.e, alg: 'RSA-OAEP-256', ext: true},
    {name: 'RSA-OAEP', hash: 'SHA-256'}, false, ['encrypt']);
  const c = await crypto.subtle.encrypt({name: 'RSA-OAEP'}, k, new TextEncoder().encode(pw));
  let s = ''; for(const x of new Uint8Array(c)) s += String.fromCharCode(x);
  return btoa(s);
}

const n = (v, d) => { const x = parseFloat(v); return isFinite(x) ? x : d };
/* form ki jaanch — galti ki list (khaali = theek) */
export function validate(f, acc, editing){
  const e = [];
  const login = String(f.login || '').trim();
  const orig = editing && f.origLogin ? String(f.origLogin) : '';
  const moved = !!orig && orig !== login;                 // v1.2: Edit me naya account number = purane ki jagah naya
  if(!/^\d{1,15}$/.test(login)) e.push('Login sirf number होना चाहिए');
  if(!String(f.server || '').trim()) e.push('Server डालें (जैसे Exness-MT5Real8)');
  if((!editing || moved) && !f.password) e.push(moved ? 'नए अकाउंट का Password डालें' : 'Password डालें');
  if(f.password && /[\r\n]/.test(f.password)) e.push('Password में नई लाइन नहीं');
  if((!editing || moved) && acc[login]) e.push('यह अकाउंट पहले से है — उसी को Edit करें');
  if(f.role !== 'M' && f.role !== 'S') e.push('MASTER या SLAVE चुनें');
  if(f.role === 'S'){
    const m = acc[String(f.master || '')];
    if(!m || m.role !== 'M') e.push('Slave के लिए Master चुनें');
    if(String(f.master) === login || (moved && String(f.master) === orig)) e.push('Master और Slave एक ही अकाउंट नहीं हो सकते');
    const c = f.cfg || {};
    if(c.lotMode === 'MULT' && !(n(c.mult, 0) > 0)) e.push('Multiplier 0 से ज़्यादा');
    if(c.lotMode === 'FIXED' && !(n(c.fixLot, 0) > 0)) e.push('Fixed lot 0 से ज़्यादा');
    if(c.symMode !== 'ALL' && !String(c.symList || '').trim()) e.push('Symbol filter की list डालें');
  }
  const me = orig || login;
  if(editing && acc[me] && acc[me].role === 'M' && f.role === 'S' && slavesOf(acc, me).length)
    e.push('इस Master के नीचे Slave लगे हैं — पहले उन्हें दूसरे Master पर लगाएँ');
  return e;
}

/* Firebase me jaane wala account */
export function buildAcc(f, enc, old){
  const login = String(f.login).trim();
  const o = {login, role: f.role, server: String(f.server).trim(), name: String(f.name || '').trim().slice(0, 40),
    enc: enc || (old && old.enc) || '', on: f.on !== false, chartSym: String(f.chartSym || '').trim(), at: Date.now()};
  if(f.role === 'S'){
    o.master = String(f.master);
    const c = Object.assign({}, DEF_CFG, f.cfg || {});
    o.cfg = {lotMode: c.lotMode, mult: n(c.mult, 1), fixLot: n(c.fixLot, 0.01), maxLot: n(c.maxLot, 1), reverse: !!c.reverse, sltp: c.sltp !== false,
      copyOld: !!c.copyOld, copyPend: c.copyPend !== false, maxDev: n(c.maxDev, 0), maxPos: Math.round(n(c.maxPos, 50)),
      ddUsd: Math.abs(n(c.ddUsd, 0)), ddClose: !!c.ddClose, symMap: String(c.symMap || '').trim(), suffix: String(c.suffix || '').trim(),
      symMode: c.symMode || 'ALL', symList: String(c.symList || '').trim().toUpperCase()};
    if(old && old.cmdId){ o.cmd = old.cmd || ''; o.cmdId = old.cmdId }
  }
  return o;
}

/* v1.2: Edit me login badla -> ek saath (Firebase multi-path PATCH /copy2): naya account, purana hatao,
   purane master ke saare slave naye master par */
export function replacePlan(acc, orig, a){
  const u = {['acc/' + a.login]: a, ['acc/' + orig]: null, ['st/' + orig]: null};
  const o = acc[orig];
  if(o && o.role === 'M' && a.role === 'M') for(const s of slavesOf(acc, orig)) u['acc/' + s.login + '/master'] = a.login;
  return u;
}

export const slavesOf = (acc, m) => Object.values(acc || {}).filter(a => a && a.role === 'S' && String(a.master) === String(m));
/* master ke neeche slave — dikhane ke liye */
export function groups(acc){
  const all = Object.values(acc || {}).filter(a => a && a.login);
  const masters = all.filter(a => a.role === 'M').sort((a, b) => String(a.login).localeCompare(String(b.login)));
  const ms = new Set(masters.map(m => String(m.login)));
  return {masters: masters.map(m => ({m, slaves: slavesOf(acc, m.login)})), orphans: all.filter(a => a.role === 'S' && !ms.has(String(a.master)))};
}

/* VPS zinda? */
export function vpsHealth(v, now){
  if(!v || !v.at) return {ok: false, txt: 'VPS Copy Manager नहीं मिला', cls: 'bad'};
  const age = Math.round((now - v.at) / 1000);
  if(age > 90) return {ok: false, txt: 'VPS ' + Math.round(age / 60) + ' min से चुप', cls: 'bad'};
  if(!v.ea) return {ok: true, txt: 'VPS चालू · EA तैयार नहीं', cls: 'warn'};
  return {ok: true, txt: 'VPS LIVE', cls: 'ok'};
}

/* ek account ka haal (VPS terminal + EA status) */
export function accState(a, st, term, now){
  if(!term) return {k: 'WAIT', txt: 'VPS पर terminal बन रहा है…', cls: 'warn'};
  if(term.msg && !term.run) return {k: 'ERR', txt: term.msg, cls: 'bad'};
  if(!term.run) return {k: 'START', txt: 'MT5 शुरू हो रहा है…', cls: 'warn'};
  if(!st || st.none || !st.login){
    const up = term.since ? (now - term.since) / 1000 : 0;
    return up > 150 ? {k: 'LOGIN', txt: (st && st.warn) || 'लॉगिन नहीं हुआ — login / password / server जाँचें', cls: 'bad'}
      : {k: 'START', txt: 'लॉगिन हो रहा है…', cls: 'warn'};
  }
  if(String(st.login) !== String(a.login)) return {k: 'ERR', txt: 'Terminal में दूसरा अकाउंट (' + st.login + ')', cls: 'bad'};
  if(a.role === 'M'){
    if(st.age > 20) return {k: 'STALE', txt: 'Reader ' + st.age + ' sec से चुप', cls: 'bad'};
    if(!st.conn) return {k: 'OFFLINE', txt: 'Broker से कनेक्ट नहीं', cls: 'bad'};
    return {k: 'LIVE', txt: 'LIVE', cls: 'ok'};
  }
  if(st.age > 20) return {k: 'STALE', txt: 'Executor ' + st.age + ' sec से चुप', cls: 'bad'};
  if(!st.algo) return {k: 'ALGO', txt: 'MT5 में Algo Trading बंद', cls: 'bad'};
  if(st.dd) return {k: 'LIMIT', txt: 'Loss limit — copy रुकी', cls: 'bad'};
  if(!st.on) return {k: 'OFF', txt: a.on === false ? 'Copy OFF' : 'Copy OFF (Master बंद/ऑफ़लाइन?)', cls: 'warn'};
  if(!st.src || !st.src.ok) return {k: 'NOSRC', txt: 'Master का data नहीं आ रहा', cls: 'bad'};
  return {k: 'LIVE', txt: 'COPY चालू', cls: 'ok'};
}

export const lotText = c => !c ? '' : c.lotMode === 'MULT' ? '×' + c.mult : c.lotMode === 'FIXED' ? c.fixLot + ' lot' : c.lotMode === 'RATIO' ? 'Balance अनुपात' : 'Same lot';
