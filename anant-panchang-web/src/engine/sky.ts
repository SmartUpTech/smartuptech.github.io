// Port of the app's astro/Sky.kt, MoonSeries.kt and DeltaT.kt: the one place the Sun, Moon, ayanamsa, tithi, nakshatra,
// yoga, karana, sunrise, moonrise, lunar month, ascendant and Sankranti are calculated. Keep in step with docs/17_Calculations.md
// of the app. Epoch milliseconds throughout (UT unless a name says Terrestrial Time).
import { AstroTime, Body, Equator, Ecliptic, GeoVector, Horizon, MakeTime, Observer, SearchAltitude, SearchRiseSet, SunPosition } from 'astronomy-engine';
import { MAIN, EXTRA } from './moonTerms.ts';

const HOUR = 3_600_000, DAY = 24 * HOUR, RAD = Math.PI / 180;
export const J2000 = 2451545.0;
export interface Span { start: number; end: number }

export const normalize = (d: number) => ((d % 360) + 360) % 360;
export const julianDay = (ms: number) => ms / 86_400_000 + 2440587.5;
export const millisOfJulianDay = (jd: number) => Math.trunc((jd - 2440587.5) * 86_400_000);
const time = (ms: number): AstroTime => MakeTime(new Date(ms));

// ---- Delta T (DeltaT.kt) ------------------------------------------------------------------------------------------
const FIRST_YEAR = 2005, YEAR_MS = 31_556_952_000;
const TABLE = [64.69, 64.85, 65.15, 65.46, 65.78, 66.07, 66.32, 66.60, 66.91, 67.28, 67.64, 68.10, 68.59, 68.97, 69.22, 69.36, 69.36, 69.29, 69.20, 69.18,
  69.14, 69.11, 69.10, 69.08, 69.07, 69.08, 69.09, 69.12, 69.16, 69.20, 69.26, 69.33, 69.41, 69.51, 69.61, 69.72, 69.85, 69.98, 70.13, 70.28,
  70.45, 70.63, 70.81, 71.01, 71.22, 71.44];
const polynomial = (ut: number) => { const t = time(ut); return (t.tt - t.ut) * 86_400; };
export function deltaTSeconds(ut: number): number {
  const year = 1970 + ut / YEAR_MS;
  if (year < FIRST_YEAR) return polynomial(ut);
  const last = TABLE.length - 1, pos = year - FIRST_YEAR;
  if (pos >= last) return TABLE[last] + polynomial(ut) - polynomial(Math.trunc((FIRST_YEAR + last - 1970) * YEAR_MS));
  const i = Math.trunc(pos);
  return TABLE[i] + (TABLE[i + 1] - TABLE[i]) * (pos - i);
}
export const deltaTHours = (jdUt: number) => deltaTSeconds(millisOfJulianDay(jdUt)) / 3600;
export const terrestrialJulianDay = (ms: number) => julianDay(ms) + deltaTSeconds(ms) / 86_400;

// ---- Moon (MoonSeries.kt) -----------------------------------------------------------------------------------------
const fix360 = (v: number) => { let x = v; while (x < 0) x += 360; while (x > 360) x -= 360; return x; };
function driftCorrection(t: number): number {
  const c = Math.max(Math.min(t, 1.5) - 0.9998, -1.0);
  return 0.956 + 2.723 * c + 1.461 * c * c;
}
/** Apparent longitude of the Moon (degrees, not reduced), true equinox of date. [jd] is Julian day in TT. */
export function moonSeries(jd: number, nutation: number): number {
  const tdays = jd - 2415020, t = tdays / 36525, t2 = t * t, t3 = t * t * t;
  const l = 270.4337361 + 13.176396544528099 * tdays - 5.86 * t2 / 3600 + 0.0068 * t3 / 3600;
  let d = 350.7374861110581 + 445267.1142166667 * t - t2 * 1.436111132303874e-3 + 0.0000018888889 * t3;
  const pe = 334.329556 + 14648522.52 * t / 3600 - 37.17 * t2 / 3600 - 0.045 * t3 / 3600;
  let ms = 358.4758333333334 + 35999.04974999958 * t - t2 * 1.500000059604645e-4 - t3 * 3.3333333623078e-6;
  let ml = fix360(l - pe);
  const om = 259.183275 - 6962911.23 * t / 3600 + 7.48 * t2 / 3600 + 0.008 * t3 / 3600;
  let f = fix360(l - om);
  const r2rad = 360.0 * RAD, tb = tdays * 1e-12, t2c = tdays * tdays * 1e-16;
  const a1 = Math.sin(r2rad * (0.53733431 - 10104982 * tb + 191 * t2c));
  const a2 = Math.sin(r2rad * (0.71995354 - 147094228 * tb + 43 * t2c));
  const c2 = Math.cos(r2rad * (0.71995354 - 147094228 * tb + 43 * t2c));
  const a3 = Math.sin(r2rad * (0.14222222 + 1536238 * tb));
  const a4 = Math.sin(r2rad * (0.48398132 - 147269147 * tb + 43 * t2c));
  const c4 = Math.cos(r2rad * (0.48398132 - 147269147 * tb + 43 * t2c));
  const a5 = Math.sin(r2rad * (0.52453688 - 147162675 * tb + 43 * t2c));
  const a6 = Math.sin(r2rad * (0.84536324 - 11459387 * tb));
  const a7 = Math.sin(r2rad * (0.23363774 + 1232723 * tb + 191 * t2c));
  const a8 = Math.sin(r2rad * (0.58750000 + 9050118 * tb));
  const a9 = Math.sin(r2rad * (0.61043085 - 67718733 * tb));
  const dlm = 0.84 * a3 + 0.31 * a7 + 14.27 * a1 + 7.261 * a2 + 0.282 * a4 + 0.237 * a6;
  const dpm = -2.1 * a3 - 2.076 * a2 - 0.840 * a4 - 0.593 * a6;
  const dkm = 0.63 * a3 + 95.96 * a2 + 15.58 * a4 + 1.86 * a5;
  const dls = -6.4 * a3 - 0.27 * a8 - 1.89 * a6 + 0.20 * a9;
  let dgc = (-4.318 * c2 - 0.698 * c4) / 3600.0 / 360.0;
  dgc = 1.000002708 + 139.978 * dgc;
  ml = RAD * (ml + (dlm - dpm) / 3600.0);
  ms = RAD * (ms + dls / 3600.0);
  f = RAD * (f + (dlm - dkm) / 3600.0);
  d = RAD * (d + (dlm - dls) / 3600.0);
  let lk = 0, lk1 = 0;
  const i1corr = 1.0 - 6.8320e-8 * tdays, i2corr = dgc * dgc;
  for (const term of MAIN) {
    const arg = term[0] * ml + term[1] * ms + term[2] * f + term[3] * d;
    let s = Math.sin(arg);
    if (term[1] !== 0) { s *= i1corr; if (term[1] === 2 || term[1] === -2) s *= i1corr; }
    if (term[2] !== 0) s *= i2corr;
    lk += term[4] * s;
  }
  for (const term of EXTRA) lk1 += term[0] * Math.sin(term[1] * ml + term[2] * ms + term[3] * f + term[4] * d);
  let dlid = 0.822 * Math.sin(r2rad * (0.32480 - 0.0017125594 * tdays));
  dlid += 0.307 * Math.sin(r2rad * (0.14905 - 0.0034251187 * tdays));
  dlid += 0.348 * Math.sin(r2rad * (0.68266 - 0.0006873156 * tdays));
  dlid += 0.662 * Math.sin(r2rad * (0.65162 + 0.0365724168 * tdays));
  dlid += 0.643 * Math.sin(r2rad * (0.88098 - 0.0025069941 * tdays));
  dlid += 1.137 * Math.sin(r2rad * (0.85823 + 0.0364487270 * tdays));
  dlid += 0.436 * Math.sin(r2rad * (0.71892 + 0.0362179180 * tdays));
  dlid += 0.327 * Math.sin(r2rad * (0.97639 + 0.0001734910 * tdays));
  return l + nutation + (dlm + lk + lk1 + dlid + driftCorrection(t)) / 3600.0;
}

// ---- Sun, Moon, ayanamsa -------------------------------------------------------------------------------------------
export const meanNode = (jd: number) => { const t = (jd - J2000) / 36525; return 125.04452 - 1934.136261 * t + 0.0020708 * t * t; };
function nutationArguments(jd: number): [number, number, number] {
  const t = (jd - J2000) / 36525;
  return [meanNode(jd) * RAD, 2 * (280.4665 + 36000.7698 * t) * RAD, 2 * (218.3165 + 481267.8813 * t) * RAD];
}
export function nutationAt(jd: number): number {
  const [o, s, m] = nutationArguments(jd);
  return (-17.20 * Math.sin(o) - 1.32 * Math.sin(s) - 0.23 * Math.sin(m) + 0.21 * Math.sin(2 * o)) / 3600;
}
export const nutation = (ms: number) => nutationAt(julianDay(ms));
export function nutationInObliquity(ms: number): number {
  const [o, s, m] = nutationArguments(julianDay(ms));
  return (9.20 * Math.cos(o) + 0.57 * Math.cos(s) + 0.10 * Math.cos(m) - 0.09 * Math.cos(2 * o)) / 3600;
}
export function ayanamsaAt(jd: number): number {
  const c = (jd - J2000) / 36525;
  return 23.857092354 + (5028.796195 * c + 1.1054348 * c * c) / 3600 + nutationAt(jd);
}
export const sunAt = (jdTt: number) => normalize(SunPosition(AstroTime.FromTerrestrialTime(jdTt - J2000)).elon);
export const moonAt = (jdTt: number) => normalize(moonSeries(jdTt, nutationAt(jdTt)));
export const sun = (ms: number) => sunAt(terrestrialJulianDay(ms));
export const moon = (ms: number) => moonAt(terrestrialJulianDay(ms));
export const siderealSun = (ms: number) => normalize(sun(ms) - ayanamsaAt(julianDay(ms)));
export const siderealMoon = (ms: number) => normalize(moon(ms) - ayanamsaAt(julianDay(ms)));
export const elongation = (ms: number) => normalize(moon(ms) - sun(ms));
export const yogaAngle = (ms: number) => normalize(siderealSun(ms) + siderealMoon(ms));

export const tithiOf = (e: number) => Math.floor(normalize(e) / 12) % 30;
export const nakshatraOf = (m: number) => Math.floor(normalize(m) * 27 / 360) % 27;
export const yogaOf = (a: number) => Math.floor(normalize(a) * 27 / 360) % 27;
export const karanaOf = (e: number) => Math.floor(normalize(e) / 6) % 60;
export const tithi = (ms: number) => tithiOf(elongation(ms));
export const nakshatra = (ms: number) => nakshatraOf(siderealMoon(ms));
export const yoga = (ms: number) => yogaOf(yogaAngle(ms));
export const karana = (ms: number) => karanaOf(elongation(ms));
export const isBhadra = (ms: number) => { const k = karana(ms); return k >= 1 && k <= 56 && (k - 1) % 7 === 6; };
export const isFixedKarana = (ms: number) => karana(ms) >= 57;
export const signIndex = (lon: number) => Math.floor(normalize(lon) / 30) % 12;
export const sunSign = (ms: number) => signIndex(siderealSun(ms));

// ---- Crossings and spans --------------------------------------------------------------------------------------------
const TITHI_RATE = 12.19, NAKSHATRA_RATE = 13.18, YOGA_RATE = 14.17;
type Angle = (ms: number) => number;
export function crossingNear(seed: number, target: number, rate: number, angle: Angle): number {
  let guess = seed;
  for (let i = 0; i < 8; i++) { const err = normalize(target - angle(guess) + 180) - 180; guess += Math.trunc(err / rate * DAY); }
  return guess;
}
export const nextCrossing = (from: number, target: number, rate: number, angle: Angle) =>
  crossingNear(from + Math.trunc(normalize(target - angle(from)) / rate * DAY), target, rate, angle);
function divisionSpan(index: number, width: number, rate: number, around: number, angle: Angle): Span {
  const offset = normalize(index * width + width / 2 - angle(around) + 180) - 180;
  const centre = around + Math.trunc(offset / rate * DAY), half = Math.trunc(width / 2 / rate * DAY);
  return { start: crossingNear(centre - half, normalize(index * width), rate, angle), end: crossingNear(centre + half, normalize((index + 1) * width), rate, angle) };
}
export const tithiSpan = (i: number, around: number) => divisionSpan(i, 12, TITHI_RATE, around, elongation);
export const karanaSpan = (i: number, around: number) => divisionSpan(i, 6, TITHI_RATE, around, elongation);
export const nakshatraSpan = (i: number, around: number) => divisionSpan(i, 360 / 27, NAKSHATRA_RATE, around, siderealMoon);
export const yogaSpan = (i: number, around: number) => divisionSpan(i, 360 / 27, YOGA_RATE, around, yogaAngle);

export function bhadra(window: Span): Span[] {
  const spans: Span[] = [];
  let index = Math.floor(elongation(window.start) / 6);
  let start = nextCrossing(window.start - 14 * HOUR, index * 6, TITHI_RATE, elongation);
  while (start < window.end) {
    const end = nextCrossing(start + HOUR, normalize((index + 1) * 6), TITHI_RATE, elongation);
    if (index >= 1 && index <= 56 && (index - 1) % 7 === 6 && end > window.start) spans.push({ start, end });
    start = end; index = (index + 1) % 60;
  }
  return spans;
}

// ---- Ascendant ----------------------------------------------------------------------------------------------------
export function tropicalAscendant(ms: number, lat: number, lon: number): number {
  const jd = julianDay(ms), t = (jd - J2000) / 36525;
  const meanObl = 23.439291 - 0.0130042 * t;
  const sidereal = 280.46061837 + 360.98564736629 * (jd - J2000) + 0.000387933 * t * t + nutation(ms) * Math.cos(meanObl * RAD);
  const ramc = normalize(sidereal + lon) * RAD;
  const obl = (meanObl + nutationInObliquity(ms)) * RAD;
  const phi = Math.min(Math.max(lat, -89.9), 89.9) * RAD;
  return normalize(Math.atan2(Math.cos(ramc), -(Math.sin(ramc) * Math.cos(obl) + Math.tan(phi) * Math.sin(obl))) / RAD);
}
export const lagna = (ms: number, lat: number, lon: number) => signIndex(tropicalAscendant(ms, lat, lon) - ayanamsaAt(julianDay(ms)));
export function lagnaSpan(sign: number, window: Span, lat: number, lon: number): Span | null {
  const rising = (at: number) => lagna(at, lat, lon) === sign;
  const edge = (before: number, after: number) => { let lo = before, hi = after; while (hi - lo > 1000) { const mid = Math.trunc((lo + hi) / 2); if (rising(mid) === rising(lo)) lo = mid; else hi = mid; } return hi; };
  const step = 5 * 60_000;
  let at = window.start;
  while (at < window.end && !rising(at)) at += step;
  if (at >= window.end) return null;
  const start = at === window.start ? window.start : edge(at - step, at);
  while (at < window.end && rising(at)) at += step;
  const end = rising(Math.min(at, window.end)) ? window.end : edge(at - step, at);
  return { start, end: Math.min(end, window.end) };
}
export const sankranti = (sign: number, around: number) => nextCrossing(around - 10 * DAY, sign * 30, 0.9856, siderealSun);

// ---- Rise and set ---------------------------------------------------------------------------------------------------
const ok = (lat: number, lon: number) => Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) <= 90;
export function moonHorizon(from: number, lat: number, lon: number, rising: boolean): number | null {
  if (!ok(lat, lon)) return null;
  const t = SearchAltitude(Body.Moon, new Observer(lat, lon, 0), rising ? +1 : -1, time(from), 1.5, 0.0);
  return t ? t.date.getTime() : null;
}
export function sunHorizon(from: number, lat: number, lon: number, rising: boolean): number | null {
  if (!ok(lat, lon)) return null;
  const t = SearchRiseSet(Body.Sun, new Observer(lat, lon, 0), rising ? +1 : -1, time(from), 1.5, 0.0);
  return t ? t.date.getTime() : null;
}

// ---- Lunar month ----------------------------------------------------------------------------------------------------
export interface LunarMonth { opening: number; closing: number; sign: number; adhik: boolean }
export const nextPhase = (from: number, full: boolean) => nextCrossing(from, full ? 180 : 0, TITHI_RATE, elongation);
export function newMoonBefore(ms: number): number {
  const guess = ms - Math.trunc(elongation(ms) / TITHI_RATE * DAY);
  return nextCrossing(guess - 2 * DAY, 0, TITHI_RATE, elongation);
}
export function lunarMonthAt(ms: number): LunarMonth {
  const opening = newMoonBefore(ms), closing = newMoonBefore(opening + 31 * DAY), sign = sunSign(opening);
  return { opening, closing, sign, adhik: sign === sunSign(closing) };
}

// ---- A date's events at a place -------------------------------------------------------------------------------------
/** UTC millis of local mean solar midnight at [lon] for the calendar date. */
export const solarDayStart = (year: number, month0: number, day: number, lon: number) => Date.UTC(year, month0, day) - Math.round(lon * 4 * 60 * 1000);
function sunEventOnDay(dayStart: number, lat: number, lon: number, rising: boolean): number | null {
  const at = sunHorizon(dayStart, lat, lon, rising);
  return at === null || at >= dayStart + DAY ? null : at;
}
export interface SunMoon { sunrise: number | null; sunset: number | null; sunriseNext: number | null; sunsetPrev: number | null; moonrise: number | null; moonset: number | null }
export function sunMoonOfDate(year: number, month0: number, day: number, lat: number, lon: number): SunMoon {
  const dayStart = solarDayStart(year, month0, day, lon);
  const sunrise = sunEventOnDay(dayStart, lat, lon, true), sunset = sunEventOnDay(dayStart, lat, lon, false);
  const sunsetPrev = sunEventOnDay(dayStart - DAY, lat, lon, false);
  const sunriseNext = sunHorizon(dayStart + DAY + 1000, lat, lon, true);
  const noon = dayStart + DAY / 2;
  let moonrise: number | null = null, moonset: number | null = null;
  const first = moonHorizon(noon - 18 * HOUR, lat, lon, true);
  if (first !== null) {
    const second = moonHorizon(first + 60_000, lat, lon, true);
    moonrise = Math.abs(first - noon) < (second !== null ? Math.abs(second - noon) : Infinity) ? first : second;
    if (moonrise !== null) moonset = moonHorizon(moonrise + 60_000, lat, lon, false);
  }
  return { sunrise, sunset, sunriseNext, sunsetPrev, moonrise, moonset };
}
export const sunriseMillis = (y: number, m0: number, d: number, lat: number, lon: number) => sunEventOnDay(solarDayStart(y, m0, d, lon), lat, lon, true);

// ---- Planets (Kundli) and Asta ----------------------------------------------------------------------------------------
export const planetLongitude = (body: Body, ms: number) => Ecliptic(GeoVector(body, time(ms), true)).elon;
function altitude(body: Body, ms: number, o: Observer): number {
  const t = time(ms), p = Equator(body, t, o, true, true);
  return Horizon(t, o, p.ra, p.dec, 'normal').altitude;
}
function isVisible(body: Body, sunrise: number, sunset: number, o: Observer, morning: number, evening: number): boolean {
  const seen = (from: number, to: number, depression: number) => {
    for (let at = from; at <= to; at += 2 * 60_000) if (altitude(Body.Sun, at, o) <= -depression && altitude(body, at, o) >= 0) return true;
    return false;
  };
  return seen(sunrise - 3 * HOUR, sunrise, morning) || seen(sunset, sunset + 3 * HOUR, evening);
}
function isAsta(body: Body, sunrise: number, sunset: number, o: Observer, morning: number, evening: number): boolean {
  const apart = Math.abs(normalize(planetLongitude(body, sunrise) - planetLongitude(Body.Sun, sunrise) + 180) - 180);
  return apart < 25 && !isVisible(body, sunrise, sunset, o, morning, evening);
}
export function shukraGuruAsta(sunrise: number, sunset: number, lat: number, lon: number): boolean {
  const o = new Observer(lat, lon, 0);
  const near = [-3, -2, -1, 0, 1, 2, 3];
  if (near.some((i) => isAsta(Body.Jupiter, sunrise - i * DAY, sunset - i * DAY, o, 9.6, 7.4))) return true;
  return near.some((i) => isAsta(Body.Venus, sunrise - i * DAY, sunset - i * DAY, o, 6.2, 5.7));
}
