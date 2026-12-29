// DayParts.kt, ChoghadiyaHelper and BrahmaMuhurta of the app: the named parts of a day and a night.
export interface TimeSpan { start: number; end: number }
const MINUTE = 60_000;
const RAHU_OCTADS = [8, 2, 7, 5, 6, 4, 3]; // Sunday .. Saturday
const YAMAGAND_OCTADS = [5, 4, 3, 2, 1, 7, 6];
const GULIKA_OCTADS = [7, 6, 5, 4, 3, 2, 1];
const AMRIT_GHATIS = [
  42, 48, 54, 52, 38, 35, 54, 44, 56, 34,
  44, 54, 42, 44, 38, 48, 43, 48, 56, 44,
  48, 48, 44, 34, 52, 42, 30,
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
export const brahmaMuhurta = (sr: number): TimeSpan => ({ start: sr - 96 * MINUTE, end: sr - 48 * MINUTE });
export function amritKaal(nakshatra: number, start: number, end: number): TimeSpan {
  const ghati = (end - start) / 60.0;
  const from = start + Math.trunc(AMRIT_GHATIS[nakshatra] * ghati);
  return { start: from, end: from + Math.trunc(4 * ghati) };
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
