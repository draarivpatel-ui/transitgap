import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { serve } from './serve.mjs';

const index = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const app = await readFile(new URL('../src/app.js', import.meta.url), 'utf8');
const css = await readFile(new URL('../style.css', import.meta.url), 'utf8');
const sw = await readFile(new URL('../sw.js', import.meta.url), 'utf8');

test('the favicon embeds the local SVG without a network request', async () => {
  const icon = index.match(/<link\b[^>]*\brel="icon"[^>]*>/)?.[0];
  assert.ok(icon);
  const href = icon.match(/\bhref="([^"]+)"/)?.[1];
  assert.match(href, /^data:image\/svg\+xml,/);
  assert.equal(decodeURIComponent(href.slice(href.indexOf(',') + 1)),
    (await readFile(new URL('../mark.svg', import.meta.url), 'utf8')).trim());
});

test('the meta CSP permits the inline icon without unsupported frame-ancestors', () => {
  const policy = index.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)"/)?.[1];
  assert.ok(policy);
  assert.doesNotMatch(policy, /(?:^|;)\s*frame-ancestors\b/i);
  assert.match(policy, /(?:^|;)\s*img-src 'self' data:(?:;|$)/);
  assert.match(policy, /(?:^|;)\s*script-src 'self'(?:;|$)/);
});

test('the HTTP CSP allows the inline icon and retains anti-framing protection', async t => {
  const server = await serve();
  t.after(() => new Promise(resolve => server.close(resolve)));
  const response = await fetch(`http://127.0.0.1:${server.address().port}/transitgap/`);
  assert.equal(response.status, 200);
  const policy = response.headers.get('content-security-policy');
  assert.match(policy, /(?:^|;)\s*img-src 'self' data:(?:;|$)/);
  assert.match(policy, /(?:^|;)\s*frame-ancestors 'none'(?:;|$)/);
  assert.equal(await response.text(), index);
});

test('the judge demo is a non-submit button with a polite text-only proof', () => {
  const button = index.match(/<button\b[^>]*\bid="run-judge-demo"[^>]*>/)?.[0];
  const proof = index.match(/<div\b[^>]*\bid="judge-proof"[^>]*>/)?.[0];
  assert.ok(button);
  assert.ok(proof);
  assert.match(button, /\btype="button"/);
  assert.match(button, /\baria-controls="judge-proof"/);
  assert.match(proof, /\brole="status"/);
  assert.match(proof, /\baria-live="polite"/);
  const start = app.indexOf('function setJudgeText(');
  const end = app.indexOf('function renderLayers(', start);
  assert.ok(start >= 0 && end > start);
  const demo = app.slice(start, end);
  assert.match(demo, /\$\(id\)\.textContent = text;/);
  assert.doesNotMatch(demo, /\b(?:innerHTML|outerHTML|insertAdjacentHTML)\b/);
});

test('mobile-sized controls keep a 44px target contract', () => {
  assert.match(css, /button, select, input\[type="time"\], input\[type="text"\], input\[type="number"\] \{\s*min-height: 44px; min-width: 44px;/);
  assert.match(css, /nav a \{[^}]*min-height: 44px; min-width: 44px;/);
  assert.match(css, /\.segmented button \{[^}]*min-height: 44px; min-width: 44px;/);
  assert.match(css, /\.preset-row button \{[^}]*min-height: 44px; min-width: 44px;/);
  assert.match(css, /\.coop-actions button \{[^}]*min-height: 44px; min-width: 44px;/);
  assert.match(css, /\.row-pick \{[^}]*min-height: 44px; min-width: 44px;/);
  assert.match(css, /input\[type="range"\] \{ min-height: 44px; \}/);
  assert.match(css, /\.route-row input \{[^}]*min-height: 44px;/);
  assert.match(css, /\.shade-options label \{[^}]*min-height: 44px;/);
});

test('textual form controls use a WCAG non-text contrast border', () => {
  assert.match(css, /border: 1px solid #6f7c70; background: var\(--white\);/);
  assert.doesNotMatch(css, /border: 1px solid #a0ad9f/);
  assert.match(css, /\.row-pick \{[^}]*border-bottom: 1px solid #6f7c70/);
  assert.match(css, /\.verify-label \{[^}]*border: 1px solid #6f7c70/);
  assert.match(css, /#policy-file, #audit-file \{[^}]*clip-path: inset\(50%\)/);
  assert.match(css, /\.zi0 \{ fill: #fffcf3; \}/);
  assert.doesNotMatch(css, /\.zi0, \.zi1 \{ fill: #fffcf3; \}/);
});

test('the offline shell version advances with the control stylesheet', () => {
  assert.ok(sw.includes("const VERSION = `${PREFIX}v11`;"));
});
