// Port of the Anant Panchang Android engine (PanchangMath.kt, itself a line-by-line port of the pcal JavaScript).
// The operand order of every expression is kept, so rounding matches the app. App mode only: every moment is
// an epoch millisecond, and the day starts at the place's sunrise.
import { MAIN, EXTRA } from './moonTerms.ts';

export const D2R = Math.PI / 180;
export const R2D = 180 / Math.PI;
const MAX_ITERATIONS = 1000;
const EFDT = [
  124.0, 85.0, 62.0, 48.0, 37.0, 26.0, 16.0, 10.0, 9.0, 10.0, 11.0, 11.0, 12.0, 13.0, 15.0, 16.0,
  17.0, 17.0, 13.7, 12.5, 12.0, 7.5, 5.7, 7.1, 7.9, 1.6, -5.4, -5.9, -2.7, 10.5, 21.2, 24.0, 24.3,
  29.2, 33.2, 40.2, 50.5, 56.9, 65.7, 75.5,
];

const sin = (x: number) => Math.sin(x);
const cos = (x: number) => Math.cos(x);

/** Brings an angle into 0..360 (a value of exactly 360 stays, as in the original). */
export function fix360(v: number): number {
  let x = v;
  while (x < 0.0) x += 360.0;
  while (x > 360.0) x -= 360.0;
  return x;
}

export interface Span { start: number; end: number }

export class PanchangMath {
  ayanamsa = 0;
  /** Delta T in hours. */
  dt = 0;
  skor = 0;
  /** Offset from UTC, in hours, of the day's start (set by the caller). */
  instantTzone = 0;
  private lmoonYoga = 0;
  private lsunYoga = 0;
  private nutMl = 0;
  private nutD = 0;
  private nutMs = 0;

  moon(jd: number): number {
    const tdays = jd - 2415020;
    const t = tdays / 36525;
    const t2 = t * t;
    const t3 = t * t * t;

    let l = 270.4337361 + 13.176396544528099 * tdays - 5.86 * t2 / 3600 + 0.0068 * t3 / 3600;
    let d = 350.7374861110581 + 445267.1142166667 * t - t2 * 1.436111132303874e-3 + 0.0000018888889 * t3;
    const pe = 334.329556 + 14648522.52 * t / 3600 - 37.17 * t2 / 3600 - 0.045 * t3 / 3600;
    let ms = 358.4758333333334 + 35999.04974999958 * t - t2 * 1.500000059604645e-4 - t3 * 3.3333333623078e-6;
    let ml = fix360(l - pe);
    const om = 259.183275 - 6962911.23 * t / 3600 + 7.48 * t2 / 3600 + 0.008 * t3 / 3600;
    let f = fix360(l - om);

    const r2rad = 360.0 * D2R;
    const tb = tdays * 1e-12;
    const t2c = tdays * tdays * 1e-16;
    const a1 = sin(r2rad * (0.53733431 - 10104982 * tb + 191 * t2c));
    const a2 = sin(r2rad * (0.71995354 - 147094228 * tb + 43 * t2c));
    const c2 = cos(r2rad * (0.71995354 - 147094228 * tb + 43 * t2c));
    const a3 = sin(r2rad * (0.14222222 + 1536238 * tb));
    const a4 = sin(r2rad * (0.48398132 - 147269147 * tb + 43 * t2c));
    const c4 = cos(r2rad * (0.48398132 - 147269147 * tb + 43 * t2c));
    const a5 = sin(r2rad * (0.52453688 - 147162675 * tb + 43 * t2c));
    const a6 = sin(r2rad * (0.84536324 - 11459387 * tb));
    const a7 = sin(r2rad * (0.23363774 + 1232723 * tb + 191 * t2c));
    const a8 = sin(r2rad * (0.58750000 + 9050118 * tb));
    const a9 = sin(r2rad * (0.61043085 - 67718733 * tb));

    const dlm = 0.84 * a3 + 0.31 * a7 + 14.27 * a1 + 7.261 * a2 + 0.282 * a4 + 0.237 * a6;
    const dpm = -2.1 * a3 - 2.076 * a2 - 0.840 * a4 - 0.593 * a6;
    const dkm = 0.63 * a3 + 95.96 * a2 + 15.58 * a4 + 1.86 * a5;
    const dls = -6.4 * a3 - 0.27 * a8 - 1.89 * a6 + 0.20 * a9;
    let dgc = (-4.318 * c2 - 0.698 * c4) / 3600.0 / 360.0;
    dgc = (1.000002708 + 139.978 * dgc);

    ml = D2R * (ml + (dlm - dpm) / 3600.0);
    ms = D2R * (ms + dls / 3600.0);
    f = D2R * (f + (dlm - dkm) / 3600.0);
    d = D2R * (d + (dlm - dls) / 3600.0);

    let lk = 0.0;
    let lk1 = 0.0;
    const i1corr = 1.0 - 6.8320e-8 * tdays;
    const i2corr = dgc * dgc;

    for (const term of MAIN) {
      const arg = term[0] * ml + term[1] * ms + term[2] * f + term[3] * d;
      let sinarg = sin(arg);
      if (term[1] !== 0.0) {
        sinarg *= i1corr;
        if (term[1] === 2.0 || term[1] === -2.0) sinarg *= i1corr;
      }
      if (term[2] !== 0.0) sinarg *= i2corr;
      lk += term[4] * sinarg;
    }
    for (const term of EXTRA) {
      const arg = term[1] * ml + term[2] * ms + term[3] * f + term[4] * d;
      lk1 += term[0] * sin(arg);
    }

    let dlid = 0.822 * sin(r2rad * (0.32480 - 0.0017125594 * tdays));
    dlid += 0.307 * sin(r2rad * (0.14905 - 0.0034251187 * tdays));
    dlid += 0.348 * sin(r2rad * (0.68266 - 0.0006873156 * tdays));
    dlid += 0.662 * sin(r2rad * (0.65162 + 0.0365724168 * tdays));
    dlid += 0.643 * sin(r2rad * (0.88098 - 0.0025069941 * tdays));
    dlid += 1.137 * sin(r2rad * (0.85823 + 0.0364487270 * tdays));
    dlid += 0.436 * sin(r2rad * (0.71892 + 0.0362179180 * tdays));
    dlid += 0.327 * sin(r2rad * (0.97639 + 0.0001734910 * tdays));

    l = l + this.nutation(jd) + (dlm + lk + lk1 + dlid) / 3600.0;
    this.lmoonYoga = l;
    l = fix360(l);

    // nutation() has overwritten the original's globals ml, d and ms; the speed below uses those. f stays the Moon's.
    ml = this.nutMl;
    d = this.nutD;
    ms = this.nutMs;

    let vl = 13.176397;
    vl = vl + 1.434006 * cos(ml);
    vl = vl + .280135 * cos(2 * d);
    vl = vl + .251632 * cos(2 * d - ml);
    vl = vl + .09742 * cos(2 * ml);
    vl = vl - .052799 * cos(2 * f);
    vl = vl + .034848 * cos(2 * d + ml);
    vl = vl + .018732 * cos(2 * d - ms);
    vl = vl + .010316 * cos(2 * d - ms - ml);
    vl = vl + .008649 * cos(ms - ml);
    vl = vl - .008642 * cos(2 * f + ml);
    vl = vl - .007471 * cos(ms + ml);
    vl = vl - .007387 * cos(d);
    vl = vl + .006864 * cos(3 * ml);
    vl = vl + .00665 * cos(4 * d - ml);
    vl = vl + .003523 * cos(2 * d + 2 * ml);
    vl = vl + .003377 * cos(4 * d - 2 * ml);
    vl = vl + .003287 * cos(4 * d);
    vl = vl - .003193 * cos(ms);
    vl = vl - .003003 * cos(2 * d + ms);
    vl = vl + .002577 * cos(ml - ms + 2 * d);
    vl = vl - .002567 * cos(2 * f - ml);
    vl = vl - .001794 * cos(2 * d - 2 * ml);
    vl = vl - .001716 * cos(ml - 2 * f - 2 * d);
    vl = vl - .001698 * cos(2 * d + ms - ml);
    vl = vl - .001415 * cos(2 * d + 2 * f);
    vl = vl + .001183 * cos(2 * ml - ms);
    vl = vl + .00115 * cos(d + ms);
    vl = vl - .001035 * cos(d + ml);
    vl = vl - .001019 * cos(2 * f + 2 * ml);
    vl = vl - .001006 * cos(ms + 2 * ml);
    this.skor = vl;
    return l;
  }

  sun(jd: number): number {
    const tdays = jd - 2415020;
    const t = tdays / 36525;
    const t2 = t * t;

    let ls = 279.696678 + 0.9856473354 * tdays + 1.089 * t2 / 3600;
    const pes = 101.220833 + 6189.03 * t / 3600 + 1.63 * t2 / 3600 + 0.012 * (t * t * t) / 3600;
    const ms = fix360(ls - pes + 180);
    const g = ms + (0.266 * sin((31.8 + 119.0 * t) * D2R) + 6.40 * sin((231.19 + 20.2 * t) * D2R) +
      (1.882 - 0.016 * t) * sin((57.24 + 150.27 * t) * D2R)) / 3600.0;
    const ex = 0.01675104 - 0.0000418 * t - 0.000000126 * t2;

    const u = this.kepler(g, ex, 0.0000003);

    const b = Math.sqrt((1 + ex) / (1 - ex));
    let truanom = Math.abs(Math.PI - u) < 1.0e-10 ? u : 2.0 * Math.atan(b * Math.tan(u / 2));
    truanom = fix360(truanom * R2D);

    const u1 = (153.23 + 22518.7541 * t) * D2R;
    const u2 = (216.57 + 45037.5082 * t) * D2R;
    const u3 = (312.69 + 32964.3577 * t) * D2R;
    const u4 = (350.74 + 445267.1142 * t - 0.00144 * t2) * D2R;
    const u6 = (353.4 + 65928.71550000001 * t) * D2R;
    const u5 = (315.6 + 893.3 * t) * D2R;

    let dl = 0.00134 * cos(u1);
    dl += 0.00154 * cos(u2);
    dl += 0.002 * cos(u3);
    dl += 0.00179 * sin(u4);
    dl += 0.202 * sin(u5) / 3600;

    let dr = 0.00000543 * sin(u1);
    dr += 0.00001575 * sin(u2);
    dr += 0.00001627 * sin(u3);
    dr += 0.00003076 * cos(u4);
    dr += 9.26999999e-06 * sin(u6);

    const il = ls + dl + truanom - ms;

    const r1 = 1.0000002 * (1 - ex * ex) / (1 + ex * cos(truanom * D2R));
    const rs = r1 + dr;
    const ab = (20.496 * (1 - ex * ex) / rs) / 3600;
    ls = il + this.nutation(jd) - ab;
    this.lsunYoga = ls;
    return fix360(ls);
  }

  /** Start and end of tithi n1 (len = 12) or karana n1 (len = 6). */
  tithi(jd: number, n1: number, tzone: number, len: number): Span {
    let jdt = jd;
    const knv = Math.floor(((jd - 2415020) / 365.25) * 12.3685);
    let start = 0, end = 0, jdt1 = 0, jdt2 = 0;
    let itit = n1;
    while (itit < n1 + 2) {
      const aspect = len * itit;
      if (aspect === 0.0) jdt = this.novolun(jd, knv);
      if (aspect === 360.0) jdt = this.novolun(jd, knv + 1);
      // App mode: the conjunction itself is solved, as every other tithi end is.
      jdt = this.solveTithi(jdt, aspect);
      if (itit === n1) { start = this.calData(jdt + (tzone - this.dt) / 24); jdt1 = jdt; }
      if (itit === n1 + 1) { end = this.calData(jdt + (tzone - this.dt) / 24); jdt2 = jdt; }
      ++itit;
    }
    if ((jdt2 - jdt1) > 15) {
      jdt = this.novolun(jd, knv);
      jdt = this.solveTithi(jdt, 0.0);
      end = this.calData(jdt + (tzone - this.dt) / 24);
    }
    return { start, end };
  }

  private solveTithi(jd0: number, aspect: number): number {
    let jdt = jd0;
    let count = 0;
    for (;;) {
      const lsun0 = this.sun(jdt);
      const lmoon0 = this.moon(jdt);
      const a = fix360(lsun0 + aspect);
      let asp1 = a - lmoon0;
      if (asp1 > 180) asp1 -= 360;
      if (asp1 < -180) asp1 += 360;
      if (Math.abs(asp1) > 0.001 && count++ < MAX_ITERATIONS) jdt += (asp1 / (this.skor - 1));
      else return jdt;
    }
  }

  nakshatra(jd: number, nNaksh: number, tzone: number): Span {
    let jdt = jd;
    let start = 0, end = 0, jdt1 = 0, jdt2 = 0;
    let inak = nNaksh;
    while (inak < nNaksh + 2) {
      const n1 = fix360(inak * 80 / 6);
      jdt = this.solveNakshatra(jdt, n1);
      if (inak === nNaksh) { start = this.calData(jdt + (tzone - this.dt) / 24); jdt1 = jdt; }
      if (inak === nNaksh + 1) { end = this.calData(jdt + (tzone - this.dt) / 24); jdt2 = jdt; }
      ++inak;
    }
    if ((jdt2 - jdt1) > 15) {
      jdt = this.solveNakshatra(jdt, 0.0);
      end = this.calData(jdt + (tzone - this.dt) / 24);
    }
    return { start, end };
  }

  private solveNakshatra(jd0: number, n1: number): number {
    let jdt = jd0;
    let count = 0;
    for (;;) {
      const lmoon0 = fix360(this.moon(jdt) + this.ayanamsa);
      let asp1 = n1 - lmoon0;
      if (asp1 > 180) asp1 -= 360;
      if (asp1 < -180) asp1 += 360;
      if (Math.abs(asp1) > 0.001 && count++ < MAX_ITERATIONS) jdt += (asp1 / this.skor);
      else return jdt;
    }
  }

  yoga(jd: number, zyoga: number, tzone: number): Span {
    let jdt = jd;
    const z = zyoga;
    const nn = [
      Math.floor(z * 6 / 80) * 80 / 6,
      (Math.floor(z * 6 / 80) + 1) * 80 / 6,
    ];
    let start = 0, end = 0;
    for (let iyog = 0; iyog <= 1; iyog++) {
      let count = 0;
      for (;;) {
        this.sun(jdt);
        this.moon(jdt);
        const asp1 = nn[iyog] - this.yogaSum(this.ayanamsa);
        if (Math.abs(asp1) > 0.001 && count++ < MAX_ITERATIONS) jdt += (asp1 / (this.skor + 1.0145616633));
        else break;
      }
      if (iyog === 0) start = this.calData(jdt + (tzone - this.dt) / 24);
      if (iyog === 1) end = this.calData(jdt + (tzone - this.dt) / 24);
    }
    return { start, end };
  }

  yogaSum(ayan: number): number { return (this.lmoonYoga + ayan) + (this.lsunYoga + ayan); }

  novolun(jd: number, knv: number): number {
    const t = (jd - 2415020) / 36525;
    const t2 = t * t;
    const t3 = t * t * t;

    let jdnv = 2415020.75933 + 29.53058868 * knv + 0.0001178 * t2 - 0.000000155 * t3;
    jdnv += 0.00033 * sin((166.56 + 132.87 * t - 0.009173 * t2) * D2R);
    let m = 359.2242 + 29.10535608 * knv - 0.0000333 * t2 - 0.00000347 * t3;
    let ml = 306.0253 + 385.81691806 * knv + 0.0107306 * t2 + 0.00001236 * t3;
    let f = 21.2964 + 390.67050646 * knv - 0.0016528 * t2 - 0.00000239 * t3;
    m *= D2R; ml *= D2R; f *= D2R;

    let djd = (0.1734 - 0.000393 * t) * sin(m);
    djd += 0.0021 * sin(2 * m);
    djd -= 0.4068 * sin(ml);
    djd += 0.0161 * sin(2 * ml);
    djd -= 0.0004 * sin(3 * ml);
    djd += 0.0104 * sin(2 * f);
    djd -= 0.0051 * sin(m + ml);
    djd -= 0.0074 * sin(m - ml);
    djd += 0.0004 * sin(2 * f + m);
    djd -= 0.0004 * sin(2 * f - m);
    djd -= 0.0006 * sin(2 * f + ml);
    djd += 0.001 * sin(2 * f - ml);
    djd += 0.0005 * sin(m + 2 * ml);
    jdnv += djd;
    return jdnv;
  }

  private kepler(mDeg: number, ex: number, errDeg: number): number {
    const m = mDeg * D2R;
    let u0 = m;
    const err = errDeg * D2R;
    let delta = 1.0;
    let count = 0;
    while (Math.abs(delta) >= err && count++ < MAX_ITERATIONS) {
      delta = (m + ex * sin(u0) - u0) / (1 - ex * cos(u0));
      u0 += delta;
    }
    return u0;
  }

  nutation(jd: number): number {
    const t = (jd - 2415020) / 36525;
    const t2 = t * t;

    let ls = 279.6967 + 36000.7689 * t + 0.000303 * t2;
    let l = 270.4341639 + 481267.8831417 * t - 0.0011333333 * t2;
    let ms = 358.4758333333334 + 35999.04974999958 * t - t2 * 1.500000059604645e-4;
    let ml = 296.1046083333757 + 477198.8491083336 * t + 0.0091916667090522 * t2;
    let d = 350.7374861110581 + 445267.1142166667 * t - t2 * 1.436111132303874e-3;
    let om = 259.1832750002543 - 1934.142008333206 * t + .0020777778 * t2;
    ls *= D2R; l *= D2R; ms *= D2R; ml *= D2R; d *= D2R; om *= D2R;
    const d2 = d * d;
    const l2 = l * l;
    const ls2 = ls * ls;

    let nut = (-17.2327 - 0.01737 * t) * sin(om);
    nut += 0.2088 * sin(2.0 * om);
    nut += 0.0675 * sin(ml);
    nut -= 0.0149 * sin(ml - d2);
    nut -= 0.0342 * sin(l2 - om);
    nut += 0.0114 * sin(l2 - ml);
    nut -= 0.2037 * sin(l2);
    nut -= 0.0261 * sin(l2 + ml);
    nut += 0.0124 * sin(ls2 - om);
    nut += 0.0214 * sin(ls2 - ms);
    nut -= 1.2729 * sin(ls2);
    nut -= 0.0497 * sin(ls2 + ms);
    nut += 0.1261 * sin(ms);
    nut = nut / 3600.0;

    this.nutMl = ml;
    this.nutD = d;
    this.nutMs = ms;
    return nut;
  }

  /** Lahiri ayanamsa, in degrees. */
  calcayan(jd: number): number {
    const t = (jd - 2415020) / 36525;
    const om = 259.183275 - 1934.142008333206 * t + 0.0020777778 * t * t + 0.0000022222222 * t * t * t;
    const ls = 279.696678 + 36000.76892 * t + 0.0003025 * t * t;
    let aya = 17.23 * sin(D2R * om) + 1.27 * sin(D2R * ls * 2) - (5025.64 + 1.11 * t) * t;
    aya = (aya - 80861.27) / 3600.0;
    return aya;
  }

  mdy2julian(m: number, d: number, y: number): number {
    const im = 12 * (y + 4800) + m - 3;
    let j = (2 * (im - Math.floor(im / 12) * 12) + 7 + 365 * im) / 12;
    j = Math.floor(j) + d + Math.floor(im / 48) - 32083;
    if (j > 2299171) j += Math.floor(im / 4800) - Math.floor(im / 1200) + 38;
    j -= 0.5;
    return j;
  }

  dTime(jd: number): number {
    const fl = this.calFields(jd);
    const dgod = fl.year + (fl.month - 1) / 12 + (fl.day - 1) / 365.25;
    const t = (jd - 2378497) / 36525;
    let dt = 0.0;
    if (dgod >= 1620 && dgod < 2010) {
      const i1 = Math.floor((dgod - 1620) / 10);
      const di = dgod - (1620 + i1 * 10);
      dt = (EFDT[i1] + ((EFDT[i1 + 1] - EFDT[i1]) * di) / 10);
    } else {
      if (dgod >= 2010) dt = 25.5 * t * t - 39;
      if (dgod >= 948 && dgod < 1620) dt = 25.5 * t * t;
      if (dgod < 948) dt = 1361.7 + 320 * t + 44.3 * t * t;
    }
    dt /= 3600;
    return dt;
  }

  calFields(jd: number) {
    const z1 = jd + 0.5;
    const z2 = Math.floor(z1);
    const f = z1 - z2;
    let a: number;
    if (z2 < 2299161) a = z2;
    else {
      const alf = Math.floor((z2 - 1867216.25) / 36524.25);
      a = z2 + 1 + alf - Math.floor(alf / 4);
    }
    const b = a + 1524;
    const c = Math.floor((b - 122.1) / 365.25);
    const d = Math.floor(365.25 * c);
    const e = Math.floor((b - d) / 30.6001);
    const days = b - d - Math.floor(30.6001 * e) + f;
    const kday = Math.floor(days);
    const kmon = e < 13.5 ? e - 1 : e - 13;
    let kyear = 0.0;
    if (kmon > 2.5) kyear = c - 4716;
    if (kmon < 2.5) kyear = c - 4715;
    const hh1 = (days - kday) * 24;
    const khr = Math.floor(hh1);
    let kmin = hh1 - khr;
    let ksek = kmin * 60;
    kmin = Math.floor(ksek);
    ksek = Math.floor((ksek - kmin) * 60);
    return { year: kyear, month: kmon, day: kday, hour: khr, minute: kmin, second: ksek };
  }

  /** Julian day, on the engine's scale, of an epoch millisecond. */
  instantJulian(epochMs: number): number { return epochMs / 86400000.0 + 2440587.5 + this.dt / 24; }

  /** The moment a Julian day stands for, as epoch milliseconds, read with the day's UTC offset. */
  calData(jd: number): number {
    const f = this.calFields(jd);
    if (![f.year, f.month, f.day, f.hour, f.minute, f.second].every(Number.isFinite)) {
      throw new RangeError('Panchang date out of range: ' + jd);
    }
    const wall = Date.UTC(f.year, f.month - 1, f.day, f.hour, f.minute, f.second);
    return wall - Math.round(this.instantTzone * 3_600_000.0);
  }
}
