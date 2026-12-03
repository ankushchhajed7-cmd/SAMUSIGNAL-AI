import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {fingerprint, encryptPw, validate, buildAcc, groups, accState, vpsHealth, DEF_CFG} from '../src/copyrules.js';

test('password: app ka taala VPS (Node) khol sakta hai + chaabi ki pehchaan same', async () => {
  const {privateKey, publicKey} = crypto.generateKeyPairSync('rsa', {modulusLength: 2048});
  const j = publicKey.export({format: 'jwk'});
  const enc = await encryptPw({n: j.n, e: j.e}, 'Pa$$wörd 123');
  const pw = crypto.privateDecrypt({key: privateKey, padding: crypto.constants.RSA_PKCS1_OAEP_PADDING, oaepHash: 'sha256'}, Buffer.from(enc, 'base64')).toString('utf8');
  assert.equal(pw, 'Pa$$wörd 123');
  // Copy Manager (rules.mjs) wala tareeka
  const h = crypto.createHash('sha256').update(j.n, 'utf8').digest('hex').slice(0, 16).toUpperCase().match(/.{4}/g).join('-');
  assert.equal(await fingerprint(j.n), h);
});

test('validate: master pehle, slave ko master chahiye', () => {
  const acc = {};
  assert.deepEqual(validate({role: 'M', login: '14', server: 'Ex', password: 'x'}, acc, false), []);
  acc['14'] = {login: '14', role: 'M', server: 'Ex'};
  assert.ok(validate({role: 'M', login: '14', server: 'Ex', password: 'x'}, acc, false).length);         // pehle se hai
  assert.ok(validate({role: 'S', login: '15', server: 'Ex', password: 'x', cfg: DEF_CFG}, acc, false).length); // master nahi chuna
  assert.deepEqual(validate({role: 'S', login: '15', server: 'Ex', password: 'x', master: '14', cfg: DEF_CFG}, acc, false), []);
  assert.ok(validate({role: 'S', login: '14x', server: 'Ex', password: 'x', master: '14', cfg: DEF_CFG}, acc, false).length);
  assert.ok(validate({role: 'S', login: '16', server: 'Ex', password: 'x', master: '14', cfg: {...DEF_CFG, symMode: 'ALLOW', symList: ''}}, acc, false).length);
  acc['15'] = {login: '15', role: 'S', master: '14'};
  assert.ok(validate({role: 'S', login: '14', server: 'Ex', master: '15', cfg: DEF_CFG}, acc, true).length);   // master ko slave nahi bana sakte jab slave lage hon
  assert.deepEqual(validate({role: 'S', login: '15', server: 'Ex', password: '', master: '14', cfg: DEF_CFG}, acc, true), []); // edit: password khaali chalega
});

test('buildAcc: edit me purana password (enc) rehta hai, slave cfg numbers', () => {
  const old = {enc: 'OLD', cmd: 'CLOSEALL', cmdId: 5};
  const a = buildAcc({role: 'S', login: ' 15 ', server: 'Ex ', master: '14', cfg: {...DEF_CFG, lotMode: 'MULT', mult: '0.5', symList: 'xauusd'}}, '', old);
  assert.equal(a.login, '15'); assert.equal(a.enc, 'OLD'); assert.equal(a.cfg.mult, 0.5); assert.equal(a.cfg.symList, 'XAUUSD'); assert.equal(a.cmdId, 5);
  const m = buildAcc({role: 'M', login: '14', server: 'Ex'}, 'NEW');
  assert.equal(m.enc, 'NEW'); assert.equal(m.cfg, undefined);
});

test('groups + haal', () => {
  const acc = {'14': {login: '14', role: 'M'}, '15': {login: '15', role: 'S', master: '14'}, '16': {login: '16', role: 'S', master: '99'}};
  const g = groups(acc);
  assert.equal(g.masters[0].slaves[0].login, '15'); assert.equal(g.orphans[0].login, '16');
  const now = Date.now();
  assert.equal(vpsHealth(null, now).ok, false);
  assert.equal(vpsHealth({at: now - 200e3, ea: true}, now).ok, false);
  assert.equal(vpsHealth({at: now, ea: true}, now).txt, 'VPS LIVE');
  assert.equal(accState(acc['15'], null, null, now).k, 'WAIT');
  assert.equal(accState(acc['15'], null, {run: true, since: now - 300e3}, now).k, 'LOGIN');
  assert.equal(accState(acc['15'], {login: 15, age: 1, on: true, algo: true, src: {ok: true}}, {run: true}, now).k, 'LIVE');
  assert.equal(accState(acc['15'], {login: 15, age: 1, on: true, algo: true, src: {ok: false}}, {run: true}, now).k, 'NOSRC');
  assert.equal(accState(acc['14'], {login: 14, age: 2, conn: true}, {run: true}, now).k, 'LIVE');
  assert.equal(accState(acc['14'], {login: 77, age: 2, conn: true}, {run: true}, now).k, 'ERR');
});

test('Edit me account number badla: purane ki jagah naya, slave naye master par', async () => {
  const {replacePlan} = await import('../src/copyrules.js');
  const acc = {'1546': {login: '1546', role: 'M'}, '7008': {login: '7008', role: 'S', master: '1546'}, '9': {login: '9', role: 'M'}};
  assert.deepEqual(validate({role: 'M', login: '2222', origLogin: '1546', server: 'Ex', password: ''}, acc, true), ['नए अकाउंट का Password डालें']);
  assert.deepEqual(validate({role: 'M', login: '2222', origLogin: '1546', server: 'Ex', password: 'x'}, acc, true), []);
  assert.ok(validate({role: 'M', login: '9', origLogin: '1546', server: 'Ex', password: 'x'}, acc, true).length);   // pehle se hai
  const a = buildAcc({role: 'M', login: '2222', server: 'Ex'}, 'ENC');
  const u = replacePlan(acc, '1546', a);
  assert.equal(u['acc/2222'].enc, 'ENC'); assert.equal(u['acc/1546'], null); assert.equal(u['st/1546'], null); assert.equal(u['acc/7008/master'], '2222');
  assert.equal(u['acc/9/master'], undefined);
});
