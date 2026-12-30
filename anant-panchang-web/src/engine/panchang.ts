// The Panchang of one day for one place: PanchangCalculator.calculate in the app (app mode), on top of sky.ts.
// The day runs from the place's own sunrise to the next day's sunrise (06:00 local where the Sun does not rise).
// Each element's start and end are cut to the second like the app's calendar fields and shown to the nearest minute.
import * as S from './sky.ts';
import { zonedLocalToEpoch } from './tz.ts';

export interface Entry { name: number; start: number; end: number }
export interface Masa { number: number; adhik: boolean; krishna: boolean }

export interface PanchangDay {
  /** Start and end (epoch ms) of the Panchang day: sunrise to next sunrise. */
  dayStart: number;
  dayEnd: number;
  /** Elements that fall in the day, in order. tithi 0..29, nakshatra 0..26, yoga 0..26, karana as the app numbers them (0..10). */
  tithis: Entry[]; nakshatras: Entry[]; yogas: Entry[]; karanas: Entry[];
  tithiNext: Entry | null; nakshatraNext: Entry | null; yogaNext: Entry | null; karanaNext: Entry | null;
  /** Moon sign 0..11 (Aries..Pisces) and Sun sign 0..11, sidereal, at the day start. */
  moonRaasi: number; sunRaasi: number;
  masa: Masa;
}

const POLAR_LATITUDE = 65.5, MINUTE = 60_000;
const nearestMinute = (ms: number) => Math.floor((ms + MINUTE / 2) / MINUTE) * MINUTE;
/** The calendar fields the app reads an instant through drop the milliseconds. */
const cutSecond = (ms: number) => Math.floor(ms / 1000) * 1000;

function anchor(year: number, month: number, day: number, zone: string, lat: number, lon: number): number {
  const ms = Math.abs(lat) > POLAR_LATITUDE ? null : S.sunriseMillis(year, month - 1, day, lat, lon);
  return ms !== null ? ms : zonedLocalToEpoch(zone, year, month, day, 6, 0);
}

/** Karana number as the app names them, from the half-tithi count 0..59. */
const karanaName = (nk: number) => (nk === 0 ? 10 : nk >= 57 ? nk - 50 : (nk - 1) % 7);

interface Element { indexAt: (ms: number) => number; spanOf: (ms: number, n: number) => S.Span; name: (n: number) => number }
const ELEMENTS: Record<'tithi' | 'nakshatra' | 'yoga' | 'karana', Element> = {
  tithi: { indexAt: S.tithi, spanOf: (at, n) => S.tithiSpan(n, at), name: (n) => n },
  nakshatra: { indexAt: S.nakshatra, spanOf: (at, n) => S.nakshatraSpan(n, at), name: (n) => n },
  yoga: { indexAt: S.yoga, spanOf: (at, n) => S.yogaSpan(n, at), name: (n) => n },
  karana: { indexAt: S.karana, spanOf: (at, n) => S.karanaSpan(n, at), name: karanaName },
};
function entryAt(e: Element, at: number): Entry {
  const n = e.indexAt(at), span = e.spanOf(at, n);
  return { name: e.name(n), start: nearestMinute(cutSecond(span.start)), end: nearestMinute(cutSecond(span.end)), ...{ _end: cutSecond(span.end) } } as Entry;
}
/** Where the next element is searched from: a minute after the true end. */
const nextStart = (e: Entry) => (e as Entry & { _end: number })._end + 60_480;

function entriesOfDay(e: Element, from: number, dayEnd: number): { list: Entry[]; next: Entry | null } {
  const list: Entry[] = [];
  let curr = from;
  for (let safety = 0; curr - 60_480 < dayEnd && safety < 5; safety++) {
    const entry = entryAt(e, curr);
    list.push(entry);
    curr = nextStart(entry);
  }
  return { list: list.map(strip), next: list.length ? strip(entryAt(e, nextStart(list[list.length - 1]))) : null };
}
const strip = (e: Entry): Entry => ({ name: e.name, start: e.start, end: e.end });

export function masaAt(ms: number, tithi: number): Masa {
  const month = S.lunarMonthAt(ms);
  return { number: (month.sign + 3) % 12 + 1, adhik: month.adhik, krishna: tithi >= 15 };
}

export function calculatePanchang(year: number, month: number, day: number, zone: string, lat: number, lon: number): PanchangDay {
  const dayStart = anchor(year, month, day, zone, lat, lon);
  // The next day's anchor, from the next calendar date.
  const n = new Date(Date.UTC(year, month - 1, day + 1));
  const dayEnd = anchor(n.getUTCFullYear(), n.getUTCMonth() + 1, n.getUTCDate(), zone, lat, lon);
  const t = entriesOfDay(ELEMENTS.tithi, dayStart, dayEnd), na = entriesOfDay(ELEMENTS.nakshatra, dayStart, dayEnd);
  const y = entriesOfDay(ELEMENTS.yoga, dayStart, dayEnd), k = entriesOfDay(ELEMENTS.karana, dayStart, dayEnd);
  const jd = S.terrestrialJulianDay(dayStart);
  const ayan = S.ayanamsaAt(jd);
  return {
    dayStart, dayEnd, tithis: t.list, nakshatras: na.list, yogas: y.list, karanas: k.list,
    tithiNext: t.next, nakshatraNext: na.next, yogaNext: y.next, karanaNext: k.next,
    moonRaasi: S.signIndex(S.moonAt(jd) - ayan), sunRaasi: S.signIndex(S.sunAt(jd) - ayan),
    masa: masaAt(dayStart, t.list[0]?.name ?? -1),
  };
}
