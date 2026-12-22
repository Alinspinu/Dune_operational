import assert from 'node:assert/strict';
import test from 'node:test';
import { hashPin, pinOk, sameHash, sessionExpiry, SESSION_MS } from './auth.mjs';

test('PIN-ul are 6 cifre', () => {
  assert.equal(pinOk('123456'), true);
  assert.equal(pinOk('1234'), false);
  assert.equal(pinOk('12345a'), false);
});

test('hash-ul PIN se potrivește doar cu același PIN', () => {
  const salt = 'sare';
  assert.equal(sameHash(hashPin('123456', salt), hashPin('123456', salt)), true);
  assert.equal(sameHash(hashPin('123456', salt), hashPin('654321', salt)), false);
});

test('sesiunea expiră după 12 ore', () => {
  assert.equal(sessionExpiry(1000), 1000 + SESSION_MS);
});
