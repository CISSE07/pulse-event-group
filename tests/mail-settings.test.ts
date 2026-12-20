import test from 'node:test';
import assert from 'node:assert/strict';
import { parseSender } from '../src/server/mail-settings';
import { InputError } from '../src/modules/agency/records';

test('valide une identité unique pour les deux e-mails de devis', () => {
  const form = new FormData();
  form.set('name', ' Équipe Pulse ');
  form.set('address', 'contact+devis@example.fr');
  assert.deepEqual(parseSender(form), { name: 'Équipe Pulse', address: 'contact+devis@example.fr' });
  form.set('name', 'Pulse\r\nBcc: autre@example.fr');
  assert.throws(() => parseSender(form), InputError);
  form.set('name', 'Pulse');
  for (const address of ['a@b.fr,c@d.fr', 'a@b', 'a..b@example.fr', 'a@b.fr\nBcc: x@y.fr', '']) {
    form.set('address', address);
    assert.throws(() => parseSender(form), InputError);
  }
});
