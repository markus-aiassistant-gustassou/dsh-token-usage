import test from 'node:test';
import assert from 'node:assert/strict';
import { Config } from '../lib/config.js';
import { plain, liveProxy } from '../lib/live.js';

test('settings fields are volatile in the host schema and resolve to their current values', () => {
  const parsed = Config({
    timeZone: 'UTC',
    dataDir: '/tmp/usage',
    refreshSeconds: 30,
    remote: {
      enabled: false,
      credential: 'CC_KEY',
      baseURL: 'https://api.example.test',
      timeoutMs: 2000,
      cacheSeconds: 20,
      creditsHistory: false,
      cyclesKept: 5,
    },
    accounts: [{ id: 'cc', displayName: 'CC' }],
  });

  for (const ref of [
    parsed.timeZone,
    parsed.refreshSeconds,
    parsed.remote.enabled,
    parsed.remote.credential,
    parsed.remote.baseURL,
    parsed.remote.timeoutMs,
    parsed.remote.cacheSeconds,
    parsed.remote.creditsHistory,
    parsed.remote.cyclesKept,
  ]) {
    assert.equal(typeof ref?.get, 'function', 'editable settings are volatile references');
  }
  assert.equal(typeof parsed.dataDir, 'string', 'dataDir stays ordinary configuration');
  assert.ok(Array.isArray(parsed.accounts), 'accounts stay ordinary configuration');

  assert.equal(parsed.timeZone.get(), 'UTC');
  assert.equal(parsed.refreshSeconds.get(), 30);
  assert.equal(parsed.remote.enabled.get(), false);
  assert.equal(parsed.remote.credential.get(), 'CC_KEY');
  assert.equal(parsed.remote.baseURL.get(), 'https://api.example.test');
  assert.equal(parsed.remote.timeoutMs.get(), 2000);
  assert.equal(parsed.remote.cacheSeconds.get(), 20);
  assert.equal(parsed.remote.creditsHistory.get(), false);
  assert.equal(parsed.remote.cyclesKept.get(), 5);

  const values = plain(parsed);
  assert.equal(values.timeZone, 'UTC');
  assert.equal(values.dataDir, '/tmp/usage');
  assert.equal(values.refreshSeconds, 30);
  assert.deepEqual(values.remote, {
    enabled: false,
    credential: 'CC_KEY',
    baseURL: 'https://api.example.test',
    timeoutMs: 2000,
    cacheSeconds: 20,
    creditsHistory: false,
    cyclesKept: 5,
  });
  assert.equal(values.accounts.length, 1);
  assert.equal(values.accounts[0].id, 'cc');
  assert.equal(values.accounts[0].displayName, 'CC');
});

test('the schema defaults resolve to plain values', () => {
  assert.deepEqual(plain(Config({})), {
    timeZone: 'America/Sao_Paulo',
    dataDir: '',
    refreshSeconds: 60,
    remote: {
      enabled: true,
      credential: '',
      baseURL: '',
      timeoutMs: 8000,
      cacheSeconds: 60,
      creditsHistory: true,
      cyclesKept: 24,
    },
    accounts: [],
  });
});

test('liveProxy exposes the latest value behind every volatile reference', () => {
  const timeZone = { value: 'UTC', get() { return this.value; } };
  const enabled = { value: true, get() { return this.value; } };
  const config = liveProxy({ timeZone, refreshSeconds: 60, remote: { enabled } });
  assert.equal(config.timeZone, 'UTC');
  assert.equal(config.refreshSeconds, 60);
  assert.equal(config.remote.enabled, true);

  timeZone.value = 'Europe/Lisbon';
  enabled.value = false;
  assert.equal(config.timeZone, 'Europe/Lisbon');
  assert.equal(config.remote.enabled, false);
});
