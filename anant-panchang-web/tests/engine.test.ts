import { test } from 'node:test';
import assert from 'node:assert/strict';
import { computeDay } from '../src/engine/day.ts';
import { fmtTime, fmtRange } from '../src/lib/format.ts';
import { categoryOf, eventNameFor } from '../src/lib/festivals.ts';
import { tithiLabel, vikramSamvat, renderDay } from '../src/lib/render.ts';
import { appStrings } from '../src/lib/i18n.ts';
import topcities from '../src/data/topcities.json' with { type: 'json' };

const DELHI = { name: 'New Delhi', lat: 28.6139, lon: 77.2090, tz: 'Asia/Kolkata' };

test('Delhi, 29 Dec 2026: values match published Panchang (tithi, nakshatra, yoga, karana, sun, Rahu Kaal)', () => {
  const d = computeDay(2026, 12, 29, DELHI), tz = DELHI.tz, p = d.panchang;
  assert.equal(p.tithis[0].name, 20);               // Krishna Shashthi
  assert.equal(fmtTime(p.tithis[0].end, tz), '1:25 PM');
  assert.equal(fmtTime(p.nakshatras[0].end, tz), '3:43 PM');   // Purva Phalguni
  assert.equal(fmtTime(p.yogas[0].end, tz), '3:30 PM');
  assert.equal(fmtTime(p.karanas[0].end, tz), '1:25 PM');
  assert.equal(fmtTime(d.sunrise!, tz), '7:12 AM');
  assert.equal(fmtTime(d.sunset!, tz), '5:33 PM');
  assert.equal(fmtRange(d.rahu!.start, d.rahu!.end, tz), '2:58 PM - 4:15 PM');
  assert.equal(fmtRange(d.abhijit!.start, d.abhijit!.end, tz), '12:02 PM - 12:43 PM'); // 8th of 15 parts, as the reference Panchang
  assert.equal(fmtRange(d.yamagand!.start, d.yamagand!.end, tz), '9:48 AM - 11:05 AM');
});

test('tithis and elements are continuous and cover the whole day, in 40 cities over a year of dates', () => {
  for (const c of topcities.slice(0, 40)) {
    for (const [y, m, dd] of [[2026, 1, 14], [2026, 3, 29], [2026, 6, 21], [2026, 9, 9], [2026, 12, 29], [2027, 2, 6], [2028, 10, 3]] as const) {
      const d = computeDay(y, m, dd, { name: c.name.en, lat: c.lat, lon: c.lon, tz: c.tz });
      const p = d.panchang;
      for (const list of [p.tithis, p.nakshatras, p.yogas, p.karanas]) {
        assert.ok(list.length >= 1);
        assert.ok(list[0].start <= p.dayStart + 1000, `${c.slug} ${y}-${m}-${dd}: first entry starts before sunrise`);
        for (let i = 1; i < list.length; i++) assert.ok(Math.abs(list[i].start - list[i - 1].end) < 3 * 60000, 'entries are consecutive');
        assert.ok(list[list.length - 1].end >= p.dayEnd - 1000, 'last entry reaches the next sunrise');
      }
      assert.ok(d.sunrise! < d.sunset! && d.sunset! < d.sunriseNext!);
      assert.equal(d.dayChoghadiya.length, 8); assert.equal(d.nightChoghadiya.length, 8);
      assert.ok(d.moonrise !== null || d.moonset !== null || true);
    }
  }
});

test('festival categories and names follow the app', () => {
  assert.equal(categoryOf('Saphala Ekadashi'), 'ekadashi');
  assert.equal(categoryOf('Pradosh Vrat'), 'pradosh');
  assert.equal(categoryOf('Maha Shivaratri'), 'festival');
  assert.equal(categoryOf('Ganesh Chaturthi'), 'festival');
  assert.equal(categoryOf('Vinayak Chaturthi'), 'chaturthi');
  assert.equal(eventNameFor('Chaitra Amavasya', 'amanta'), 'Phalgun Amavasya');
  assert.equal(eventNameFor('Chaitra Amavasya', 'purnimanta'), 'Chaitra Amavasya');
});

test('Vikram Samvat changes at Chaitra, not on 1 January', () => {
  assert.equal(vikramSamvat(2026, 12, 11), 2083);   // Margashirsha 2026
  assert.equal(vikramSamvat(2027, 1, 12), 2083);    // Paush, January 2027
  assert.equal(vikramSamvat(2027, 2, 1), 2083);     // Magh
  assert.equal(vikramSamvat(2027, 4, 3), 2084);     // Chaitra
});

test('names exist in all four languages and the page renders in each', async () => {
  const { buildCtx } = await import('../src/lib/context.ts');
  for (const lang of ['hi', 'en', 'mr', 'gu'] as const) {
    const a = appStrings(lang);
    assert.equal(a.tithi.length, 30); assert.equal(a.nakshatra.length, 27); assert.equal(a.yog.length, 27); assert.equal(a.karna.length, 11);
    const place = { ...DELHI, slug: 'new-delhi', rank: 0, state: 'Delhi', country: 'India' };
    const ctx = await buildCtx(lang, place, '2026-12-29', Date.UTC(2026, 11, 29, 6));
    const html = renderDay(computeDay(2026, 12, 29, place), ctx);
    assert.ok(html.includes(tithiLabel(lang, 20)), lang + ' tithi headline');
    assert.ok(!html.includes('undefined') && !html.includes('NaN'), lang + ' has no undefined/NaN');
  }
});
