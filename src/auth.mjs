import { pbkdf2Sync, randomBytes, randomUUID, timingSafeEqual } from 'node:crypto';

export const SESSION_MS = 12 * 60 * 60 * 1000;
export const PIN_LENGTH = 6;

export function hashPin(pin, salt) {
  return pbkdf2Sync(pin, salt, 100000, 32, 'sha256').toString('hex');
}

export function newSalt() {
  return randomBytes(16).toString('hex');
}

export function pinOk(pin) {
  return typeof pin === 'string' && new RegExp(`^\\d{${PIN_LENGTH}}$`).test(pin);
}

export function sameHash(left, right) {
  const a = Buffer.from(String(left));
  const b = Buffer.from(String(right));
  return a.length === b.length && timingSafeEqual(a, b);
}

export function newSessionId() {
  return randomUUID();
}

export function sessionExpiry(now = Date.now()) {
  return now + SESSION_MS;
}
