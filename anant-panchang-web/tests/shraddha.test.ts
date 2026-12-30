// The app's ShraddhaEngineTest for New Delhi: Pitru Paksha days are the published lists for 2025 (7 to 21 September) and 2026 (26 September to 10 October).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as H from '../src/engine/shraddha.ts';
import { zonedLocalToEpoch } from '../src/engine/tz.ts';

const LAT = 28.6139, LON = 77.209, IST = 'Asia/Kolkata';
const at = (y: number, m: number, d: number, h = 12, min = 0) => zonedLocalToEpoch(IST, y, m, d, h, min);
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const text = (ms: number) => { const t = new Date(ms + 330 * 60_000); return `${t.getUTCDate()} ${MONTHS[t.getUTCMonth()]} ${t.getUTCFullYear()}`; };
const mahalaya = (tithi: number, year: number, extra: Partial<H.ShraddhaRules> = {}) => {
  const rules: H.ShraddhaRules = { death: { tithi, monthSign: 0, adhik: false }, deathMillis: at(2000, 1, 1), ...extra };
  return text(H.shraddhaDates(rules, at(year, 1, 1), at(year, 12, 31), LAT, LON, IST).find((d) => d.kind === 'mahalaya')!.day);
};

test('Pitru Paksha 2025 matches the published list', () => {
  const expected = ['8 Sep 2025', '9 Sep 2025', '10 Sep 2025', '10 Sep 2025', '11 Sep 2025', '12 Sep 2025', '13 Sep 2025', '14 Sep 2025', '15 Sep 2025', '16 Sep 2025', '17 Sep 2025', '18 Sep 2025', '19 Sep 2025'];
  expected.forEach((date, n) => assert.equal(mahalaya(15 + n, 2025), date, `Krishna tithi ${n + 1}`));
  assert.equal(mahalaya(29, 2025), '21 Sep 2025');
});
test('Pitru Paksha 2026 matches the published list', () => {
  const expected = ['27 Sep 2026', '28 Sep 2026', '29 Sep 2026', '30 Sep 2026', '30 Sep 2026', '1 Oct 2026', '2 Oct 2026', '3 Oct 2026', '4 Oct 2026', '5 Oct 2026', '6 Oct 2026', '7 Oct 2026', '8 Oct 2026'];
  expected.forEach((date, n) => assert.equal(mahalaya(15 + n, 2026), date, `Krishna tithi ${n + 1}`));
  assert.equal(mahalaya(29, 2026), '10 Oct 2026');
});
test('Mahalaya rules: Purnima and natural Chaturdashi go to Amavasya, untimely Chaturdashi stays, before husband is Navami', () => {
  assert.equal(mahalaya(19, 2026), mahalaya(4, 2026));
  assert.equal(mahalaya(14, 2026), '10 Oct 2026'); assert.equal(mahalaya(28, 2026), '10 Oct 2026');
  assert.equal(mahalaya(28, 2026, { untimely: true }), '9 Oct 2026');
  assert.equal(mahalaya(2, 2026, { beforeHusband: true }), '4 Oct 2026');
});
test('Adhik Jyeshtha 2026 is found as a month of its own', () => {
  const jyeshtha = H.months(at(2026, 5, 1), at(2026, 7, 1)).filter((m) => m.sign === 1);
  assert.equal(jyeshtha.length, 2); assert.equal(jyeshtha[0].adhik, true); assert.equal(jyeshtha[1].adhik, false);
});
test('an annual Shraddha skips an Adhik month, and a death in Adhik takes the normal month later', () => {
  const death = at(2025, 6, 1, 10), tithi = H.deathTithi(death);
  assert.deepEqual(tithi, { tithi: 5, monthSign: 1, adhik: false });
  const annual = H.shraddhaDates({ death: tithi, deathMillis: death }, at(2026, 1, 1), at(2026, 12, 31), LAT, LON, IST).filter((d) => d.kind === 'annual');
  assert.deepEqual(annual.map((d) => text(d.day)), ['20 Jun 2026']);
  const death2 = at(2026, 5, 30, 10), tithi2 = H.deathTithi(death2);
  assert.equal(tithi2.adhik, true);
  const annual2 = H.shraddhaDates({ death: tithi2, deathMillis: death2 }, at(2027, 1, 1), at(2027, 12, 31), LAT, LON, IST).filter((d) => d.kind === 'annual');
  assert.deepEqual(annual2.map((d) => text(d.day)), ['17 Jun 2027']);
});
test('no Mahalaya before the first annual Shraddha, and an unknown tithi is Sarvapitri Amavasya', () => {
  const death = at(2024, 11, 1, 15);
  const found = H.shraddhaDates({ death: H.deathTithi(death), deathMillis: death }, at(2025, 1, 1), at(2025, 12, 31), LAT, LON, IST);
  assert.deepEqual(found.map((d) => [d.kind, text(d.day)]), [['annual', '21 Oct 2025']]);
  const none = H.shraddhaDates({ death: null, deathMillis: at(2020, 1, 1) }, at(2026, 1, 1), at(2026, 12, 31), LAT, LON, IST);
  assert.deepEqual(none.map((d) => [d.kind, text(d.day)]), [['mahalaya', '10 Oct 2026']]);
});
test('Aparahna is the fourth fifth of daylight; Kutapa then Rohina come before it', () => {
  const d = H.shraddhaDates({ death: { tithi: 29, monthSign: 4, adhik: false }, deathMillis: at(2000, 1, 1) }, at(2026, 10, 1), at(2026, 10, 31), LAT, LON, IST).find((x) => x.kind === 'mahalaya')!;
  const fifth = Math.trunc((d.sunset - d.sunrise) / 5);
  assert.equal(d.aparahna.start, d.sunrise + 3 * fifth);
  assert.ok(d.kutapa.end === d.rohina.start && d.rohina.end <= d.aparahna.start);
});
test('tithis of a date: 30 September 2026 holds Chaturthi and Panchami of Krishna paksha', () => {
  assert.deepEqual(H.tithisOnDate(at(2026, 9, 30), IST).map((x) => x.tithi), [18, 19]);
});
