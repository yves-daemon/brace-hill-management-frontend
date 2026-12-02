import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveTheme } from '../src/shared/model/themePreference.js';

test('an explicit mode is respected', () => {
    assert.equal(resolveTheme('light'), 'light');
    assert.equal(resolveTheme('dark'), 'dark');
});
test('unset or invalid preferences default to light mode', () => {
    assert.equal(resolveTheme(null), 'light');
    assert.equal(resolveTheme('invalid'), 'light');
});
