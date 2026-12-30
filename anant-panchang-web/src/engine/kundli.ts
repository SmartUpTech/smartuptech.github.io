// The Kundli: BirthChart, Vimshottari dasha, the birth Panchang and Ashtakoota matching of the app, on top of sky.ts.
// Longitudes are sidereal (Lahiri) in degrees. Bodies: 0 Sun, 1 Moon, 2 Mars, 3 Mercury, 4 Jupiter, 5 Venus, 6 Saturn, 7 Rahu, 8 Ketu.
import { Body } from 'astronomy-engine';
import * as S from './sky.ts';
import { zonedLocalToEpoch } from './tz.ts';

export const BODIES = [0, 1, 2, 3, 4, 5, 6, 7, 8] as const;
export type BodyId = (typeof BODIES)[number];
export interface Birth { year: number; month: number; day: number; hour: number; minute: number; tz: string; lat: number; lon: number }
export interface Chart {
  millis: number; ascendant: number; positions: number[]; retrograde: boolean[];
  lagna: number; navamsaLagna: number; rashi: number[]; navamsa: number[]; house: number[]; nakshatra: number[]; pada: number[];
}

const PLANET: Partial<Record<BodyId, Body>> = { 2: Body.Mars, 3: Body.Mercury, 4: Body.Jupiter, 5: Body.Venus, 6: Body.Saturn };
export const birthMillis = (b: Birth) => zonedLocalToEpoch(b.tz, b.year, b.month, b.day, b.hour, b.minute);
const sign = (lon: number) => S.signIndex(lon);
const navamsaOf = (lon: number) => Math.trunc(lon * 9 / 30) % 12;
const padaOf = (lon: number) => Math.trunc(lon / (360 / 108)) % 4 + 1;

export function calculateChart(b: Birth): Chart {
  const millis = birthMillis(b), jd = S.julianDay(millis), ayan = S.ayanamsaAt(jd);
  const tropical: number[] = new Array(9).fill(0), retro: boolean[] = new Array(9).fill(false);
  tropical[0] = S.sun(millis); tropical[1] = S.moon(millis);
  for (const id of [2, 3, 4, 5, 6] as const) {
    const now = S.planetLongitude(PLANET[id]!, millis), next = S.planetLongitude(PLANET[id]!, millis + 86_400_000);
    tropical[id] = now; retro[id] = S.normalize(next - now) > 180;
  }
  const rahu = S.meanNode(jd);
  tropical[7] = rahu; tropical[8] = rahu + 180; retro[7] = retro[8] = true; // the mean node always moves backwards
  const positions = tropical.map((t) => S.normalize(t - ayan));
  const ascendant = S.normalize(S.tropicalAscendant(millis, b.lat, b.lon) - ayan);
  const lagna = sign(ascendant), rashi = positions.map(sign);
  return {
    millis, ascendant, positions, retrograde: retro, lagna, navamsaLagna: navamsaOf(ascendant), rashi,
    navamsa: positions.map(navamsaOf), house: rashi.map((r) => (r - lagna + 12) % 12 + 1),
    nakshatra: positions.map(S.nakshatraOf), pada: positions.map(padaOf),
  };
}

// ---- Vimshottari dasha ------------------------------------------------------------------------------------------
const ORDER: [BodyId, number][] = [[8, 7], [5, 20], [0, 6], [1, 10], [2, 7], [7, 18], [4, 16], [6, 19], [3, 17]];
const YEAR_MS = 365.25 * 86_400_000;
export interface Dasha { lord: BodyId; start: number; end: number }
export function dashaPeriods(moonLon: number, birth: number): Dasha[] {
  const position = moonLon / (360 / 27), first = Math.trunc(position) % 9, elapsed = position - Math.trunc(position);
  let start = birth - Math.trunc(elapsed * ORDER[first][1] * YEAR_MS);
  return ORDER.map((_, step) => {
    const [lord, years] = ORDER[(first + step) % 9], end = start + Math.trunc(years * YEAR_MS), d = { lord, start, end };
    start = end; return d;
  });
}
export function subPeriods(maha: Dasha): Dasha[] {
  const first = ORDER.findIndex((o) => o[0] === maha.lord);
  let start = maha.start;
  return ORDER.map((_, step) => {
    const [lord, years] = ORDER[(first + step) % 9], end = start + Math.trunc((maha.end - maha.start) * (years / 120)), d = { lord, start, end };
    start = end; return d;
  });
}

// ---- Birth Panchang ---------------------------------------------------------------------------------------------
export interface BirthPanchang { tithi: number; nakshatra: number; yoga: number; karana: number; shukla: boolean }
export function birthPanchang(c: Chart): BirthPanchang {
  const sun = c.positions[0], moon = c.positions[1], diff = moon - sun, half = S.karanaOf(diff);
  const karana = half === 0 ? 10 : half >= 57 ? half - 50 : (half - 1) % 7;
  const tithi = S.tithiOf(diff);
  return { tithi, nakshatra: c.nakshatra[1], yoga: S.yogaOf(sun + moon), karana, shukla: tithi < 15 };
}

// ---- Ashtakoota matching (North Indian convention) --------------------------------------------------------------
// Graha: 0 Sun 1 Moon 2 Mars 3 Mercury 4 Jupiter 5 Venus 6 Saturn. Varna rank: 0 Shudra .. 3 Brahmin.
const RASHI_LORD = [2, 5, 3, 1, 0, 3, 5, 2, 4, 6, 6, 4];
export const RASHI_VARNA = [2, 1, 0, 3, 2, 1, 0, 3, 2, 1, 0, 3];
export const NAK_YONI = [0, 1, 2, 3, 3, 4, 5, 2, 5, 6, 6, 7, 8, 9, 8, 9, 10, 10, 4, 11, 12, 11, 13, 0, 13, 7, 1];
export const NAK_GANA = [0, 1, 2, 1, 0, 1, 0, 0, 2, 2, 1, 1, 0, 2, 0, 2, 0, 2, 2, 1, 1, 0, 2, 2, 1, 1, 0]; // 0 Deva 1 Manushya 2 Rakshasa
export const NADI_CYCLE = [0, 1, 2, 2, 1, 0];
const PADA_CANCELS_NADI = new Set([2, 3, 4, 7, 8, 11, 13, 14, 17, 19, 20, 22, 23, 24, 25]);
const VASHYA_TABLE = [[2, 1, 1, 0, 1], [1, 2, 0.5, 0, 1], [1, 0.5, 2, 1, 1], [0, 0, 1, 2, 0], [1, 1, 1, 0, 2]];
const YONI_TABLE = [
  [4, 2, 3, 1, 2, 3, 3, 3, 0, 1, 3, 2, 2, 1], [2, 4, 2, 2, 2, 3, 2, 2, 3, 1, 2, 2, 2, 0], [3, 2, 4, 1, 2, 3, 2, 3, 3, 1, 3, 0, 3, 1],
  [1, 2, 1, 4, 1, 1, 1, 1, 2, 2, 1, 1, 0, 2], [2, 2, 2, 1, 4, 1, 1, 1, 2, 1, 0, 2, 1, 1], [3, 3, 3, 1, 1, 4, 0, 2, 2, 2, 2, 2, 2, 2],
  [3, 2, 2, 1, 1, 0, 4, 2, 2, 2, 2, 2, 2, 1], [3, 2, 3, 1, 1, 2, 2, 4, 3, 0, 2, 2, 2, 1], [0, 3, 3, 2, 2, 2, 2, 3, 4, 1, 3, 2, 2, 1],
  [1, 1, 1, 2, 1, 2, 2, 0, 1, 4, 1, 1, 2, 2], [3, 2, 3, 1, 0, 2, 2, 2, 3, 1, 4, 2, 2, 1], [2, 2, 0, 1, 2, 2, 2, 2, 2, 1, 2, 4, 2, 2],
  [2, 2, 3, 0, 1, 2, 2, 2, 2, 2, 2, 2, 4, 2], [1, 0, 1, 2, 1, 2, 1, 1, 1, 2, 1, 2, 2, 4]];
const GANA_TABLE = [[6, 6, 0], [5, 6, 0], [1, 0, 6]];
const FRIENDS: number[][] = [[1, 2, 4], [0, 3], [0, 1, 4], [0, 5], [0, 1, 2], [3, 6], [3, 5]];
const ENEMIES: number[][] = [[5, 6], [], [3], [1], [3, 5], [0, 1], [0, 1, 2]];

export interface Moon { rashi: number; nakshatra: number; pada: number; vashya: number }
export function moonOf(siderealLon: number): Moon {
  const lon = S.normalize(siderealLon), rashi = sign(lon), inSign = lon % 30;
  const vashya = [0, 0, 1, 2, 3, 1, 1, 4, inSign < 15 ? 1 : 0, inSign < 15 ? 0 : 2, 1, 2][rashi];
  return { rashi, nakshatra: S.nakshatraOf(lon), pada: padaOf(lon), vashya };
}
export const KOOTAS = ['varna', 'vashya', 'tara', 'yoni', 'graha_maitri', 'gana', 'bhakoot', 'nadi'] as const;
export const KOOTA_MAX = [1, 2, 3, 4, 5, 6, 7, 8];
export type Verdict = 'not_recommended' | 'acceptable' | 'good' | 'excellent';
const relation = (a: number, b: number) => (a === b || FRIENDS[a].includes(b) ? 1 : ENEMIES[a].includes(b) ? -1 : 0);
const taraHalf = (from: number, to: number) => { const t = ((to - from + 27) % 27) % 9 + 1; return t === 3 || t === 5 || t === 7 ? 0 : 1.5; };
function nadiPoints(g: Moon, b: Moon): number {
  if (NADI_CYCLE[g.nakshatra % 6] !== NADI_CYCLE[b.nakshatra % 6]) return 8;
  const cancelled = g.nakshatra !== b.nakshatra ? g.rashi === b.rashi : g.rashi !== b.rashi ? true : PADA_CANCELS_NADI.has(g.nakshatra) && g.pada !== b.pada;
  return cancelled ? 8 : 0;
}
export interface Match { points: number[]; total: number; nadiDosha: boolean; bhakootDosha: boolean; verdict: Verdict }
/** Varna, Vashya and Gana are directional: the order of the arguments matters. */
export function match(groom: Moon, bride: Moon): Match {
  const nadi = nadiPoints(groom, bride);
  const sameMoon = groom.rashi === bride.rashi && groom.nakshatra === bride.nakshatra;
  const bhakootRaw = [1, 11, 4, 8, 5, 7].includes((groom.rashi - bride.rashi + 12) % 12) ? 0 : 7;
  const first = relation(RASHI_LORD[groom.rashi], RASHI_LORD[bride.rashi]), second = relation(RASHI_LORD[bride.rashi], RASHI_LORD[groom.rashi]);
  const lo = Math.min(first, second), hi = Math.max(first, second);
  const maitri = lo === 1 ? 5 : lo === 0 && hi === 1 ? 4 : lo === 0 ? 3 : lo === -1 && hi === 1 ? 1 : lo === -1 && hi === 0 ? 0.5 : 0;
  const points = [
    RASHI_VARNA[groom.rashi] >= RASHI_VARNA[bride.rashi] ? 1 : 0,
    VASHYA_TABLE[groom.vashya][bride.vashya],
    taraHalf(bride.nakshatra, groom.nakshatra) + taraHalf(groom.nakshatra, bride.nakshatra),
    YONI_TABLE[NAK_YONI[groom.nakshatra]][NAK_YONI[bride.nakshatra]],
    maitri,
    GANA_TABLE[NAK_GANA[groom.nakshatra]][NAK_GANA[bride.nakshatra]],
    sameMoon && nadi === 0 ? 0 : bhakootRaw,
    nadi,
  ];
  const total = points.reduce((a, b) => a + b, 0), nadiDosha = nadi === 0, bhakootDosha = points[6] === 0;
  const verdict: Verdict = nadiDosha ? 'not_recommended'
    : bhakootDosha ? (total >= 26 ? 'good' : total >= 21 ? 'acceptable' : 'not_recommended')
    : total >= 31 ? 'excellent' : total >= 21 ? 'good' : total >= 17 ? 'acceptable' : 'not_recommended';
  return { points, total, nadiDosha, bhakootDosha, verdict };
}

// ---- What a Janma Patrika shows beyond the chart (KundliExtras.kt of the app) ---------------------------------------
export interface BirthExtras {
  sunrise: number | null; sunset: number | null; isDay: boolean | null;
  /** Minutes from the sunrise that began the Hindu day to the birth. */
  sinceSunrise: number | null;
  /** The equinoctial noon shadow in angulas (12 tan latitude). */
  palabha: number;
  sunSign: number; sunDegree: number; sankranti: number | null; uttarayana: boolean;
  /** 0 Vasanta, 1 Grishma, 2 Varsha, 3 Sharad, 4 Hemanta, 5 Shishira. */
  ritu: number;
  /** 1 = Magh ... 12 = Paush as the app numbers the months; 0 if unknown. */
  lunarMonth: number; adhikMonth: boolean; krishnaPaksha: boolean;
  vikram: number; shaka: number;
  /** 0..59, from Prabhava; -1 if unknown. */
  samvatsara: number;
  charan: number; syllable: number;
  dashaLord: BodyId; dashaYears: number; dashaServed: number;
  tithiEnd: number; nakshatraEnd: number; yogaEnd: number; nextYoga: number;
}
/** Vikram Samvat of a lunar day from the year counted from Chaitra; the Gujarati year turns on Kartika Shukla Pratipada. */
export function vikramFromChaitraYear(chaitraYear: number, month: number, adhik: boolean, gujarati: boolean): number {
  if (!gujarati) return chaitraYear;
  const behind = (month > 3 && month < 10) || (month === 3 && !adhik) || (month === 10 && adhik);
  return behind ? chaitraYear - 1 : chaitraYear;
}
export function birthExtras(b: Birth, c: Chart, gujaratiYear: boolean): BirthExtras {
  const millis = c.millis, DAY = 86_400_000, sun = c.positions[0], moon = c.positions[1];
  // Sunrise of the Hindu day that holds the birth (the last one at or before it), and the sunset after it.
  let rise: number | null = S.sunHorizon(millis - DAY - DAY / 2, b.lat, b.lon, true), set: number | null = null;
  if (rise !== null) {
    for (let i = 0; i < 3; i++) { const next = S.sunHorizon(rise + 3_600_000, b.lat, b.lon, true); if (next !== null && next <= millis) rise = next; }
    set = S.sunHorizon(rise, b.lat, b.lon, false);
  }
  const signIndex = S.signIndex(sun);
  const lm = S.lunarMonthAt(millis), month = (lm.sign + 3) % 12 + 1, adhik = lm.adhik;
  // The year changes at Chaitra Shukla Pratipada (month 3, ordinary Chaitra); Margashirsha and Paush can run into January and February.
  const before = month <= 2 || (month === 3 && adhik) || (month >= 11 && b.month <= 2);
  const chaitraYear = b.year + (before ? 56 : 57), shaka = chaitraYear - 135;
  const nakshatra = c.nakshatra[1], charan = c.pada[1];
  const position = moon / (360 / 27), first = Math.trunc(position) % 9;
  const diff = moon - sun, tithiIdx = S.tithiOf(diff), yogaIdx = S.yogaOf(sun + moon);
  return {
    sunrise: rise, sunset: set, isDay: rise !== null && set !== null ? millis >= rise && millis < set : null,
    sinceSunrise: rise !== null ? (millis - rise) / 60_000 : null,
    palabha: 12 * Math.tan(Math.min(Math.max(b.lat, -66), 66) * Math.PI / 180),
    sunSign: signIndex, sunDegree: sun % 30,
    sankranti: S.nextCrossing(millis - 31 * DAY, signIndex * 30, 0.9856, S.siderealSun),
    uttarayana: [9, 10, 11, 0, 1, 2].includes(signIndex),
    ritu: [[11, 0], [1, 2], [3, 4], [5, 6], [7, 8], [9, 10]].findIndex((p) => p.includes(signIndex)),
    lunarMonth: month, adhikMonth: adhik, krishnaPaksha: tithiIdx >= 15,
    vikram: vikramFromChaitraYear(chaitraYear, month, adhik, gujaratiYear), shaka,
    // Prabhava is 0; Shaka 1947 (Chaitra 2025) was Vishvavasu, the 39th.
    samvatsara: ((shaka - 1909) % 60 + 60) % 60,
    charan, syllable: nakshatra * 4 + charan - 1,
    dashaLord: ORDER[first][0], dashaYears: ORDER[first][1], dashaServed: position - Math.trunc(position),
    tithiEnd: S.tithiSpan(tithiIdx, millis).end, nakshatraEnd: S.nakshatraSpan(nakshatra, millis).end, yogaEnd: S.yogaSpan(yogaIdx, millis).end,
    nextYoga: (yogaIdx + 1) % 27,
  };
}
