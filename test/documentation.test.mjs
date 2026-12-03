import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const read = name => readFile(new URL(name, root), 'utf8');

test('user-facing digest terminology does not call hash-only exports signatures', async () => {
  const signedClaim = /\bsigned\s+(?:brief|audit|impact|json|exports?|policy)\b|\bsigns\s+the\s+same\s+way\b/i;
  for (const name of ['README.md', 'PRODUCT.md', 'DESIGN.md', 'index.html', 'video/narration.txt',
    'src/app.js', 'src/audit.js', 'src/coop.js', 'src/policy.js', 'src/selftest.js']) {
    const text = await read(name);
    assert.doesNotMatch(text, signedClaim, name);
  }
});

test('digest documentation discloses recomputation and authorship limits', async () => {
  const readme = await read('README.md');
  assert.match(readme, /not a signature or proof of authorship/);
  assert.match(readme, /recompute the digest/);
  assert.match(readme, /cannot authenticate who wrote the file/);
  assert.match(readme, /uses the same digest check/);
});

test('host sanitization wording matches the plain-text behavior', async () => {
  const readme = await read('README.md');
  assert.match(readme, /converted to plain text before it reaches the brief/);
  assert.match(readme, /complete HTML-style tags, control characters and Markdown punctuation are removed/);
  assert.doesNotMatch(readme, /stripped of markup before it reaches the brief/);
});

test('release evidence checklist names every verification gate and the browser fallback', async () => {
  const readme = await read('README.md');
  for (const required of ['exact commit SHA', 'Node version', 'Chrome or Chromium version', 'npm test',
    'npm run benchmark', 'npm run test:browser', 'BROWSER_NOT_RUN']) {
    assert.ok(readme.includes(required), required);
  }
  assert.match(readme, /static source contract is not browser evidence/);
});

test('public prose keeps the no-dash writing contract', async () => {
  for (const name of ['README.md', 'PRODUCT.md', 'DESIGN.md', 'index.html', 'video/narration.txt']) {
    assert.doesNotMatch(await read(name), /[\u2013\u2014]/, name);
  }
});
