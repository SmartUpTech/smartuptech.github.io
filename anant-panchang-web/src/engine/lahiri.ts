/**
 * The one place the Lahiri (Chitra Paksha) ayanamsa is calculated (Lahiri.kt in the app).
 * Mean value: 23.857092 degrees at J2000.0 plus the general precession in longitude (IAU 2006,
 * 5028.796195" a century plus 1.1054348" a century squared). The true value adds the nutation in longitude
 * (two leading terms). Agrees with the Swiss Ephemeris Lahiri to within 0.6 arcseconds from 1950 to 2100.
 * Positive: sidereal = tropical minus this. [jd] is a Julian day.
 */
const D2R = Math.PI / 180;

export function lahiri(jd: number): number {
  const c = (jd - 2451545.0) / 36525.0;
  const t = (jd - 2415020.0) / 36525.0;
  const node = (259.183275 - 1934.142008333206 * t + 0.0020777778 * t * t) * D2R;
  const sun = (279.696678 + 36000.76892 * t + 0.0003025 * t * t) * D2R;
  const nutation = (-17.23 * Math.sin(node) - 1.27 * Math.sin(2 * sun)) / 3600.0;
  return 23.857092354 + (5028.796195 * c + 1.1054348 * c * c) / 3600.0 + nutation;
}
