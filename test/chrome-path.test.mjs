import test from 'node:test';
import assert from 'node:assert/strict';
import { requireChromePath, resolveChromePath, SYSTEM_CHROME_PATHS } from './chrome-path.mjs';

test('explicit CHROME_PATH wins outside the fixed candidates', () => {
  const custom = '/tmp/chrome-linux64/chrome';
  assert.equal(resolveChromePath({ CHROME_PATH: custom }, () => false), custom);
  assert.equal(requireChromePath({ CHROME_PATH: custom }, path => path === custom), custom);
});

test('macOS Chrome remains the first fixed candidate', () => {
  assert.equal(SYSTEM_CHROME_PATHS[0], '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome');
  assert.equal(requireChromePath({}, path => path === SYSTEM_CHROME_PATHS[0]), SYSTEM_CHROME_PATHS[0]);
});

test('first existing Linux browser is selected without an override', () => {
  const existing = new Set(['/usr/bin/google-chrome-stable', '/usr/bin/chromium']);
  assert.equal(resolveChromePath({}, path => existing.has(path)), '/usr/bin/google-chrome-stable');
});

test('missing CHROME_PATH is reported as an override problem', () => {
  assert.throws(
    () => requireChromePath({ CHROME_PATH: '/missing/chrome' }, () => false),
    /CHROME_PATH \/missing\/chrome/
  );
});

test('missing browser asks for CHROME_PATH', () => {
  assert.equal(resolveChromePath({}, () => false), null);
  assert.throws(() => requireChromePath({}, () => false), /Set CHROME_PATH/);
});
