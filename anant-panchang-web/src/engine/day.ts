// Everything the Panchang page of one day needs, for one place.
import { calculatePanchang } from './panchang.ts';
import type { PanchangDay } from './panchang.ts';
import { sunTimes, moonTimes } from './sunmoon.ts';
import * as P from './dayparts.ts';

export interface Place { id?: string; name: string; state?: string; country?: string; lat: number; lon: number; tz: string }

export interface DayData {
  date: { year: number; month: number; day: number; weekday: number };
  place: Place;
  panchang: PanchangDay;
  sunrise: number | null; sunset: number | null; sunriseNext: number | null;
  moonrise: number | null; moonset: number | null;
  brahma: P.TimeSpan | null; abhijit: P.TimeSpan | null; vijay: P.TimeSpan | null;
  rahu: P.TimeSpan | null; yamagand: P.TimeSpan | null; gulika: P.TimeSpan | null; amrit: P.TimeSpan[];
  dayChoghadiya: P.Choghadiya[]; nightChoghadiya: P.Choghadiya[];
}

export function computeDay(year: number, month: number, day: number, place: Place): DayData {
  const weekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  const panchang = calculatePanchang(year, month, day, place.tz, place.lat, place.lon);
  const s = sunTimes(year, month - 1, day, place.lat, place.lon);
  const mo = moonTimes(year, month - 1, day, place.lat, place.lon);
  const sr = s.sunrise, ss = s.sunset;
  const has = sr !== null && ss !== null;
  return {
    date: { year, month, day, weekday }, place, panchang,
    sunrise: sr, sunset: ss, sunriseNext: s.sunriseNext, moonrise: mo.moonrise, moonset: mo.moonset,
    brahma: sr !== null ? P.brahmaMuhurta(sr, s.sunsetPrev) : null,
    abhijit: has && weekday !== 3 ? P.abhijit(sr!, ss!) : null, // none on a Wednesday, as in the app and Drik Panchang
    vijay: has ? P.vijay(sr!, ss!) : null,
    rahu: has ? P.rahuKaal(weekday, sr!, ss!) : null,
    yamagand: has ? P.yamagand(weekday, sr!, ss!) : null,
    gulika: has ? P.gulika(weekday, sr!, ss!) : null,
    amrit: sr !== null && s.sunriseNext !== null ? P.amritKaals(panchang.nakshatras, sr, s.sunriseNext) : [],
    dayChoghadiya: has ? P.dayChoghadiya(weekday, sr!, ss!) : [],
    nightChoghadiya: ss !== null && s.sunriseNext !== null ? P.nightChoghadiya(weekday, ss, s.sunriseNext) : [],
  };
}
