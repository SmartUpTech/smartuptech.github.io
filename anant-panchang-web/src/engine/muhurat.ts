// The Muhurat Finder: MuhuratRules and MuhuratEngine of the app. A day is sampled every five minutes from sunrise, the
// clean windows are found, and their edges are placed to the second. Weekdays are 0 = Sunday .. 6 = Saturday.
import * as S from './sky.ts';
import { rahuKaal, yamagand, gulika, durMuhurta, type TimeSpan } from './dayparts.ts';

export type EventId = 'vivah' | 'griha_pravesh' | 'vehicle' | 'namkaran' | 'business';
export type Quality = 'uttam' | 'madhyam';
export interface Sample { tithi: number; nakshatra: number; yoga: number; bhadra: boolean; badPada: boolean; fixedKarana: boolean }
export interface DayData {
  sunrise: number; sunset: number; lunarSign: number; adhik: boolean; sunSign: number; samples: Sample[]; end: number;
  sunSignAtStart: number; sunSignAtEnd: number; shukraGuruAsta: boolean; probe: (ms: number) => Sample;
}
export interface Muhurat { start: number; end: number; tithi: number; nakshatra: number; yoga: number; quality: Quality; flexible: boolean }

const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const ALL_DAYS = range(0, 6), MON_WED_THU_FRI = [1, 3, 4, 5], SUN_MON_WED_THU_FRI = [0, 1, 3, 4, 5];
interface Rule { nakshatras: number[]; shukla: number[]; krishna: number[]; weekdays: number[]; seasonal: boolean; allowsNight: boolean }
export const EVENTS: Record<EventId, Rule> = {
  vivah: { nakshatras: [3, 4, 9, 11, 12, 14, 16, 18, 20, 25, 26], shukla: range(1, 15), krishna: range(1, 15), weekdays: ALL_DAYS, seasonal: true, allowsNight: true },
  griha_pravesh: { nakshatras: [3, 4, 11, 13, 16, 20, 25, 26], shukla: [2, 3, 5, 7, 10, 11, 12, 13], krishna: [2, 3, 5], weekdays: MON_WED_THU_FRI, seasonal: true, allowsNight: false },
  vehicle: { nakshatras: [0, 3, 4, 6, 7, 12, 13, 14, 16, 21, 22, 23, 26], shukla: [2, 3, 5, 7, 10, 11, 12, 13, 15], krishna: [2, 3, 5, 7], weekdays: SUN_MON_WED_THU_FRI, seasonal: false, allowsNight: false },
  namkaran: { nakshatras: [0, 3, 4, 6, 7, 11, 12, 13, 14, 16, 20, 21, 22, 23, 25, 26], shukla: [1, 2, 3, 5, 7, 10, 11, 12, 13], krishna: [1, 2, 3, 5, 7, 10, 11, 12, 13], weekdays: MON_WED_THU_FRI, seasonal: false, allowsNight: false },
  business: { nakshatras: [0, 3, 4, 7, 11, 12, 13, 16, 20, 21, 25, 26], shukla: [2, 3, 5, 7, 10, 11, 12, 13], krishna: [2, 3, 5, 7], weekdays: SUN_MON_WED_THU_FRI, seasonal: false, allowsNight: false },
};
export const EVENT_IDS = Object.keys(EVENTS) as EventId[];
/** @param tithi 0..29. Amavasya and the rikta tithis are never listed. */
const allowsTithi = (r: Rule, t: number) => (t < 15 ? r.shukla.includes(t + 1) : r.krishna.includes(t - 14));

const STEP = 5 * 60_000, MIN_WINDOW = 48 * 60_000, VIVAH_MIN_WINDOW = STEP;
const FORBIDDEN_YOGAS = [16, 26];
const VIVAH_FORBIDDEN_YOGAS = [0, 5, 8, 9, 12, 14, 16, 18, 26];
const WEAK_YOGAS = [0, 5, 8, 9, 12, 14, 18], WEAK_SHUKLA_TITHIS = [3, 7, 8, 13], GENERAL_WEEKDAYS = [1, 3, 4, 5];

function seasonAllows(rule: Rule, day: DayData, tithi: number): boolean {
  if (!rule.seasonal) return true;
  if (day.adhik || [day.sunSignAtStart, day.sunSign, day.sunSignAtEnd].some((s) => s === 8 || s === 11)) return false; // Kharmas
  const chaturmas = (day.lunarSign >= 3 && day.lunarSign <= 5) || (day.lunarSign === 2 && tithi >= 10) || (day.lunarSign === 6 && tithi < 11);
  return !chaturmas;
}
const same = (a: Sample, b: Sample) => a.tithi === b.tithi && a.nakshatra === b.nakshatra && a.yoga === b.yoga && a.bhadra === b.bhadra && a.badPada === b.badPada && a.fixedKarana === b.fixedKarana;

function search(id: EventId, day: DayData, weekday: number, blocked: TimeSpan[], minMillis: number): Muhurat | null {
  const rule = EVENTS[id], vivah = id === 'vivah', forbidden = vivah ? VIVAH_FORBIDDEN_YOGAS : FORBIDDEN_YOGAS;
  const stateAllows = (s: Sample) => !s.bhadra && !(vivah && (s.badPada || s.fixedKarana)) && !forbidden.includes(s.yoga)
    && rule.nakshatras.includes(s.nakshatra) && allowsTithi(rule, s.tithi) && seasonAllows(rule, day, s.tithi);
  const usable = (i: number) => {
    const s = day.samples[i];
    if (!s) return false;
    const start = day.sunrise + i * STEP, end = start + STEP;
    return end <= day.end && stateAllows(s) && !blocked.some((b) => start < b.end && end > b.start);
  };
  const allowedAt = (ms: number, s: Sample) => ms >= day.sunrise && ms < day.end && same(day.probe(ms), s) && !blocked.some((b) => ms >= b.start && ms < b.end);
  const edge = (allowed: number, notAllowed: number, s: Sample) => {
    let inside = allowed, outside = notAllowed;
    while (Math.abs(inside - outside) > 1000) { const mid = Math.trunc((inside + outside) / 2); if (allowedAt(mid, s)) inside = mid; else outside = mid; }
    return inside;
  };
  let best: Muhurat | null = null, i = 0;
  while (i < day.samples.length) {
    if (!usable(i)) { i++; continue; }
    const s = day.samples[i];
    let next = i + 1;
    while (usable(next) && same(day.samples[next], s)) next++;
    const gridStart = day.sunrise + i * STEP, gridEnd = gridStart + (next - i) * STEP;
    const start = i > 0 ? edge(gridStart, gridStart - STEP, s) : gridStart;
    const end = gridEnd < day.end ? Math.min(day.end, edge(gridEnd - STEP, gridEnd + STEP, s) + 1000) : gridEnd;
    const length = end - start;
    if (length >= minMillis && length > (best ? best.end - best.start : 0)) {
      const uttam = GENERAL_WEEKDAYS.includes(weekday) && s.tithi < 15 && !WEAK_SHUKLA_TITHIS.includes(s.tithi) && !WEAK_YOGAS.includes(s.yoga);
      best = { start, end, tithi: s.tithi, nakshatra: s.nakshatra, yoga: s.yoga, quality: uttam ? 'uttam' : 'madhyam', flexible: false };
    }
    i = next;
  }
  return best;
}

/** The longest clean window of a day, or null when it has none. Marriage falls back to the longest stretch the panchang allows. */
export function evaluate(id: EventId, day: DayData, weekday: number): Muhurat | null {
  const rule = EVENTS[id];
  if (!rule.weekdays.includes(weekday)) return null;
  if (rule.seasonal && day.shukraGuruAsta) return null;
  const blocked = [rahuKaal(weekday, day.sunrise, day.sunset), yamagand(weekday, day.sunrise, day.sunset), gulika(weekday, day.sunrise, day.sunset),
    ...durMuhurta(weekday, day.sunrise, day.sunset, day.end > day.sunset ? day.end : null)];
  const clean = search(id, day, weekday, blocked, MIN_WINDOW);
  if (clean || id !== 'vivah') return clean;
  const loose = search(id, day, weekday, [], VIVAH_MIN_WINDOW);
  return loose ? { ...loose, quality: 'madhyam' } : null;
}

function sampleAt(ms: number): Sample {
  const moon = S.siderealMoon(ms), nakshatra = S.nakshatra(ms), pada = Math.trunc(moon * 3 / 10) % 4;
  const badPada = ((nakshatra === 9 || nakshatra === 18) && pada === 0) || (nakshatra === 26 && pada === 3);
  return { tithi: S.tithi(ms), nakshatra, yoga: S.yoga(ms), bhadra: S.isBhadra(ms), badPada, fixedKarana: S.isFixedKarana(ms) };
}

/** Samples one date at a place; null where the Sun does not rise or set. */
export function sampleDay(year: number, month: number, day: number, lat: number, lon: number, untilNextSunrise: boolean): { data: DayData; weekday: number } | null {
  const info = S.sunMoonOfDate(year, month - 1, day, lat, lon);
  if (info.sunrise === null || info.sunset === null) return null;
  const end = untilNextSunrise ? (info.sunriseNext ?? info.sunset) : info.sunset;
  const noon = Math.trunc((info.sunrise + info.sunset) / 2), month_ = S.lunarMonthAt(noon);
  const samples: Sample[] = [];
  for (let t = info.sunrise; t < end; t += STEP) samples.push(sampleAt(t));
  const data: DayData = {
    sunrise: info.sunrise, sunset: info.sunset, lunarSign: month_.sign, adhik: month_.adhik, sunSign: S.sunSign(noon), samples, end,
    sunSignAtStart: S.sunSign(info.sunrise), sunSignAtEnd: S.sunSign(end), shukraGuruAsta: S.shukraGuruAsta(info.sunrise, info.sunset, lat, lon), probe: sampleAt,
  };
  return { data, weekday: new Date(Date.UTC(year, month - 1, day)).getUTCDay() };
}

export interface DayMuhurat { year: number; month: number; day: number; weekday: number; muhurat: Muhurat }
/** All dates of [from, to] (inclusive, as y/m/d) that have a muhurat for the event. [flexibleDays] widens the range both ways. */
export function findMuhurats(id: EventId, from: [number, number, number], to: [number, number, number], lat: number, lon: number, flexibleDays = 0): DayMuhurat[] {
  const out: DayMuhurat[] = [];
  const first = Date.UTC(from[0], from[1] - 1, from[2]), last = Date.UTC(to[0], to[1] - 1, to[2]);
  for (let d = first - flexibleDays * 86400000; d <= last + flexibleDays * 86400000; d += 86400000) {
    const t = new Date(d), y = t.getUTCFullYear(), m = t.getUTCMonth() + 1, dd = t.getUTCDate();
    const sampled = sampleDay(y, m, dd, lat, lon, EVENTS[id].allowsNight);
    if (!sampled) continue;
    const muhurat = evaluate(id, sampled.data, sampled.weekday);
    if (muhurat) out.push({ year: y, month: m, day: dd, weekday: sampled.weekday, muhurat: { ...muhurat, flexible: d < first || d > last } });
  }
  return out;
}
