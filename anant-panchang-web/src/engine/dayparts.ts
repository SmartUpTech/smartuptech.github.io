// DayParts.kt, ChoghadiyaHelper and BrahmaMuhurta of the app: the named parts of a day and a night.
export interface TimeSpan { start: number; end: number }
const MINUTE = 60_000;
const RAHU_OCTADS = [8, 2, 7, 5, 6, 4, 3]; // Sunday .. Saturday
const YAMAGAND_OCTADS = [5, 4, 3, 2, 1, 7, 6];
const GULIKA_OCTADS = [7, 6, 5, 4, 3, 2, 1];
/** Ghati of the nakshatra where Amrit Kaal starts: Varjyam plus 24 (checked against a published Panchang on 33 days in 7 cities). */
const AMRIT_GHATIS = [
  42, 48, 54, 52, 38, 35, 54, 44, 56, 54,
  44, 42, 45, 44, 38, 38, 34, 38, 44, 48,
  44, 34, 34, 42, 40, 48, 54,
];

/** Panchangs print times to the nearest minute, not cut off at it. */
export const nearestMinute = (ms: number) => Math.floor((ms + MINUTE / 2) / MINUTE) * MINUTE;

function part(from: number, to: number, index: number, count: number): TimeSpan {
  const size = Math.trunc((to - from) / count);
  return { start: from + index * size, end: from + (index + 1) * size };
}

/** [weekday] 0 = Sunday .. 6 = Saturday. */
export const rahuKaal = (weekday: number, sr: number, ss: number) => part(sr, ss, RAHU_OCTADS[weekday] - 1, 8);
export const yamagand = (weekday: number, sr: number, ss: number) => part(sr, ss, YAMAGAND_OCTADS[weekday] - 1, 8);
export const gulika = (weekday: number, sr: number, ss: number) => part(sr, ss, GULIKA_OCTADS[weekday] - 1, 8);
export const vijay = (sr: number, ss: number) => part(sr, ss, 10, 15);
/** The 8th of the 15 equal parts of the daytime: centred on local midday, one fifteenth of the daylight long. */
export const abhijit = (sr: number, ss: number) => part(sr, ss, 7, 15);
/** Brahma Muhurta as published Panchangs give it: the 14th of the 15 muhurtas of the night before this sunrise. */
export function brahmaMuhurta(sr: number, previousSunset: number | null): TimeSpan {
  if (previousSunset === null || previousSunset >= sr) return { start: sr - 96 * MINUTE, end: sr - 48 * MINUTE };
  const muhurta = Math.trunc((sr - previousSunset) / 15);
  return { start: sr - 2 * muhurta, end: sr - muhurta };
}
export function amritKaal(nakshatra: number, start: number, end: number): TimeSpan {
  const ghati = (end - start) / 60.0;
  const from = start + Math.trunc(AMRIT_GHATIS[nakshatra] * ghati);
  return { start: from, end: from + Math.trunc(4 * ghati) };
}

/** The Amrit Kaals that begin between this sunrise and the next, one per nakshatra (published Panchangs list them so). */
export function amritKaals(naks: { name: number; start: number; end: number }[], sunrise: number, nextSunrise: number): TimeSpan[] {
  return naks.filter(n => n.name >= 0 && n.name <= 26 && n.end > n.start)
    .map(n => amritKaal(n.name, n.start, n.end))
    .filter(a => a.start >= sunrise && a.start < nextSunrise)
    .sort((a, b) => a.start - b.start);
}

export type Quality = 'good' | 'mixed' | 'avoid';
/** Choghadiya names in the app's order: udveg chal labh amrut kaal shubh rog. */
export type CName = 'udveg' | 'chal' | 'labh' | 'amrut' | 'kaal' | 'shubh' | 'rog';
const DAY: CName[][] = [
  ['udveg', 'chal', 'labh', 'amrut', 'kaal', 'shubh', 'rog', 'udveg'],
  ['amrut', 'kaal', 'shubh', 'rog', 'udveg', 'chal', 'labh', 'amrut'],
  ['rog', 'udveg', 'chal', 'labh', 'amrut', 'kaal', 'shubh', 'rog'],
  ['labh', 'amrut', 'kaal', 'shubh', 'rog', 'udveg', 'chal', 'labh'],
  ['shubh', 'rog', 'udveg', 'chal', 'labh', 'amrut', 'kaal', 'shubh'],
  ['chal', 'labh', 'amrut', 'kaal', 'shubh', 'rog', 'udveg', 'chal'],
  ['kaal', 'shubh', 'rog', 'udveg', 'chal', 'labh', 'amrut', 'kaal'],
];
const NIGHT: CName[][] = [
  ['shubh', 'amrut', 'chal', 'rog', 'kaal', 'labh', 'udveg', 'shubh'],
  ['chal', 'rog', 'kaal', 'labh', 'udveg', 'shubh', 'amrut', 'chal'],
  ['kaal', 'labh', 'udveg', 'shubh', 'amrut', 'chal', 'rog', 'kaal'],
  ['udveg', 'shubh', 'amrut', 'chal', 'rog', 'kaal', 'labh', 'udveg'],
  ['amrut', 'chal', 'rog', 'kaal', 'labh', 'udveg', 'shubh', 'amrut'],
  ['rog', 'kaal', 'labh', 'udveg', 'shubh', 'amrut', 'chal', 'rog'],
  ['labh', 'udveg', 'shubh', 'amrut', 'chal', 'rog', 'kaal', 'labh'],
];
export const QUALITY: Record<CName, Quality> = {
  amrut: 'good', shubh: 'good', labh: 'good', chal: 'mixed', rog: 'avoid', kaal: 'avoid', udveg: 'avoid',
};
export interface Choghadiya extends TimeSpan { name: CName; quality: Quality }

/** Eight equal periods, every boundary rounded to the nearest minute once (ChoghadiyaHelper.build). */
function build(from: number, to: number, names: CName[]): Choghadiya[] {
  const edge: number[] = [];
  for (let i = 0; i <= 8; i++) edge.push(nearestMinute(from + Math.trunc((to - from) * i / 8)));
  return names.map((name, i) => ({ name, quality: QUALITY[name], start: edge[i], end: edge[i + 1] }));
}
export const dayChoghadiya = (weekday: number, sr: number, ss: number) => build(sr, ss, DAY[weekday]);
export const nightChoghadiya = (weekday: number, ss: number, nextSr: number) => build(ss, nextSr, NIGHT[weekday]);

const DUR_MUHURTAS = [[14], [9, 12], [4], [8], [6, 12], [4, 9], [1, 2]]; // Sunday .. Saturday, counted from 1
/** The one or two inauspicious muhurtas the weekday gives. Without [nextSunrise], Tuesday's night one is left out. */
export function durMuhurta(weekday: number, sr: number, ss: number, nextSunrise: number | null): TimeSpan[] {
  const spans = DUR_MUHURTAS[weekday].map((n) => part(sr, ss, n - 1, 15));
  if (weekday !== 2 || nextSunrise === null) return spans;
  return [...spans, part(ss, nextSunrise, 6, 15)];
}

// Named parts used by the festival muhurats (muhurat/DayParts.kt of the app).
export const pratahkala = (sr: number, ss: number) => part(sr, ss, 0, 5);
export const madhyahna = (sr: number, ss: number) => part(sr, ss, 2, 5);
export const aparahna = (sr: number, ss: number) => part(sr, ss, 3, 5);
export const sayahna = (sr: number, ss: number) => part(sr, ss, 4, 5);
export const forenoon = (sr: number, ss: number) => part(sr, ss, 0, 2);
export const firstThird = (sr: number, ss: number) => part(sr, ss, 0, 3);
export const pradosh = (ss: number, nextSr: number) => part(ss, nextSr, 0, 5);
export const nishita = (ss: number, nextSr: number) => part(ss, nextSr, 7, 15);
export const prahar = (index: number, ss: number, nextSr: number) => part(ss, nextSr, index, 4);
export const eveningTenth = (ss: number, nextSr: number) => part(ss, nextSr, 0, 10);
export const arunodaya = (sr: number): TimeSpan => ({ start: sr - 96 * MINUTE, end: sr });
/** The 9 edges of the eight equal parts of [from, to]. */
export const eighthEdges = (from: number, to: number) => Array.from({ length: 9 }, (_, i) => from + Math.trunc(((to - from) * i) / 8));
