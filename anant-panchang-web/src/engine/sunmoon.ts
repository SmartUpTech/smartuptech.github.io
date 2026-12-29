import { Body, Observer, SearchAltitude, MakeTime } from 'astronomy-engine';

// Port of SunMoonCalculator.java (T. Alonso Albi, OAN Spain) and the parts of SunMoonHelper.java that the
// Anant Panchang app uses for sunrise, sunset, moonrise and moonset.
const RAD_TO_DEG = 180.0 / Math.PI;
const DEG_TO_RAD = 1.0 / RAD_TO_DEG;
const RAD_TO_HOUR = 180.0 / (15.0 * Math.PI);
const RAD_TO_DAY = RAD_TO_HOUR / 24.0;
const AU = 149597870.691;
const EARTH_RADIUS = 6378.1366;
const TWO_PI = 2.0 * Math.PI;
const TWO_PI_INVERSE = 1.0 / (2.0 * Math.PI);
const FOUR_PI = 4.0 * Math.PI;
const PI_OVER_TWO = Math.PI / 2.0;
const SIDEREAL_DAY_LENGTH = 1.00273781191135448;
const JULIAN_DAYS_PER_CENTURY = 36525.0;
const SECONDS_PER_DAY = 86400;
const J2000 = 2451545.0;
const t = Math.trunc;

export function normalizeRadians(r: number): number {
  if (r < 0 && r >= -TWO_PI) return r + TWO_PI;
  if (r >= TWO_PI && r < FOUR_PI) return r - TWO_PI;
  if (r >= 0 && r < TWO_PI) return r;
  r -= TWO_PI * Math.floor(r * TWO_PI_INVERSE);
  if (r < 0.0) r += TWO_PI;
  return r;
}

/** Julian day (UT) to epoch milliseconds, the way Calendar fields set from getDate() give them (seconds cut). */
export function jdToMillis(jd: number): number {
  if (jd < 2299160.0 && jd >= 2299150.0) throw new Error('invalid julian day ' + jd);
  const Z = Math.floor(jd + 0.5);
  const F = jd + 0.5 - Z;
  let A = Z;
  if (Z >= 2299161) {
    const a = t((Z - 1867216.25) / 36524.25);
    A += 1 + a - t(a / 4);
  }
  const B = A + 1524;
  const C = t((B - 122.1) / 365.25);
  const D = t(C * 365.25);
  const E = t((B - D) / 30.6001);
  const exactDay = F + B - D - t(30.6001 * E);
  const day = t(exactDay);
  const month = E < 14 ? E - 1 : E - 13;
  let year = C - 4715;
  if (month > 2) year--;
  const h = ((exactDay - day) * SECONDS_PER_DAY) / 3600.0;
  const hour = t(h);
  const m = (h - hour) * 60.0;
  const minute = t(m);
  const second = t((m - minute) * 60.0);
  return Date.UTC(year, month - 1, day, hour, minute, second);
}

export class SunMoonCalculator {
  sunRise = 0; sunSet = 0; sunTransit = 0;
  moonRise = 0; moonSet = 0; moonTransit = 0; moonAge = 0;
  private jd_UT = 0; private t = 0; private obsLon: number; private obsLat: number; private TTminusUT = 0;
  private slongitude = 0; private sanomaly = 0;

  constructor(year: number, month: number, day: number, h: number, m: number, s: number, obsLon: number, obsLat: number) {
    const julian = year < 1582 || (year === 1582 && month <= 10);
    const D = day;
    let M = month;
    let Y = year;
    if (M < 3) { Y--; M += 12; }
    const A = t(Y / 100);
    const B = julian ? 0 : 2 - A + t(A / 4);
    const dayFraction = (h + (m + (s / 60.0)) / 60.0) / 24.0;
    const jd = dayFraction + t(365.25 * (Y + 4716)) + t(30.6001 * (M + 1)) + D + B - 1524.5;
    if (jd < 2299160.0 && jd >= 2299150.0) throw new Error('invalid julian day ' + jd);

    this.TTminusUT = 0;
    if (year > -600 && year < 2200) {
      const x = year + (month - 1 + day / 30.0) / 12.0;
      const x2 = x * x, x3 = x2 * x, x4 = x3 * x;
      if (year < 1600) {
        this.TTminusUT = 10535.328003326353 - 9.995238627481024 * x + 0.003067307630020489 * x2 - 7.76340698361363E-6 * x3 + 3.1331045394223196E-9 * x4 +
          8.225530854405553E-12 * x2 * x3 - 7.486164715632051E-15 * x4 * x2 + 1.9362461549678834E-18 * x4 * x3 - 8.489224937827653E-23 * x4 * x4;
      } else {
        this.TTminusUT = -1027175.3477559977 + 2523.256625418965 * x - 1.885686849058459 * x2 + 5.869246227888417E-5 * x3 + 3.3379295816475025E-7 * x4 +
          1.7758961671447929E-10 * x2 * x3 - 2.7889902806153024E-13 * x2 * x4 + 1.0224295822336825E-16 * x3 * x4 - 1.2528102370680435E-20 * x4 * x4;
      }
    }
    this.obsLon = obsLon;
    this.obsLat = obsLat;
    this.setUTDate(jd);
  }

  private setUTDate(jd: number) {
    this.jd_UT = jd;
    this.t = (jd + this.TTminusUT / SECONDS_PER_DAY - J2000) / JULIAN_DAYS_PER_CENTURY;
  }

  calcSunAndMoon() {
    const jd = this.jd_UT;
    let out = this.doCalc(this.getSun());
    this.sunRise = out[2]; this.sunSet = out[3]; this.sunTransit = out[4];
    const sa = this.sanomaly, sl = this.slongitude;
    let niter = 3;
    this.sunRise = this.obtain(this.sunRise, 2, niter, true);
    this.sunSet = this.obtain(this.sunSet, 3, niter, true);
    this.sunTransit = this.obtain(this.sunTransit, 4, niter, true);
    if (this.sunTransit !== -1) { this.setUTDate(this.sunTransit); this.doCalc(this.getSun()); }

    this.setUTDate(jd);
    this.sanomaly = sa; this.slongitude = sl;
    out = this.doCalc(this.getMoon());
    this.moonRise = out[2]; this.moonSet = out[3]; this.moonTransit = out[4];
    const ma = this.moonAge;
    niter = 5;
    this.moonRise = this.obtain(this.moonRise, 2, niter, false);
    this.moonSet = this.obtain(this.moonSet, 3, niter, false);
    this.moonTransit = this.obtain(this.moonTransit, 4, niter, false);
    if (this.moonTransit !== -1) { this.setUTDate(this.moonTransit); this.getSun(); this.doCalc(this.getMoon()); }
    this.setUTDate(jd);
    this.sanomaly = sa; this.slongitude = sl;
    this.moonAge = ma;
  }

  private getSun(): number[] {
    const T = this.t;
    const lon = (280.46645 + 36000.76983 * T + .0003032 * T * T);
    const anom = (357.5291 + 35999.0503 * T - .0001559 * T * T - 4.8E-07 * T * T * T);
    this.sanomaly = anom * DEG_TO_RAD;
    let c = (1.9146 - .004817 * T - .000014 * T * T) * Math.sin(this.sanomaly);
    c = c + (.019993 - .000101 * T) * Math.sin(2 * this.sanomaly);
    c = c + .00029 * Math.sin(3.0 * this.sanomaly);
    const M1 = (124.90 - 1934.134 * T + 0.002063 * T * T) * DEG_TO_RAD;
    const M2 = (201.11 + 72001.5377 * T + 0.00057 * T * T) * DEG_TO_RAD;
    const d = -.00569 - .0047785 * Math.sin(M1) - .0003667 * Math.sin(M2);
    this.slongitude = lon + c + d;
    const slatitude = 0;
    const ecc = .016708617 - 4.2037E-05 * T - 1.236E-07 * T * T;
    const v = this.sanomaly + c * DEG_TO_RAD;
    const sdistance = 1.000001018 * (1.0 - ecc * ecc) / (1.0 + ecc * Math.cos(v));
    return [this.slongitude, slatitude, sdistance, Math.atan(696000 / (AU * sdistance))];
  }

  private getMoon(): number[] {
    const T = this.t;
    const sanomaly = this.sanomaly;
    const phase = normalizeRadians((297.8502042 + 445267.1115168 * T - 0.00163 * T * T + T * T * T / 538841 - T * T * T * T / 65194000) * DEG_TO_RAD);
    let anomaly = (134.9634114 + 477198.8676313 * T + .008997 * T * T + T * T * T / 69699 - T * T * T * T / 14712000);
    anomaly = anomaly * DEG_TO_RAD;
    let node = (93.2720993 + 483202.0175273 * T - 0.0034029 * T * T - T * T * T / 3526000 + T * T * T * T / 863310000);
    node = node * DEG_TO_RAD;
    const E = 1.0 - (.002495 + 7.52E-06 * (T + 1.0)) * (T + 1.0);
    const S = Math.sin, C = Math.cos;

    let l = (218.31664563 + 481267.8811958 * T - .00146639 * T * T + T * T * T / 540135.03 - T * T * T * T / 65193770.4);
    l += 6.28875 * S(anomaly) + 1.274018 * S(2 * phase - anomaly) + .658309 * S(2 * phase);
    l += 0.213616 * S(2 * anomaly) - E * .185596 * S(sanomaly) - 0.114336 * S(2 * node);
    l += .058793 * S(2 * phase - 2 * anomaly) + .057212 * E * S(2 * phase - anomaly - sanomaly) + .05332 * S(2 * phase + anomaly);
    l += .045874 * E * S(2 * phase - sanomaly) + .041024 * E * S(anomaly - sanomaly) - .034718 * S(phase) - E * .030465 * S(sanomaly + anomaly);
    l += .015326 * S(2 * (phase - node)) - .012528 * S(2 * node + anomaly) - .01098 * S(2 * node - anomaly) + .010674 * S(4 * phase - anomaly);
    l += .010034 * S(3 * anomaly) + .008548 * S(4 * phase - 2 * anomaly);
    l += -E * .00791 * S(sanomaly - anomaly + 2 * phase) - E * .006783 * S(2 * phase + sanomaly) + .005162 * S(anomaly - phase) + E * .005 * S(sanomaly + phase);
    l += .003862 * S(4 * phase) + E * .004049 * S(anomaly - sanomaly + 2 * phase) + .003996 * S(2 * (anomaly + phase)) + .003665 * S(2 * phase - 3 * anomaly);
    l += E * 2.695E-3 * S(2 * anomaly - sanomaly) + 2.602E-3 * S(anomaly - 2 * (node + phase));
    l += E * 2.396E-3 * S(2 * (phase - anomaly) - sanomaly) - 2.349E-3 * S(anomaly + phase);
    l += E * E * 2.249E-3 * S(2 * (phase - sanomaly)) - E * 2.125E-3 * S(2 * anomaly + sanomaly);
    l += -E * E * 2.079E-3 * S(2 * sanomaly) + E * E * 2.059E-3 * S(2 * (phase - sanomaly) - anomaly);
    l += -1.773E-3 * S(anomaly + 2 * (phase - node)) - 1.595E-3 * S(2 * (node + phase));
    l += E * 1.22E-3 * S(4 * phase - sanomaly - anomaly) - 1.11E-3 * S(2 * (anomaly + node));
    let longitude = l;

    const M1 = (124.90 - 1934.134 * T + 0.002063 * T * T) * DEG_TO_RAD;
    const M2 = (201.11 + 72001.5377 * T + 0.00057 * T * T) * DEG_TO_RAD;
    const d = -.0047785 * S(M1) - .0003667 * S(M2);
    longitude += d;

    const Psin = 29.530588853;
    this.moonAge = normalizeRadians((longitude - this.slongitude) * DEG_TO_RAD) * Psin / TWO_PI;

    let parallax = .950724 + .051818 * C(anomaly) + .009531 * C(2 * phase - anomaly);
    parallax += .007843 * C(2 * phase) + .002824 * C(2 * anomaly);
    parallax += 0.000857 * C(2 * phase + anomaly) + E * .000533 * C(2 * phase - sanomaly);
    parallax += E * .000401 * C(2 * phase - anomaly - sanomaly) + E * .00032 * C(anomaly - sanomaly) - .000271 * C(phase);
    parallax += -E * .000264 * C(sanomaly + anomaly) - .000198 * C(2 * node - anomaly);
    parallax += 1.73E-4 * C(3 * anomaly) + 1.67E-4 * C(4 * phase - anomaly);
    const distance = 1.0 / S(parallax * DEG_TO_RAD);

    l = 5.128189 * S(node) + 0.280606 * S(node + anomaly) + 0.277693 * S(anomaly - node);
    l += .173238 * S(2 * phase - node) + .055413 * S(2 * phase + node - anomaly);
    l += .046272 * S(2 * phase - node - anomaly) + .032573 * S(2 * phase + node);
    l += .017198 * S(2 * anomaly + node) + .009267 * S(2 * phase + anomaly - node);
    l += .008823 * S(2 * anomaly - node) + E * .008247 * S(2 * phase - sanomaly - node) + .004323 * S(2 * (phase - anomaly) - node);
    l += .0042 * S(2 * phase + node + anomaly) + E * .003372 * S(node - sanomaly - 2 * phase);
    l += E * 2.472E-3 * S(2 * phase + node - sanomaly - anomaly);
    l += E * 2.222E-3 * S(2 * phase + node - sanomaly);
    l += E * 2.072E-3 * S(2 * phase - node - sanomaly - anomaly);
    const latitude = l;
    return [longitude, latitude, distance * EARTH_RADIUS / AU, Math.atan(1737.4 / (distance * EARTH_RADIUS))];
  }

  private doCalc(pos: number[]): number[] {
    const T = this.t;
    const t2 = T / 100.0;
    let tmp = t2 * (27.87 + t2 * (5.79 + t2 * 2.45));
    tmp = t2 * (-249.67 + t2 * (-39.05 + t2 * (7.12 + tmp)));
    tmp = t2 * (-1.55 + t2 * (1999.25 + t2 * (-51.38 + tmp)));
    tmp = (t2 * (-4680.93 + tmp)) / 3600.0;
    let angle = (23.4392911111111 + tmp) * DEG_TO_RAD;

    const M1 = (124.90 - 1934.134 * T + 0.002063 * T * T) * DEG_TO_RAD;
    const M2 = (201.11 + 72001.5377 * T + 0.00057 * T * T) * DEG_TO_RAD;
    const dd = .002558 * Math.cos(M1) - .00015339 * Math.cos(M2);
    angle += dd * DEG_TO_RAD;

    pos = pos.slice();
    pos[0] *= DEG_TO_RAD;
    pos[1] *= DEG_TO_RAD;
    const cl = Math.cos(pos[1]);
    const x = pos[2] * Math.cos(pos[0]) * cl;
    let y = pos[2] * Math.sin(pos[0]) * cl;
    let z = pos[2] * Math.sin(pos[1]);
    tmp = y * Math.cos(angle) - z * Math.sin(angle);
    z = y * Math.sin(angle) + z * Math.cos(angle);
    y = tmp;

    const jd0 = Math.floor(this.jd_UT - 0.5) + 0.5;
    const T0 = (jd0 - J2000) / JULIAN_DAYS_PER_CENTURY;
    const secs = (this.jd_UT - jd0) * SECONDS_PER_DAY;
    let gmst = (((((-6.2e-6 * T0) + 9.3104e-2) * T0) + 8640184.812866) * T0) + 24110.54841;
    const msday = 1.0 + (((((-1.86e-5 * T0) + 0.186208) * T0) + 8640184.812866) / (SECONDS_PER_DAY * JULIAN_DAYS_PER_CENTURY));
    gmst = (gmst + msday * secs) * (15.0 / 3600.0) * DEG_TO_RAD;
    const lst = gmst + this.obsLon;
    const obsLat = this.obsLat;

    const radiusAU = EARTH_RADIUS / AU;
    const xtopo = x - radiusAU * Math.cos(obsLat) * Math.cos(lst);
    const ytopo = y - radiusAU * Math.cos(obsLat) * Math.sin(lst);
    const ztopo = z - radiusAU * Math.sin(obsLat);

    let ra = 0.0;
    let dec = PI_OVER_TWO;
    if (ztopo < 0.0) dec = -dec;
    if (ytopo !== 0.0 || xtopo !== 0.0) {
      ra = Math.atan2(ytopo, xtopo);
      dec = Math.atan2(ztopo / Math.sqrt(xtopo * xtopo + ytopo * ytopo), 1.0);
    }

    // The 34' standard refraction and the angular radius (pos[3]) of the disk: the upper limb.
    tmp = -(34.0 / 60.0) * DEG_TO_RAD - pos[3];
    tmp = (Math.sin(tmp) - Math.sin(obsLat) * Math.sin(dec)) / (Math.cos(obsLat) * Math.cos(dec));
    if (Math.abs(tmp) > 1.0) tmp = Math.max(-1.0, Math.min(1.0, tmp));
    const celestialHoursToEarthTime = RAD_TO_DAY / SIDEREAL_DAY_LENGTH;

    const transit_time1 = celestialHoursToEarthTime * normalizeRadians(ra - lst);
    const transit_time2 = celestialHoursToEarthTime * (normalizeRadians(ra - lst) - TWO_PI);
    let transit_time = transit_time1;
    if (Math.abs(transit_time2) < Math.abs(transit_time1)) transit_time = transit_time2;
    const transit = this.jd_UT + transit_time;

    const ang_hor = Math.abs(Math.acos(tmp));
    const rise_time1 = celestialHoursToEarthTime * normalizeRadians(ra - ang_hor - lst);
    const set_time1 = celestialHoursToEarthTime * normalizeRadians(ra + ang_hor - lst);
    const rise_time2 = celestialHoursToEarthTime * (normalizeRadians(ra - ang_hor - lst) - TWO_PI);
    const set_time2 = celestialHoursToEarthTime * (normalizeRadians(ra + ang_hor - lst) - TWO_PI);
    let rise_time = rise_time1;
    if (Math.abs(rise_time2) < Math.abs(rise_time1)) rise_time = rise_time2;
    let set_time = set_time1;
    if (Math.abs(set_time2) < Math.abs(set_time1)) set_time = set_time2;
    const rise = this.jd_UT + rise_time;
    const set = this.jd_UT + set_time;
    return [0, 0, rise, set, transit];
  }

  private obtain(riseSetJD: number, index: number, niter: number, sun: boolean): number {
    let step = -1;
    for (let i = 0; i < niter; i++) {
      if (riseSetJD === -1) return riseSetJD;
      this.setUTDate(riseSetJD);
      let out: number[];
      if (sun) out = this.doCalc(this.getSun());
      else { this.getSun(); out = this.doCalc(this.getMoon()); }
      step = Math.abs(riseSetJD - out[index]);
      riseSetJD = out[index];
    }
    const tolerance = sun ? (1.0 / SECONDS_PER_DAY) : (120.0 / SECONDS_PER_DAY);
    if (step > tolerance) { if (sun) return -1; }
    return riseSetJD;
  }
}

// ---- SunMoonHelper -------------------------------------------------------------------------------------------

const DAY_MS = 24 * 60 * 60 * 1000;

function calcAt(ms: number, lonRad: number, latRad: number): SunMoonCalculator {
  const u = new Date(ms);
  const smc = new SunMoonCalculator(u.getUTCFullYear(), u.getUTCMonth() + 1, u.getUTCDate(),
    u.getUTCHours(), u.getUTCMinutes(), u.getUTCSeconds(), lonRad, latRad);
  smc.calcSunAndMoon();
  return smc;
}

/** UTC milliseconds of local mean solar midnight at [longitude] for the calendar date. */
export function solarDayStart(year: number, month0: number, day: number, longitude: number): number {
  return Date.UTC(year, month0, day, 0, 0, 0) - Math.round(longitude * 4.0 * 60.0 * 1000.0);
}

function eventOnDay(dayStart: number, eventJD: number, lonRad: number, latRad: number, isSunrise: boolean): number | null {
  const inDay = (x: number) => x >= dayStart && x < dayStart + DAY_MS;
  if (eventJD !== -1) { const e = jdToMillis(eventJD); if (inDay(e)) return e; }
  for (const off of [12 * 3600000, 4 * 3600000]) {
    const smc = calcAt(dayStart + off, lonRad, latRad);
    const jd = isSunrise ? smc.sunRise : smc.sunSet;
    if (jd !== -1) { const e = jdToMillis(jd); if (inDay(e)) return e; }
  }
  return null;
}

export interface SunTimes { sunrise: number | null; sunset: number | null; sunriseNext: number | null; sunsetPrev: number | null }

export function sunTimes(year: number, month0: number, day: number, lat: number, lon: number): SunTimes {
  const lonRad = lon * DEG_TO_RAD, latRad = lat * DEG_TO_RAD;
  const dayStart = solarDayStart(year, month0, day, lon);
  const smc = calcAt(dayStart + 1000, lonRad, latRad);
  const sunrise = eventOnDay(dayStart, smc.sunRise, lonRad, latRad, true);
  const sunset = eventOnDay(dayStart, smc.sunSet, lonRad, latRad, false);
  const next = calcAt(dayStart + DAY_MS + 1000, lonRad, latRad);
  const prevStart = dayStart - DAY_MS;
  const prev = calcAt(prevStart + 1000, lonRad, latRad);
  const sunsetPrev = eventOnDay(prevStart, prev.sunSet, lonRad, latRad, false);
  return { sunrise, sunset, sunriseNext: next.sunRise !== -1 ? jdToMillis(next.sunRise) : null, sunsetPrev };
}

/** Sunrise of the calendar date at the place, or null where the Sun does not rise (SunMoonHelper.sunriseMillis). */
export function sunriseMillis(year: number, month0: number, day: number, lat: number, lon: number): number | null {
  try {
    const lonRad = lon * DEG_TO_RAD, latRad = lat * DEG_TO_RAD;
    const dayStart = solarDayStart(year, month0, day, lon);
    const smc = calcAt(dayStart + 1000, lonRad, latRad);
    return eventOnDay(dayStart, smc.sunRise, lonRad, latRad, true);
  } catch { return null; }
}

function moonEventAfter(startMs: number, lonRad: number, latRad: number, isRise: boolean): number | null {
  let search = startMs;
  if (!isRise) search += 60_000;
  for (let i = 0; i < 5; i++) {
    const smc = calcAt(search, lonRad, latRad);
    const jd = isRise ? smc.moonRise : smc.moonSet;
    if (jd !== -1) { const r = jdToMillis(jd); if (r > startMs) return r; }
    search += 18 * 3600_000;
  }
  return null;
}

export interface MoonTimes { moonrise: number | null; moonset: number | null }

/** Moonrise nearest to local solar noon of the date, and the moonset that follows it (rough, before the centre-of-disk refinement). */
export function moonTimesRough(year: number, month0: number, day: number, lat: number, lon: number): MoonTimes {
  const lonRad = lon * DEG_TO_RAD, latRad = lat * DEG_TO_RAD;
  const dayStart = solarDayStart(year, month0, day, lon);
  const noon = dayStart + DAY_MS / 2;
  const m1 = moonEventAfter(noon - 18 * 3600_000, lonRad, latRad, true);
  if (m1 === null) return { moonrise: null, moonset: null };
  const m2 = moonEventAfter(m1, lonRad, latRad, true);
  const d1 = Math.abs(m1 - noon);
  const d2 = m2 !== null ? Math.abs(m2 - noon) : Infinity;
  const rise = d1 < d2 ? m1 : m2;
  if (rise === null) return { moonrise: null, moonset: null };
  return { moonrise: rise, moonset: moonEventAfter(rise, lonRad, latRad, false) };
}

/** The Moon's centre crossing the horizon, found as reference Panchangs time it (Sky.moonHorizon in the app). */
function moonHorizon(fromMs: number, lat: number, lon: number, rising: boolean): number | null {
  const t = SearchAltitude(Body.Moon, new Observer(lat, lon, 0), rising ? +1 : -1, MakeTime(new Date(fromMs)), 1.0, 0.0);
  return t ? t.date.getTime() : null;
}

function refine(rough: number, lat: number, lon: number, rising: boolean): number {
  const exact = moonHorizon(rough - 30 * 60_000, lat, lon, rising);
  if (exact === null || Math.abs(exact - rough) > 30 * 60_000) return rough;
  return exact;
}

/** Moonrise and moonset as the app shows them (SunMoonHelper.getSunMoonInfo). */
export function moonTimes(year: number, month0: number, day: number, lat: number, lon: number): MoonTimes {
  const r = moonTimesRough(year, month0, day, lat, lon);
  if (r.moonrise === null) return { moonrise: null, moonset: null };
  return {
    moonrise: refine(r.moonrise, lat, lon, true),
    moonset: r.moonset === null ? null : refine(r.moonset, lat, lon, false),
  };
}
