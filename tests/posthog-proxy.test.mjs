import test from 'node:test';
import assert from 'node:assert/strict';
import { onRequest } from '../functions/_middleware.js';

function proxyHarness(t, fetchImpl) {
  const upstreamCalls = [];
  const pending = [];
  t.mock.method(globalThis, 'fetch', async (url, options = {}) => {
    upstreamCalls.push({ url: String(url), options });
    if (fetchImpl) return fetchImpl(url, options);
    return new Response('ok', { status: 200, headers: { 'content-type': 'application/json' } });
  });

  let dbUsed = false;
  const db = {
    prepare() {
      dbUsed = true;
      throw new Error('D1 should not be called for PostHog proxy requests');
    },
  };

  async function send(path, { method = 'GET', headers = {}, body } = {}) {
    const request = new Request(`https://charliexue.com${path}`, {
      method,
      headers,
      body,
    });
    let nextCalls = 0;
    const response = await onRequest({
      request,
      env: {
        VISITOR_LOG: db,
        DISCORD_WEBHOOK_URL: 'https://discord.invalid/firehose',
        DISCORD_SIGNAL_WEBHOOK_URL: 'https://discord.invalid/signal',
        SESSION_SALT: 'salt',
      },
      next: () => {
        nextCalls++;
        return new Response('static');
      },
      waitUntil: (promise) => pending.push(promise),
    });
    await Promise.all(pending);
    return { response, nextCalls };
  }

  return { upstreamCalls, send, get dbUsed() { return dbUsed; } };
}

test('routes /_t/static/* and /_t/array/* to us-assets.i.posthog.com without logging visits', async (t) => {
  const h = proxyHarness(t);
  const res1 = await h.send('/_t/static/array.js');
  const res2 = await h.send('/_t/array/phc_test/config.js?v=1');

  assert.equal(res1.response.status, 200);
  assert.equal(res1.nextCalls, 0);
  assert.equal(res2.nextCalls, 0);
  assert.equal(h.dbUsed, false);
  assert.equal(h.upstreamCalls.length, 2);
  assert.equal(h.upstreamCalls[0].url, 'https://us-assets.i.posthog.com/static/array.js');
  assert.equal(h.upstreamCalls[1].url, 'https://us-assets.i.posthog.com/array/phc_test/config.js?v=1');
});

test('routes event ingestion POSTs to us.i.posthog.com with real IP and sanitized headers', async (t) => {
  const h = proxyHarness(t);
  const payload = JSON.stringify({ event: 'command_executed' });
  const { response, nextCalls } = await h.send('/_t/e/?ip=1&_=123', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'cf-connecting-ip': '203.0.113.42',
      cookie: 'session=secret',
      authorization: 'Bearer phc_validtoken123',
      'user-agent': 'Mozilla/5.0',
    },
    body: payload,
  });

  assert.equal(response.status, 200);
  assert.equal(nextCalls, 0);
  assert.equal(h.dbUsed, false);
  assert.equal(h.upstreamCalls.length, 1);

  const call = h.upstreamCalls[0];
  assert.equal(call.url, 'https://us.i.posthog.com/e/?ip=1&_=123');
  assert.equal(call.options.method, 'POST');
  assert.equal(call.options.headers.get('x-forwarded-for'), '203.0.113.42');
  assert.equal(call.options.headers.get('cookie'), null);
  assert.equal(call.options.headers.get('host'), null);
  assert.equal(call.options.headers.get('authorization'), 'Bearer phc_validtoken123');
  assert.equal(new TextDecoder().decode(call.options.body), payload);
});

test('strips non-PostHog Authorization headers before forwarding', async (t) => {
  const h = proxyHarness(t);
  await h.send('/_t/flags/?v=2', {
    method: 'POST',
    headers: {
      authorization: 'Basic dXNlcjpwYXNz',
    },
    body: '{}',
  });

  assert.equal(h.upstreamCalls.length, 1);
  assert.equal(h.upstreamCalls[0].options.headers.get('authorization'), null);
});
