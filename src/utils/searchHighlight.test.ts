import test from 'node:test';
import assert from 'node:assert/strict';
import {
  countMatchesInText,
  matchesSearchQuery,
  normalizeSearchText,
  splitHighlightSegments,
} from './searchHighlight';

test('normalizeSearchText removes Arabic diacritics and normalizes alef/ta-marbuta/ya', () => {
  assert.equal(normalizeSearchText('مُلوك سَبَأ'), 'ملوك سبا');
  assert.equal(normalizeSearchText('الخصوصيّة والأمان'), 'الخصوصيه والامان');
  assert.equal(normalizeSearchText('Firebase Auth'), 'firebase auth');
});

test('splitHighlightSegments preserves original Arabic diacritics inside highlighted matches', () => {
  const source = 'تطبيق «مُلوك سَبَأ» يحترم خصوصيتك.';
  const segments = splitHighlightSegments(source, 'ملوك سبا');
  const highlighted = segments.filter((s) => s.highlighted).map((s) => s.text);

  assert.deepEqual(highlighted, ['مُلوك', 'سَبَأ']);
  assert.equal(segments.map((s) => s.text).join(''), source);
});

test('splitHighlightSegments handles empty query and non-matching query cleanly', () => {
  const text = 'سياسة الخصوصية الرسمية';
  assert.deepEqual(splitHighlightSegments(text, '   '), [
    { text, highlighted: false },
  ]);
  assert.deepEqual(splitHighlightSegments(text, 'غير موجود'), [
    { text, highlighted: false },
  ]);
});

test('countMatchesInText and matchesSearchQuery count multi-word and case-insensitive matches', () => {
  const text = 'تخزين البيانات عبر Cloud Firestore و Firebase Authentication لحماية البيانات.';
  assert.equal(matchesSearchQuery(text, 'firestore'), true);
  assert.equal(countMatchesInText(text, 'البيانات'), 2);
  assert.equal(countMatchesInText(text, 'بيانات'), 2);
  assert.equal(countMatchesInText(text, 'البيانات firebase'), 3);
  assert.equal(matchesSearchQuery(text, 'كلمة غير موجودة'), false);
});
