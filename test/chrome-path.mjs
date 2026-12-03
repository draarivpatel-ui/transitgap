import { existsSync } from 'node:fs';

export const SYSTEM_CHROME_PATHS = Object.freeze([
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/opt/google/chrome/chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/google-chrome-stable',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser'
]);

export function resolveChromePath(env = process.env, exists = existsSync) {
  if (env.CHROME_PATH) return env.CHROME_PATH;
  return SYSTEM_CHROME_PATHS.find(path => exists(path)) ?? null;
}

export function requireChromePath(env = process.env, exists = existsSync) {
  const selected = resolveChromePath(env, exists);
  if (!selected) {
    throw new Error('Chrome or Chromium not found. Set CHROME_PATH to the browser executable.');
  }
  if (!exists(selected)) {
    throw new Error(`Chrome or Chromium not found at CHROME_PATH ${selected}.`);
  }
  return selected;
}
