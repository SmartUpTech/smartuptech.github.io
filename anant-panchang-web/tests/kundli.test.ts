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

test('birth extras of 1 Jan 2000 12:00 IST, New Delhi', () => {
  const b = { year: 2000, month: 1, day: 1, hour: 12, minute: 0, tz: 'Asia/Kolkata', lat: 28.6139, lon: 77.209 };
  const c = K.calculateChart(b), x = K.birthExtras(b, c, false);
  assert.equal(x.vikram, 2056); assert.equal(x.shaka, 1921);
  assert.equal(x.lunarMonth, 11); // Margashirsha (Amanta), the month that ran from 8 Dec 1999 to 6 Jan 2000
  assert.equal(x.adhikMonth, false); assert.equal(x.krishnaPaksha, true);
  assert.equal(x.ritu, 4); // Hemanta
  assert.equal(x.uttarayana, false); // Sun in Dhanu
  assert.equal(x.sunSign, 8);
  assert.equal(x.dashaLord, 7); // Rahu: Moon in Swati
  assert.ok(Math.abs(x.dashaServed * x.dashaYears - 13.565) < 0.03);
  assert.equal(x.charan, 4); assert.equal(x.syllable, 59); // Swati pada 4: "Ta"
  assert.equal(x.isDay, true);
  // Sunrise 7:13 to 7:14 AM and sunset 5:35 PM, as the day page gives for New Delhi on that date.
  const hm = (ms: number) => new Date(ms + 330 * 60_000).toISOString().slice(11, 16);
  assert.ok(['07:13', '07:14'].includes(hm(x.sunrise!))); assert.equal(hm(x.sunset!), '17:35');
  // The Gujarati year turns on Kartika Shukla Pratipada, so in January both counts agree, and in July it is one behind.
  assert.equal(K.birthExtras(b, c, true).vikram, 2056);
  const july = { ...b, month: 7 }, cj = K.calculateChart(july);
  assert.equal(K.birthExtras(july, cj, false).vikram, 2057); assert.equal(K.birthExtras(july, cj, true).vikram, 2056);
});
