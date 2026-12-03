import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const source = await readFile(new URL('../sw.js', import.meta.url), 'utf8');
const SCOPE = 'https://transitgap.example/transitgap/';

function makeHarness() {
  const listeners = new Map();
  const stores = new Map();
  const fetches = [];
  let skipWaitingCalls = 0;
  let claimCalls = 0;
  const self = {
    registration: { scope: SCOPE },
    addEventListener(type, fn) { listeners.set(type, fn); },
    skipWaiting: async () => { skipWaitingCalls++; },
    clients: { claim: async () => { claimCalls++; } }
  };
  const caches = {
    open: async name => {
      if (!stores.has(name)) stores.set(name, new Map());
      const store = stores.get(name);
      return {
        addAll: async requests => {
          for (const request of requests) store.set(request.url, { type: 'cache', url: request.url });
        },
        match: async input => store.get(typeof input === 'string' ? input : input.url)
      };
    },
    keys: async () => [...stores.keys()],
    delete: async name => stores.delete(name)
  };
  const context = vm.createContext({
    self, caches, URL, Request,
    fetch: async request => {
      fetches.push(request.url);
      return { type: 'network', url: request.url };
    }
  });
  vm.runInContext(source, context);

  async function emit(type, event = {}) {
    const waits = [];
    const full = {
      ...event,
      waitUntil(promise) { waits.push(Promise.resolve(promise)); },
      respondWith(promise) { full.responsePromise = Promise.resolve(promise); }
    };
    listeners.get(type)?.(full);
    await Promise.all(waits);
    return full;
  }
  return { emit, stores, fetches, counts: () => ({ skipWaitingCalls, claimCalls }) };
}

test('install precaches the application shell and activation removes only older TransitGap caches', async () => {
  const harness = makeHarness();
  await harness.emit('install');
  const current = [...harness.stores.keys()].find(name => name.startsWith('transitgap-'));
  assert.ok(current, 'install opens the current TransitGap cache');
  const cache = harness.stores.get(current);
  for (const path of ['./', 'index.html', 'style.css', 'src/app.js', 'src/coop.js']) {
    assert.ok(cache.has(new URL(path, SCOPE).href), path);
  }
  assert.deepEqual(harness.counts(), { skipWaitingCalls: 1, claimCalls: 0 });

  harness.stores.set('transitgap-v7', new Map());
  harness.stores.set('transitgap-test-old', new Map());
  harness.stores.set('other-app-v1', new Map());
  await harness.emit('activate');
  assert.deepEqual([...harness.stores.keys()].sort(), [current, 'other-app-v1'].sort());
  assert.deepEqual(harness.counts(), { skipWaitingCalls: 1, claimCalls: 1 });
});

test('fetch is cache-first for shell files, network-backed on a cache miss, and scoped', async () => {
  const harness = makeHarness();
  await harness.emit('install');
  const current = [...harness.stores.keys()][0];
  const indexUrl = new URL('index.html', SCOPE).href;
  const cached = await harness.emit('fetch', { request: new Request(indexUrl) });
  assert.equal((await cached.responsePromise).type, 'cache');
  assert.deepEqual(harness.fetches, []);

  const styleUrl = new URL('style.css', SCOPE).href;
  harness.stores.get(current).delete(styleUrl);
  const missing = await harness.emit('fetch', { request: new Request(styleUrl) });
  assert.equal((await missing.responsePromise).type, 'network');
  assert.deepEqual(harness.fetches, [styleUrl]);

  for (const request of [
    new Request(indexUrl, { method: 'POST' }),
    new Request(new URL('not-in-shell.json', SCOPE).href),
    new Request('https://other.example/transitgap/index.html')
  ]) {
    const ignored = await harness.emit('fetch', { request });
    assert.equal(ignored.responsePromise, undefined);
  }
  assert.deepEqual(harness.fetches, [styleUrl]);
});
