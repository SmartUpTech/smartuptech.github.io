// Marriage dates for New Delhi, 15 Jan to 28 Feb 2027, against two published lists (vedicfeed.com and navbharatlive.com,
// read 30 Dec 2026). Kharmas (16 Dec to 14 Jan) is excluded by the rules.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { findMuhurats } from '../src/engine/muhurat.ts';
import { fmtRange } from '../src/lib/format.ts';

const DELHI = { lat: 28.6139, lon: 77.209, tz: 'Asia/Kolkata' };
const days = findMuhurats('vivah', [2026, 12, 1], [2027, 2, 28], DELHI.lat, DELHI.lon);
const label = (r: (typeof days)[number]) => `${r.month}-${r.day}`;

test('marriage dates match the published lists (January and February 2027)', () => {
  const expected = ['1-15', '1-18', '1-19', '1-20', '1-24', '1-26', '1-27', '1-30', '1-31', '2-2', '2-3', '2-9', '2-10', '2-11', '2-14', '2-15', '2-21', '2-22', '2-25', '2-26', '2-27', '2-28'];
  assert.deepEqual(days.filter((d) => d.year === 2027).map(label), expected);
});
test('no marriage date in Kharmas', () => {
  assert.deepEqual(days.filter((d) => d.year === 2026 && d.month === 12 && d.day >= 16), []);
});
test('window ends match the published times (starts depend on where the clean stretch begins)', () => {
  const at = (m: number, d: number) => days.find((x) => x.year === 2027 && x.month === m && x.day === d)!.muhurat;
  assert.equal(fmtRange(at(1, 20).start, at(1, 20).end, DELHI.tz), '1:52 PM - 4:17 PM');
  assert.equal(fmtRange(at(1, 18).start, at(1, 18).end, DELHI.tz), '9:05 PM - 9:13 PM');
  assert.equal(fmtRange(at(1, 24).start, at(1, 24).end, DELHI.tz).endsWith('9:30 PM'), true);
});
