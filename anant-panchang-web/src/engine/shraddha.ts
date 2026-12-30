// Shraddha days: port of shraddha/ShraddhaEngine.kt of the app, on the web's one sky model (sky.ts) and day parts (dayparts.ts).
// Annual Shraddha: the same tithi in the same lunar month each year. Mahalaya Shraddha: the same tithi number in Krishna paksha of Bhadrapada.
// The civil day is the one whose Aparahna (the 4th of 5 equal parts of daylight) the tithi covers.
import * as S from './sky.ts';
import * as P from './dayparts.ts';
import type { TimeSpan } from './dayparts.ts';
import { localFields, zonedLocalToEpoch } from './tz.ts';

const HOUR = 3_600_000, DAY = 24 * HOUR, SYNODIC = 29.530588 * DAY;
const FIRST_YEAR_DAYS = 300;
export const AMAVASYA = 29, PURNIMA = 14, BHADRAPADA_SIGN = 4;
const KRISHNA_NAVAMI = 23, KRISHNA_CHATURDASHI = 28;

/** The lunar date at a death: tithi 0..29 (0 Shukla Pratipada, 14 Purnima, 29 Amavasya) and its amanta month (sign of the Sun at the opening new moon). */
export interface DeathTithi { tithi: number; monthSign: number; adhik: boolean }
export interface ShraddhaRules {
  /** Null when the tithi of death is not known: then only Sarvapitri Amavasya applies. */
  death: DeathTithi | null;
  /** Epoch millis of the death (noon of the date when the time is not known). */
  deathMillis: number;
  /** A married woman who passed before her husband: her Mahalaya Shraddha is on Navami. */
  beforeHusband?: boolean;
  /** Death by accident, violence or weapon: a Chaturdashi death keeps Chaturdashi in Pitru Paksha. */
  untimely?: boolean;
  /** Vaishnava practice: no Shraddha on Ekadashi, it moves to Dwadashi. */
  vaishnava?: boolean;
}
export type DayRule = 'aparahnaOne' | 'aparahnaMore' | 'daytimeMore';
export interface ShraddhaDate {
  kind: 'annual' | 'mahalaya';
  /** Noon of the chosen civil day. */
  day: number;
  /** The tithi observed, after the Mahalaya and tradition rules. */
  tithi: number; tithiSpan: TimeSpan; month: S.LunarMonth;
  sunrise: number; sunset: number; aparahna: TimeSpan; kutapa: TimeSpan; rohina: TimeSpan;
  rule: DayRule;
}
interface Candidate { day: number; sunrise: number; sunset: number; aparahna: TimeSpan; inAparahna: number; inDaylight: number }

export const monthAt = (millis: number) => S.lunarMonthAt(millis);
export function deathTithi(millis: number): DeathTithi { const m = monthAt(millis); return { tithi: S.tithi(millis), monthSign: m.sign, adhik: m.adhik }; }
/** For a death whose time is not known: the tithi picked from those running on that date. */
export function deathTithiOnDate(tithi: number, dateNoon: number): DeathTithi {
  const span = S.tithiSpan(tithi, dateNoon), m = monthAt(span.start + (span.end - span.start) / 2);
  return { tithi, monthSign: m.sign, adhik: m.adhik };
}

/** Midnight to midnight of the civil date of [noon] in [zone]. */
export function civilDay(noon: number, zone: string): TimeSpan {
  const f = localFields(zone, noon);
  const next = new Date(Date.UTC(f.year, f.month - 1, f.day + 1));
  return { start: zonedLocalToEpoch(zone, f.year, f.month, f.day), end: zonedLocalToEpoch(zone, next.getUTCFullYear(), next.getUTCMonth() + 1, next.getUTCDate()) };
}
const noonOf = (millis: number, zone: string) => { const f = localFields(zone, millis); return zonedLocalToEpoch(zone, f.year, f.month, f.day, 12); };

/** The tithis running on the civil date of [noon] in [zone], in order, each with its own span. */
export function tithisOnDate(noon: number, zone: string): { tithi: number; span: TimeSpan }[] {
  const day = civilDay(noon, zone), out: { tithi: number; span: TimeSpan }[] = [];
  let at = day.start;
  while (at < day.end && out.length < 4) {
    const tithi = S.tithi(at), span = S.tithiSpan(tithi, at);
    out.push({ tithi, span });
    at = Math.max(span.end, at + 60_000) + 1000;
  }
  return out;
}

/** Every lunar month opening between [from] and [to]. */
export function months(from: number, to: number): S.LunarMonth[] {
  const list: S.LunarMonth[] = [];
  let month = S.lunarMonthAt(from);
  while (month.opening < to) { list.push(month); month = S.lunarMonthAt(month.closing + DAY); }
  return list;
}
/** The span of [tithi] inside [month]. */
export const tithiIn = (month: S.LunarMonth, tithi: number): TimeSpan => S.tithiSpan(tithi, month.opening + Math.trunc((tithi + 0.5) / 30 * SYNODIC));

const observed = (tithi: number, rules: ShraddhaRules) => (rules.vaishnava && tithi % 15 === 10 ? tithi + 1 : tithi);

/** The months that hold the annual Shraddha, for a death in a month of [sign] ([adhik] if it was Adhik). */
export function annualMonths(list: S.LunarMonth[], sign: number, adhik: boolean): S.LunarMonth[] {
  return list.filter((month, index) => {
    if (month.sign !== sign) return false;
    if (month.adhik) return adhik;
    // A nija month whose Adhik twin was just used is not a second Shraddha.
    return !(adhik && index > 0 && list[index - 1].adhik && list[index - 1].sign === sign);
  });
}
/** The Pitru Paksha tithi of the person. */
export function mahalayaTithi(rules: ShraddhaRules): number {
  if (!rules.death) return AMAVASYA;
  if (rules.beforeHusband) return KRISHNA_NAVAMI;
  const number = rules.death.tithi % 15; // 0 Pratipada .. 13 Chaturdashi, 14 Purnima or Amavasya
  if (number === 14) return AMAVASYA;
  if (number === 13) return rules.untimely ? KRISHNA_CHATURDASHI : AMAVASYA;
  return observed(15 + number, rules);
}

const overlap = (a: TimeSpan, b: TimeSpan) => { const s = Math.max(a.start, b.start), e = Math.min(a.end, b.end); return e > s ? e - s : 0; };

/** The civil day for [tithi] in [month] by the Aparahna rule; null where the Sun does not rise and set. */
export function pick(kind: 'annual' | 'mahalaya', tithi: number, month: S.LunarMonth, lat: number, lon: number, zone: string): ShraddhaDate | null {
  const span = tithiIn(month, tithi), candidates: Candidate[] = [];
  let day = noonOf(span.start, zone);
  while (civilDay(day, zone).start < span.end) {
    const f = localFields(zone, day), sun = S.sunMoonOfDate(f.year, f.month - 1, f.day, lat, lon);
    if (sun.sunrise !== null && sun.sunset !== null && sun.sunset > sun.sunrise) {
      const aparahna = P.aparahna(sun.sunrise, sun.sunset);
      candidates.push({ day, sunrise: sun.sunrise, sunset: sun.sunset, aparahna, inAparahna: overlap(span, aparahna), inDaylight: overlap(span, { start: sun.sunrise, end: sun.sunset }) });
    }
    day = noonOf(day + DAY + 3 * HOUR, zone);
  }
  const inAp = candidates.filter((c) => c.inAparahna > 0);
  let chosen: Candidate, rule: DayRule;
  if (inAp.length === 1) { chosen = inAp[0]; rule = 'aparahnaOne'; }
  else if (inAp.length > 1) { chosen = inAp.reduce((a, b) => (b.inAparahna > a.inAparahna ? b : a)); rule = 'aparahnaMore'; }
  else {
    if (!candidates.length) return null;
    chosen = candidates.reduce((a, b) => (b.inDaylight > a.inDaylight ? b : a)); rule = 'daytimeMore';
  }
  const muhurta = Math.trunc((chosen.sunset - chosen.sunrise) / 15);
  return {
    kind, day: chosen.day, tithi, tithiSpan: span, month, sunrise: chosen.sunrise, sunset: chosen.sunset, aparahna: chosen.aparahna,
    kutapa: { start: chosen.sunrise + 7 * muhurta, end: chosen.sunrise + 8 * muhurta }, rohina: { start: chosen.sunrise + 8 * muhurta, end: chosen.sunrise + 9 * muhurta }, rule,
  };
}

/** Noon of the first annual Shraddha after the death; a year on from the death when the tithi is not known. */
export function firstAnnual(rules: ShraddhaRules, lat: number, lon: number, zone: string): number {
  if (!rules.death) return rules.deathMillis + 354 * DAY;
  const list = months(rules.deathMillis + 300 * DAY, rules.deathMillis + 420 * DAY), tithi = observed(rules.death.tithi, rules);
  for (const month of annualMonths(list, rules.death.monthSign, rules.death.adhik)) {
    const d = pick('annual', tithi, month, lat, lon, zone);
    if (d && d.day > rules.deathMillis + FIRST_YEAR_DAYS * DAY) return d.day;
  }
  return rules.deathMillis + 354 * DAY;
}

/**
 * Shraddha days whose civil date (in [zone]) falls from [from] to [to], annual and Mahalaya, in date order. Days before the death are never
 * returned, an annual Shraddha is never within the first year of the death, and Mahalaya only after the first annual Shraddha.
 */
export function shraddhaDates(rules: ShraddhaRules, from: number, to: number, lat: number, lon: number, zone: string): ShraddhaDate[] {
  const list = months(from - 40 * DAY, to + 2 * DAY), found: ShraddhaDate[] = [];
  if (rules.death) {
    const tithi = observed(rules.death.tithi, rules);
    for (const month of annualMonths(list, rules.death.monthSign, rules.death.adhik)) {
      const d = pick('annual', tithi, month, lat, lon, zone);
      if (d && d.day > rules.deathMillis + FIRST_YEAR_DAYS * DAY) found.push(d);
    }
  }
  const first = firstAnnual(rules, lat, lon, zone), mahalaya = mahalayaTithi(rules);
  for (const month of list.filter((m) => m.sign === BHADRAPADA_SIGN && !m.adhik)) {
    const d = pick('mahalaya', mahalaya, month, lat, lon, zone);
    if (d && d.day > first) found.push(d);
  }
  const window = { start: civilDay(from, zone).start, end: civilDay(to, zone).end };
  const seen = new Set<string>();
  return found
    .filter((d) => d.day >= window.start && d.day < window.end && d.day > rules.deathMillis + DAY / 2)
    .filter((d) => { const k = d.kind + d.day; if (seen.has(k)) return false; seen.add(k); return true; })
    .sort((a, b) => a.day - b.day);
}
