import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanCode, describeLinkResult } from '../src/frontend/linkResult.js';

test('a 200 with linked:true is a success', () => {
  const r = describeLinkResult({ status: 200, body: JSON.stringify({ linked: true }) });
  assert.equal(r.ok, true);
});

test('a refusal shows the message SchemaBounce sent', () => {
  const r = describeLinkResult({ status: 400, body: { error: 'invalid_code', message: 'That link code is not valid or has expired.' } });
  assert.equal(r.ok, false);
  assert.match(r.message, /not valid or has expired/);
});

test('an unreadable response falls back to a plain message', () => {
  assert.equal(describeLinkResult(undefined).ok, false);
  assert.equal(describeLinkResult({ status: 502, body: '<html>' }).ok, false);
});

test('cleanCode keeps only what a code can contain', () => {
  assert.equal(cleanCode(' sb-ab12 <script> '), 'SB-AB12SCRIPT');
  assert.equal(cleanCode(null), '');
});
