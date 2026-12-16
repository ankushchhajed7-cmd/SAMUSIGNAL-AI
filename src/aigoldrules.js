/* 🏛 AI GOLD page — pure niyam (DOM / fetch nahi), tests/aigold.test.mjs me jaanch.
   Data: VPS ka collector (AI-SAMU-INTELLIGENCE v0.2.0) har 30 sec Firebase /personalfx/aigold/<account aakhri 4> par likhta hai.
   Yeh page SIRF PADHTA hai — koi order / command nahi bhejta (Phase 1). */

export const AG_VERSION = '1.0.0';
export const AG_NODE = 'personalfx/aigold';
export const AG_SCHEMA = 1;
export const LIVE_SEC = 90;      // isse naya = LIVE
export const STALE_SEC = 180;    // isse purana = STALE (poori screen dhundli)

/* Firebase /personalfx/aigold ka jawab {last4: payload} -> list, sabse taaza pehle */
export function accountList(json){
  if(!json || typeof json !== 'object') return [];
  return Object.keys(json).filter(k => json[k] && typeof json[k] === 'object' && json[k].at)
    .map(k => Object.assign({}, json[k], {key: k}))
    .sort((a, b) => (+b.at || 0) - (+a.at || 0));
}

export function pickAccount(list, saved){
  if(!list.length) return null;
  return list.find(a => a.key === saved) || list[0];
}

export function ageSec(at, now = Date.now()){ return Math.max(0, Math.round((now - (+at || 0)) / 1000)) }

export function freshness(at, now = Date.now()){
  const a = ageSec(at, now);
  return {age: a, level: a <= LIVE_SEC ? 'live' : (a <= STALE_SEC ? 'late' : 'stale'), text: agoText(a)};
}

export function agoText(sec){
  if(sec < 60) return sec + ' सेकंड पहले';
  if(sec < 3600) return Math.round(sec / 60) + ' मिनट पहले';
  if(sec < 86400) return Math.round(sec / 3600) + ' घंटे पहले';
  return Math.round(sec / 86400) + ' दिन पहले';
}

/* risk state -> banner (Hindi) */
export const STATE_TXT = {
  OK:            ['सब ठीक — सुरक्षा चालू', 'Phase 1: कोई नया trade नहीं खुलता। EA सिर्फ़ सुरक्षा और data देता है।', 'ok'],
  WARN:          ['ध्यान — सीमा के पास', 'Daily loss या drawdown की सीमा का 80% इस्तेमाल हो चुका।', 'warn'],
  DAILY_STOP:    ['आज का loss सीमा तक — आज नए trade बंद', 'खुले trade अपने SL/TP पर चलेंगे। कल (server दिन) अपने-आप चालू।', 'warn'],
  MAXDD_STOP:    ['Max drawdown पूरा — EA रुका', 'EA ने अपने सब trade बंद किए। MT5 पर RESET (2 बार) दबाने तक रुका रहेगा।', 'bad'],
  EMERGENCY:     ['EMERGENCY STOP — EA रुका', 'MT5 पर EMERGENCY STOP दबाया गया। RESET (2 बार) से फिर चालू।', 'bad'],
  NOT_DEMO:      ['Demo account नहीं — guard बंद', 'EA सिर्फ़ demo पर काम करता है (Require_Demo)।', 'bad'],
  WRONG_ACCOUNT: ['गलत account — guard बंद', 'EA का Account_Suffix इस account से नहीं मिलता।', 'bad'],
  NO_SYMBOL:     ['Gold symbol नहीं मिला', 'MT5 Market Watch में XAUUSDc / XAUUSDm / XAUUSD दिखाएँ।', 'bad'],
};
export function stateInfo(state, paused){
  if(paused && (state === 'OK' || state === 'WARN')) return {title: 'PAUSE — नए trade बंद', sub: 'MT5 पर RESUME दबाएँ। सुरक्षा चालू है।', cls: 'warn'};
  const t = STATE_TXT[state] || ['State: ' + (state || '—'), '', 'warn'];
  return {title: t[0], sub: t[1], cls: t[2]};
}

/* सीमा का कितना हिस्सा इस्तेमाल हुआ (0..1) और रंग */
export function useFrac(pct, limit){ return limit > 0 ? Math.max(0, Math.min(1, (+pct || 0) / limit)) : 0 }
export function useCls(frac, warnAt = 0.8){ return frac >= 1 - 1e-9 ? 'bad' : (frac >= warnAt - 1e-9 ? 'warn' : 'ok') }

/* 12345.6 -> "12,345.60" (en-IN नहीं — MT5 जैसा) */
export function money(v, d = 2, sign = false){
  if(v === null || v === undefined || !isFinite(+v)) return '—';
  const n = +v, s = Math.abs(n).toFixed(d), [ip, fp] = s.split('.');
  const g = ip.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return (n < 0 ? '−' : (sign && n > 0 ? '+' : '')) + g + (fp ? '.' + fp : '');
}

/* cent account: 10,000 USC = $100 */
export function usdOf(v, cent){ return cent ? (+v || 0) / 100 : (+v || 0) }

/* चिप्स: VPS / MT5 / EA / phone data */
export function chips(p, now = Date.now()){
  if(!p) return [];
  const f = freshness(p.at, now), out = [];
  out.push({t: 'VPS ' + (f.level === 'stale' ? 'OFF?' : 'ON') + ' · ' + f.text, cls: f.level === 'live' ? 'ok' : (f.level === 'late' ? 'warn' : 'bad')});
  const mt = p.mt5 || {};
  out.push({t: mt.ok ? 'MT5 ON · …' + (mt.acct || '') + ' ' + (mt.type || '').toUpperCase() : 'MT5 OFF', cls: mt.ok ? (mt.type === 'demo' ? 'ok' : 'bad') : 'bad'});
  const ea = p.ea || {};
  if(mt.ok) out.push({t: ea.ok ? 'EA GUARD ON' + (ea.v ? ' v' + ea.v : '') : 'EA GUARD OFF', cls: ea.ok ? 'ok' : 'bad'});
  return out;
}

/* equity 24h sparkline -> SVG path (w x h) */
export function sparkPath(vals, w = 300, h = 60, pad = 3){
  const v = (vals || []).filter(x => isFinite(+x)).map(Number);
  if(v.length < 2) return '';
  let lo = Math.min(...v), hi = Math.max(...v);
  if(hi - lo < 1e-9){ hi += 1; lo -= 1 }
  return v.map((y, i) => {
    const X = pad + i * (w - 2 * pad) / (v.length - 1), Y = pad + (hi - y) * (h - 2 * pad) / (hi - lo);
    return (i ? 'L' : 'M') + X.toFixed(1) + ' ' + Y.toFixed(1);
  }).join(' ');
}

/* payload ठीक है? (गलत/पुराना schema = साफ़ संदेश) */
export function checkPayload(p){
  if(!p) return 'VPS से अभी कोई data नहीं आया।';
  if(+p.schema !== AG_SCHEMA) return 'Data का रूप (schema ' + p.schema + ') इस page से मेल नहीं खाता — page Refresh करें या VPS update करें।';
  return '';
}
