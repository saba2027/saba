import test from 'node:test';
import assert from 'node:assert/strict';
import { getSoundRecipe, parseSoundPreference, type UiSoundKind } from './uiSounds';

test('parseSoundPreference defaults to off and accepts only explicit true values', () => {
  assert.equal(parseSoundPreference(null), false);
  assert.equal(parseSoundPreference(undefined), false);
  assert.equal(parseSoundPreference(''), false);
  assert.equal(parseSoundPreference('false'), false);
  assert.equal(parseSoundPreference('0'), false);
  assert.equal(parseSoundPreference('true'), true);
  assert.equal(parseSoundPreference('1'), true);
});

test('getSoundRecipe returns subtle, bounded acoustic steps for every UI sound kind', () => {
  const kinds: UiSoundKind[] = ['hover', 'nav', 'tab', 'reaction', 'launch', 'toggleOn'];
  for (const kind of kinds) {
    const steps = getSoundRecipe(kind);
    assert.ok(steps.length >= 1, `Expected at least one tone step for ${kind}`);
    for (const step of steps) {
      assert.ok(step.frequency >= 200 && step.frequency <= 2200);
      assert.ok(step.duration > 0 && step.duration <= 0.35);
      assert.ok(step.gain > 0 && step.gain <= 0.05, `Gain too loud for ${kind}`);
    }
  }
});
