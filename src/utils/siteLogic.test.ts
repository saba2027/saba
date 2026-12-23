import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildMailtoUrl,
  formatContactMessageBody,
  isSafeExternalUrl,
  normalizeRoutePath,
  parseThemePreference,
  resolveTheme,
  validateContactForm,
} from './siteLogic';

test('normalizeRoutePath resolves all supported paths and falls back to /', () => {
  assert.equal(normalizeRoutePath('/'), '/');
  assert.equal(normalizeRoutePath('/about/'), '/about');
  assert.equal(normalizeRoutePath('/privacy?ref=footer'), '/privacy');
  assert.equal(normalizeRoutePath('/terms#charter'), '/terms');
  assert.equal(normalizeRoutePath('/delete-account'), '/delete-account');
  assert.equal(normalizeRoutePath('/contact'), '/contact');
  assert.equal(normalizeRoutePath('/unknown-route'), '/');
});

test('theme preference parsing and resolution behave deterministically', () => {
  assert.equal(parseThemePreference('dark'), 'dark');
  assert.equal(parseThemePreference('light'), 'light');
  assert.equal(parseThemePreference('system'), 'system');
  assert.equal(parseThemePreference('invalid'), 'system');
  assert.equal(parseThemePreference(null), 'system');

  assert.equal(resolveTheme('dark', false), 'dark');
  assert.equal(resolveTheme('light', true), 'light');
  assert.equal(resolveTheme('system', true), 'dark');
  assert.equal(resolveTheme('system', false), 'light');
});

test('validateContactForm rejects empty or invalid inputs and accepts valid data', () => {
  const emptyErrors = validateContactForm({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  assert.ok(emptyErrors.name);
  assert.ok(emptyErrors.email);
  assert.ok(emptyErrors.subject);
  assert.ok(emptyErrors.message);

  const badEmailErrors = validateContactForm({
    name: 'سالم',
    email: 'not-an-email',
    subject: 'استفسار',
    message: 'أرغب في الاستفسار عن ميزة الغرف الصوتية والصفوف الدراسية.',
  });
  assert.equal(badEmailErrors.name, undefined);
  assert.ok(badEmailErrors.email);
  assert.equal(badEmailErrors.subject, undefined);
  assert.equal(badEmailErrors.message, undefined);

  const validErrors = validateContactForm({
    name: 'خالد الحميري',
    email: 'khaled@example.com',
    subject: 'دعم فني في التطبيق',
    message: 'السلام عليكم، أواجه استفساراً حول إعدادات الإشعارات.',
  });
  assert.deepEqual(validErrors, {});
});

test('buildMailtoUrl encodes Arabic subject and formatted body safely', () => {
  const body = formatContactMessageBody({
    name: 'أروى',
    email: 'arwa@example.com',
    subject: 'استفسار',
    message: 'مرحباً بفريق شركة سبأ.',
  });
  const url = buildMailtoUrl('ipsf.cga@gmail.com', 'استفسار عام', body);
  assert.ok(url.startsWith('mailto:ipsf.cga@gmail.com?subject='));
  assert.ok(url.includes(encodeURIComponent('استفسار عام')));
  assert.ok(url.includes(encodeURIComponent('arwa@example.com')));
});

test('isSafeExternalUrl allows only http and https URLs', () => {
  assert.equal(isSafeExternalUrl('https://example.com/app'), true);
  assert.equal(isSafeExternalUrl('http://example.com'), true);
  assert.equal(isSafeExternalUrl('javascript:alert(1)'), false);
  assert.equal(isSafeExternalUrl(''), false);
  assert.equal(isSafeExternalUrl(undefined), false);
});
