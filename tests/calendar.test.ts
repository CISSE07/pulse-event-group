import test from 'node:test';
import assert from 'node:assert/strict';
import { dayRange, validDay } from '../src/modules/agency/dates';
import { GET } from '../src/app/api/disponibilites/route';

test('blocage inclusif par jour civil, y compris les changements d’heure et d’année', () => {
  assert.deepEqual(dayRange('2027-03-28','2027-03-28'),['2027-03-28']);
  assert.deepEqual(dayRange('2027-10-30','2027-11-01'),['2027-10-30','2027-10-31','2027-11-01']);
  assert.deepEqual(dayRange('2027-12-31','2028-01-01'),['2027-12-31','2028-01-01']);
  assert.equal(dayRange('2028-01-01','2028-12-31').length,366);
});

test('refuse les dates impossibles, périodes inversées ou trop longues', async () => {
  assert.ok(validDay('2028-02-29'));
  assert.deepEqual(dayRange('2027-02-29','2027-03-01'),[]);
  assert.deepEqual(dayRange('2027-01-02','2027-01-01'),[]);
  assert.deepEqual(dayRange('2028-01-01','2029-01-01'),[]);
  assert.equal((await GET(new Request('https://site.example/api/disponibilites?debut=2027-04-31'))).status,400);
});
