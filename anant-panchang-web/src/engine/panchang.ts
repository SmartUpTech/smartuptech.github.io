// The Panchang of one day for one place: the Anant Panchang app engine (PanchangCalculator.calculate, app mode).
// The day runs from the place's own sunrise to the next day's sunrise (06:00 local where the Sun does not rise).
import { PanchangMath, fix360 } from './math.ts';
import type { Span } from './math.ts';
import { sunriseMillis } from './sunmoon.ts';
import { offsetMs, zonedLocalToEpoch } from './tz.ts';

export interface Entry { name: number; start: number; end: number }

export interface Masa { number: number; adhik: boolean; krishna: boolean }

export interface PanchangDay {
  /** Start and end (epoch ms) of the Panchang day: sunrise to next sunrise. */
  dayStart: number;
  dayEnd: number;
  /** Elements that fall in the day, in order. tithi 0..29, nakshatra 0..26, yoga 0..26, karana as the app numbers them. */
  tithis: Entry[];
  nakshatras: Entry[];
  yogas: Entry[];
  karanas: Entry[];
  tithiNext: Entry | null;
  nakshatraNext: Entry | null;
  yogaNext: Entry | null;
  karanaNext: Entry | null;
  /** Moon sign 0..11 (Aries..Pisces) and Sun sign 0..11, sidereal, at the day start. */
  moonRaasi: number;
  sunRaasi: number;
  masa: Masa;
}

const POLAR_LATITUDE = 65.5;
const MS_DAY = 86400000;

function anchor(year: number, month: number, day: number, zone: string, lat: number, lon: number) {
  const ms = Math.abs(lat) > POLAR_LATITUDE ? null : sunriseMillis(year, month - 1, day, lat, lon);
  const instant = ms !== null ? ms : zonedLocalToEpoch(zone, year, month, day, 6, 0);
  return { jdut: instant / MS_DAY + 2440587.5, tzone: offsetMs(zone, instant) / 3600000, instant };
}

function yogaIndex(z: number): number {
  let ny = Math.floor(z * 6 / 80);
  while (ny < 0) ny += 27;
  while (ny > 26) ny -= 27;
  return ny;
}

function karanaName(nk: number): number {
  if (nk === 0) return 10;
  if (nk >= 57) return nk - 50;
  return (nk - 1) - Math.floor((nk - 1) / 7) * 7;
}

function masaAt(m: PanchangMath, jd: number, tithi: number): Masa {
  let k = Math.floor(((jd - 2415020) / 365.25) * 12.3685);
  while (m.novolun(jd, k) <= jd + 0.0001) k += 1;
  while (m.novolun(jd, k - 1) > jd + 0.0001) k -= 1;
  if (tithi >= 0 && tithi <= 14 && m.novolun(jd, k) - jd < 2) k += 1;
  if (tithi >= 15 && jd - m.novolun(jd, k - 1) < 2) k -= 1;
  const signAt = (nm: number) => Math.floor(fix360(m.sun(nm) + m.calcayan(nm)) / 30);
  const opening = signAt(m.novolun(jd, k - 1));
  const closing = signAt(m.novolun(jd, k));
  return { number: (opening + 3) % 12 + 1, adhik: opening === closing, krishna: tithi >= 15 };
}

export function calculatePanchang(year: number, month: number, day: number, zone: string, lat: number, lon: number): PanchangDay {
  const m = new PanchangMath();
  const a = anchor(year, month, day, zone, lat, lon);
  const nextDate = new Date(Date.UTC(year, month - 1, day + 1));
  const b = anchor(nextDate.getUTCFullYear(), nextDate.getUTCMonth() + 1, nextDate.getUTCDate(), zone, lat, lon);
  let tzone = a.tzone;
  m.instantTzone = tzone;
  const jdut = a.jdut;
  const endUt = b.jdut;
  m.dt = m.dTime(jdut);
  const jd = jdut + m.dt / 24;
  m.ayanamsa = m.calcayan(jd);
  const lmoon = m.moon(jd);
  const lsun = m.sun(jd);
  const endJd = endUt + m.dTime(endUt) / 24;
  const inDay = (c: number) => c - 0.0007 < endJd;
  const nextStart = (end: number) => m.instantJulian(end) + 0.0007;
  const wrap = (name: number, s: Span): Entry => ({ name, start: s.start, end: s.end });

  const tithis: Entry[] = [];
  let curr = jd;
  for (let safety = 0; inDay(curr) && safety < 5; safety++) {
    let lm = m.moon(curr);
    const ls = m.sun(curr);
    if (lm < ls) lm += 360;
    const nt = Math.floor((lm - ls) / 12);
    const res = m.tithi(curr, nt, tzone, 12);
    tithis.push(wrap(nt, res));
    curr = nextStart(res.end);
  }
  const nakshatras: Entry[] = [];
  curr = jd;
  for (let safety = 0; inDay(curr) && safety < 5; safety++) {
    const lm = fix360(m.moon(curr) + m.calcayan(curr));
    const nn = Math.floor(lm * 6 / 80);
    const res = m.nakshatra(curr, nn, tzone);
    nakshatras.push(wrap(nn, res));
    curr = nextStart(res.end);
  }
  const yogas: Entry[] = [];
  curr = jd;
  for (let safety = 0; inDay(curr) && safety < 5; safety++) {
    m.moon(curr); m.sun(curr);
    const ayanY = m.calcayan(curr);
    const zyoga = m.yogaSum(ayanY);
    const ny = yogaIndex(zyoga);
    const res = m.yoga(curr, zyoga, tzone);
    yogas.push(wrap(ny, res));
    curr = nextStart(res.end);
  }
  const karanas: Entry[] = [];
  curr = jd;
  for (let safety = 0; inDay(curr) && safety < 5; safety++) {
    let lm = m.moon(curr);
    const ls = m.sun(curr);
    if (lm < ls) lm += 360;
    const nk = Math.floor((lm - ls) / 6);
    const res = m.tithi(curr, nk, tzone, 6);
    karanas.push(wrap(karanaName(nk), res));
    curr = nextStart(res.end);
  }

  const after = (list: Entry[]) => nextStart(list[list.length - 1].end);
  let tithiNext: Entry | null = null, nakshatraNext: Entry | null = null, yogaNext: Entry | null = null, karanaNext: Entry | null = null;
  if (tithis.length) {
    const jdt = after(tithis);
    let mt = m.moon(jdt);
    const st = m.sun(jdt);
    if (mt < st) mt += 360;
    const t = Math.floor((mt - st) / 12);
    tithiNext = wrap(t, m.tithi(jdt, t, tzone, 12));
  }
  if (nakshatras.length) {
    const jdn = after(nakshatras);
    const n = Math.floor(fix360(m.moon(jdn) + m.calcayan(jdn)) * 6 / 80);
    nakshatraNext = wrap(n, m.nakshatra(jdn, n, tzone));
  }
  if (yogas.length) {
    const jdy = after(yogas);
    m.moon(jdy); m.sun(jdy);
    const zy = m.yogaSum(m.calcayan(jdy));
    yogaNext = wrap(yogaIndex(zy), m.yoga(jdy, zy, tzone));
  }
  if (karanas.length) {
    const jdk = after(karanas);
    let mk = m.moon(jdk);
    const sk = m.sun(jdk);
    if (mk < sk) mk += 360;
    const k = Math.floor((mk - sk) / 6);
    karanaNext = wrap(karanaName(k), m.tithi(jdk, k, tzone, 6));
  }
  // masaAt moves the engine's moon/sun state, so the day's own signs are read first.
  const moonRaasi = Math.floor(Math.abs(fix360(lmoon + m.ayanamsa)) / 30);
  const sunRaasi = Math.floor(fix360(lsun + m.ayanamsa) / 30);
  const masa = masaAt(m, jd, tithis.length ? tithis[0].name : -1);
  return { dayStart: a.instant, dayEnd: b.instant, tithis, nakshatras, yogas, karanas, tithiNext, nakshatraNext, yogaNext, karanaNext, moonRaasi, sunRaasi, masa };
}
