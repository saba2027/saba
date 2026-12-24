import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ADMIN_EMAIL,
  appendBoundedUnique,
  countryCodeToFlag,
  detectDeviceType,
  generateSessionId,
  getCountryDisplayName,
  isVerifiedGoogleAdmin,
  normalizePreferredLang,
} from './analyticsLogic.ts';

test('isVerifiedGoogleAdmin permits only verified Google sign-in matching official admin email', () => {
  assert.equal(isVerifiedGoogleAdmin(ADMIN_EMAIL, true, 'google.com'), true);
  assert.equal(isVerifiedGoogleAdmin('IPSF.CGA@GMAIL.COM', true, 'google.com'), true);
  assert.equal(isVerifiedGoogleAdmin(ADMIN_EMAIL, false, 'google.com'), false);
  assert.equal(isVerifiedGoogleAdmin(ADMIN_EMAIL, true, 'apple.com'), false);
  assert.equal(isVerifiedGoogleAdmin('other@example.com', true, 'google.com'), false);
  assert.equal(isVerifiedGoogleAdmin(null, true, 'google.com'), false);
});

test('detectDeviceType classifies mobile, tablet, and desktop breakpoints', () => {
  assert.equal(detectDeviceType(390), 'mobile');
  assert.equal(detectDeviceType(768), 'tablet');
  assert.equal(detectDeviceType(1440), 'desktop');
});

test('countryCodeToFlag and getCountryDisplayName handle known and unknown codes transparently', () => {
  assert.equal(countryCodeToFlag('ZZ'), '🌐');
  assert.equal(countryCodeToFlag('invalid'), '🌐');
  assert.equal(countryCodeToFlag('SA'), '🇸🇦');
  assert.equal(getCountryDisplayName('ZZ'), 'غير محدد (اتصال محلي أو مباشر)');
  assert.ok(getCountryDisplayName('SA').length >= 2);
});

test('appendBoundedUnique deduplicates and respects max length', () => {
  const res = appendBoundedUnique(['/', '/about', '/privacy'], '/about', 3);
  assert.deepEqual(res, ['/', '/privacy', '/about']);

  const overflow = appendBoundedUnique(['/1', '/2', '/3'], '/4', 3);
  assert.deepEqual(overflow, ['/2', '/3', '/4']);
});

test('generateSessionId returns valid Firestore-safe ID and normalizePreferredLang clamps input', () => {
  const id = generateSessionId();
  assert.match(id, /^[a-zA-Z0-9_\-]{8,64}$/);
  assert.equal(normalizePreferredLang('ar-YE'), 'ar-ye');
  assert.equal(normalizePreferredLang(''), 'ar');
});
