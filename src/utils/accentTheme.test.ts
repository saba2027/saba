import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ACCENT_PALETTES,
  getNextAccentPalette,
  parseAccentPalette,
} from './accentTheme';

test('parseAccentPalette defaults to gold and validates known palette ids', () => {
  assert.equal(parseAccentPalette(null), 'gold');
  assert.equal(parseAccentPalette(undefined), 'gold');
  assert.equal(parseAccentPalette('invalid'), 'gold');
  assert.equal(parseAccentPalette('gold'), 'gold');
  assert.equal(parseAccentPalette('emerald'), 'emerald');
  assert.equal(parseAccentPalette('neoBlue'), 'neoBlue');
});

test('getNextAccentPalette cycles cleanly through all three palettes', () => {
  assert.equal(ACCENT_PALETTES.length, 3);
  assert.equal(getNextAccentPalette('gold'), 'emerald');
  assert.equal(getNextAccentPalette('emerald'), 'neoBlue');
  assert.equal(getNextAccentPalette('neoBlue'), 'gold');
});
