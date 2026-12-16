import test from 'node:test';
import assert from 'node:assert/strict';
import {accountList, pickAccount, freshness, agoText, stateInfo, useFrac, useCls, money, usdOf, chips, sparkPath, checkPayload, AG_SCHEMA} from '../src/aigoldrules.js';

const NOW = 1_800_000_000_000;
const payload = (o = {}) => Object.assign({schema: 1, at: NOW - 20_000, mt5: {ok: true, acct: '8433', type: 'demo'},
  ea: {ok: true, v: '1.00'}, acct: {cur: 'USC', cent: true, eq: 10000}, risk: {state: 'OK', dl: 0, dl_lim: 3, dd: 0, dd_lim: 5}}, o);

test('account list: sabse taaza pehle, khali / tooti entry bahar', () => {
  const l = accountList({'8433': {at: 5}, '1111': {at: 9}, bad: null, x: {nope: 1}});
  assert.deepEqual(l.map(a => a.key), ['1111', '8433']);
  assert.equal(pickAccount(l, '8433').key, '8433');
  assert.equal(pickAccount(l, 'zzzz').key, '1111');
  assert.equal(pickAccount([], 'x'), null);
  assert.deepEqual(accountList(null), []);
});

test('freshness: live / late / stale', () => {
  assert.equal(freshness(NOW - 30_000, NOW).level, 'live');
  assert.equal(freshness(NOW - 120_000, NOW).level, 'late');
  assert.equal(freshness(NOW - 600_000, NOW).level, 'stale');
  assert.equal(agoText(45), '45 सेकंड पहले');
  assert.equal(agoText(600), '10 मिनट पहले');
});

test('state banner + pause', () => {
  assert.equal(stateInfo('OK').cls, 'ok');
  assert.equal(stateInfo('DAILY_STOP').cls, 'warn');
  assert.equal(stateInfo('MAXDD_STOP').cls, 'bad');
  assert.match(stateInfo('OK', true).title, /PAUSE/);
  assert.equal(stateInfo('MAXDD_STOP', true).cls, 'bad');      // रुका हुआ pause से ज़्यादा गंभीर
  assert.match(stateInfo('???').title, /\?\?\?/);
});

test('seema ka istemal: 3% me se 2.4% = warn (float boundary), 3% = bad', () => {
  assert.equal(useCls(useFrac(2.4, 3)), 'warn');
  assert.equal(useCls(useFrac(3, 3)), 'bad');
  assert.equal(useCls(useFrac(1, 5)), 'ok');
  assert.equal(useFrac(9, 5), 1);
  assert.equal(useFrac(1, 0), 0);
});

test('money + cent', () => {
  assert.equal(money(12345.6), '12,345.60');
  assert.equal(money(-50), '−50.00');
  assert.equal(money(5, 2, true), '+5.00');
  assert.equal(money(null), '—');
  assert.equal(usdOf(10000, true), 100);
  assert.equal(usdOf(10000, false), 10000);
});

test('chips: VPS / MT5 / EA', () => {
  const c = chips(payload(), NOW);
  assert.equal(c.length, 3);
  assert.equal(c[0].cls, 'ok');
  assert.match(c[1].t, /8433 DEMO/);
  assert.equal(c[2].t, 'EA GUARD ON v1.00');
  const down = chips(payload({mt5: {ok: false}, at: NOW - 900_000}), NOW);
  assert.equal(down.length, 2);
  assert.equal(down[0].cls, 'bad');
  assert.equal(down[1].t, 'MT5 OFF');
  assert.equal(chips(payload({ea: {ok: false}}), NOW)[2].cls, 'bad');
});

test('sparkline + payload check', () => {
  const p = sparkPath([1, 2, 3], 100, 20, 0);
  assert.equal(p, 'M0.0 20.0 L50.0 10.0 L100.0 0.0');
  assert.equal(sparkPath([5]), '');
  assert.ok(sparkPath([7, 7, 7]).startsWith('M'));             // सपाट line भी बने
  assert.equal(checkPayload(payload()), '');
  assert.match(checkPayload(null), /कोई data नहीं/);
  assert.match(checkPayload(payload({schema: AG_SCHEMA + 1})), /schema/);
});
