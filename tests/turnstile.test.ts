import test from 'node:test';
import assert from 'node:assert/strict';
import { turnstileConfig, verifyTurnstile } from '../src/server/security/turnstile';

test('vérifie le jeton Turnstile de la connexion', async (t) => {
  const { TURNSTILE_SITE_KEY: site, TURNSTILE_SECRET_KEY: secret } = process.env;
  t.after(() => {
    for (const [name, value] of Object.entries({ TURNSTILE_SITE_KEY: site, TURNSTILE_SECRET_KEY: secret })) {
      if (value === undefined) delete process.env[name]; else process.env[name] = value;
    }
  });
  let reply: object = { success: true };
  const call = t.mock.method(globalThis, 'fetch', async () => Response.json(reply));

  process.env.TURNSTILE_SITE_KEY = process.env.TURNSTILE_SECRET_KEY = '';
  assert.equal(await verifyTurnstile(null), true);

  process.env.TURNSTILE_SITE_KEY = 'site';
  assert.equal(turnstileConfig().valid, false);
  await assert.rejects(verifyTurnstile('jeton'));

  process.env.TURNSTILE_SECRET_KEY = 'secret';
  for (const token of [null, '', 'x'.repeat(2049)]) assert.equal(await verifyTurnstile(token), false);
  assert.equal(call.mock.callCount(), 0);

  assert.equal(await verifyTurnstile('jeton'), true);
  const [, init] = call.mock.calls[0].arguments as unknown as [string, RequestInit];
  assert.equal(String(init.body), 'secret=secret&response=jeton');

  reply = { success: false, 'error-codes': ['timeout-or-duplicate'] };
  assert.equal(await verifyTurnstile('jeton'), false);
  reply = { success: false, 'error-codes': ['invalid-input-secret'] };
  await assert.rejects(verifyTurnstile('jeton'));
});
