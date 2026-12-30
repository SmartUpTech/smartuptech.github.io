// The Kundli against independent sources: Swiss Ephemeris (Moshier, Lahiri) and JPL Horizons for 1 Jan 2000, 12:00 IST.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../src/engine/kundli.ts';

const birth: K.Birth = { year: 2000, month: 1, day: 1, hour: 12, minute: 0, tz: 'Asia/Kolkata', lat: 28.6139, lon: 77.209 };
const day = (ms: number) => new Date(ms + 19_800_000).toISOString().slice(0, 10);

test('Moon longitude is within 0.5 arcsecond of Swiss Ephemeris and JPL', () => {
  const c = K.calculateChart(birth);
  assert.ok(Math.abs(c.positions[1] - 196.71169) < 0.5 / 3600 + 0.00005, String(c.positions[1]));
});
test('dasha boundaries fall on the dates the independent sources give', () => {
  const c = K.calculateChart(birth), p = K.dashaPeriods(c.positions[1], c.millis);
  const ends = Object.fromEntries(p.map((d) => [d.lord, day(d.end)]));
  assert.equal(ends[7], '2004-06-09'); assert.equal(ends[4], '2020-06-09'); assert.equal(ends[6], '2039-06-10'); assert.equal(ends[3], '2056-06-09');
});
test('Ashtakoota: same Moon and pada scores Nadi and Bhakoot nothing; the maximum is 36', () => {
  const m = K.moonOf(196.7), r = K.match(m, m);
  assert.equal(r.points[7], 0); assert.equal(r.points[6], 0); assert.equal(K.KOOTA_MAX.reduce((a, b) => a + b, 0), 36);
});
