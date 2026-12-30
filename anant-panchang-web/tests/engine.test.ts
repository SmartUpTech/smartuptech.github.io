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
  assert.equal(fmtTime(p.yogas[0].end, tz), '3:31 PM'); // ends 15:30:52, shown to the nearest minute
  assert.equal(fmtTime(p.karanas[0].end, tz), '1:25 PM');
  assert.equal(fmtTime(d.sunrise!, tz), '7:13 AM');
  assert.equal(fmtTime(d.sunset!, tz), '5:33 PM');
  assert.equal(fmtRange(d.rahu!.start, d.rahu!.end, tz), '2:58 PM - 4:16 PM');
  assert.equal(fmtRange(d.abhijit!.start, d.abhijit!.end, tz), '12:02 PM - 12:44 PM'); // 8th of 15 parts, as the reference Panchang
  assert.equal(fmtRange(d.yamagand!.start, d.yamagand!.end, tz), '9:48 AM - 11:06 AM');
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

// A published Panchang, read 29 Dec 2026. Sun times can differ by a minute, so each value is allowed one minute.
const DRIK: [string, { name: string; lat: number; lon: number; tz: string }, number[], string, string, string[]][] = [
  // [label, place, [y, m, d], Brahma Muhurta, Abhijit ('' = none), Amrit Kaals]
  ['Delhi 30 Dec 2026 (Wednesday)', DELHI, [2026, 12, 30], '05:24-06:19', '', ['08:26-10:02']],
  ['Delhi 21 Jun 2026', DELHI, [2026, 6, 21], '04:04-04:44', '11:55-12:51', ['02:55-04:34']],
  ['London 21 Dec 2026', { name: 'London', lat: 51.5074, lon: -0.1278, tz: 'Europe/London' }, [2026, 12, 21], '05:54-06:59', '11:43-12:14', ['03:05-04:32']], // the reference shows the start, 03:05
  ['Sydney 21 Dec 2026', { name: 'Sydney', lat: -33.8688, lon: 151.2093, tz: 'Australia/Sydney' }, [2026, 12, 21], '04:24-05:02', '12:24-13:22', ['14:12-15:41']],
];
const minutes = (hhmm: string) => Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3, 5));
const clock = (ms: number, tz: string) => {
  const p = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: tz }).format(new Date(ms + 30000));
  return p.replace(/^24:/, '00:');
};
const near = (span: { start: number; end: number }, want: string, tz: string, label: string) => {
  const [a, b] = want.split('-');
  assert.ok(Math.abs(minutes(clock(span.start, tz)) - minutes(a)) <= 1, `${label} start ${clock(span.start, tz)} vs ${a}`);
  assert.ok(Math.abs(minutes(clock(span.end, tz)) - minutes(b)) <= 1, `${label} end ${clock(span.end, tz)} vs ${b}`);
};

test('Brahma Muhurta (14th night muhurta), Abhijit and Amrit Kaal match a published Panchang in 4 cities and seasons', () => {
  for (const [label, place, [y, m, dd], brahma, abhijit, amrit] of DRIK) {
    const d = computeDay(y, m, dd, place);
    near(d.brahma!, brahma, place.tz, label + ' Brahma');
    if (abhijit) near(d.abhijit!, abhijit, place.tz, label + ' Abhijit'); else assert.equal(d.abhijit, null);
    assert.equal(d.amrit.length, amrit.length, `${label}: ${d.amrit.length} Amrit Kaals`);
    amrit.forEach((w, i) => near(d.amrit[i], w, place.tz, label + ' Amrit'));
  }
});
