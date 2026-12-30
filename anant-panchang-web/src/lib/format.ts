import { localFields, offsetMs } from '../engine/tz.ts';
import type { Lang } from './langs.ts';
import { LANG_META } from './langs.ts';

const pad = (n: number) => String(n).padStart(2, '0');
export const ymd = (y: number, m: number, d: number) => `${y}-${pad(m)}-${pad(d)}`;
export function parseYmd(s: string): { year: number; month: number; day: number } {
  const [year, month, day] = s.split('-').map(Number);
  return { year, month, day };
}
export function addDays(y: number, m: number, d: number, n: number) {
  const t = new Date(Date.UTC(y, m - 1, d + n));
  return { year: t.getUTCFullYear(), month: t.getUTCMonth() + 1, day: t.getUTCDate(), weekday: t.getUTCDay() };
}
export const daysInMonth = (y: number, m: number) => new Date(Date.UTC(y, m, 0)).getUTCDate();

/** Every time shown is rounded to the nearest minute, like the app (DayParts.nearestMinute). */
const nearestMinute = (ms: number) => Math.floor((ms + 30_000) / 60_000) * 60_000;

/** 7:13 AM. Western digits and AM/PM in every language: unambiguous, and what the app's share cards use. */
export function fmtTime(ms: number, tz: string): string {
  const f = localFields(tz, nearestMinute(ms));
  const h12 = f.hour % 12 === 0 ? 12 : f.hour % 12;
  return `${h12}:${pad(f.minute)} ${f.hour < 12 ? 'AM' : 'PM'}`;
}
export const fmtRange = (a: number, b: number, tz: string) => `${fmtTime(a, tz)} - ${fmtTime(b, tz)}`;
export function fmtHM(ms: number, tz: string): string {
  const f = localFields(tz, nearestMinute(ms));
  return `${pad(f.hour)}:${pad(f.minute)}`;
}
/** Local calendar date of an instant, as a string. */
export function localYmd(ms: number, tz: string): string {
  const f = localFields(tz, ms);
  return ymd(f.year, f.month, f.day);
}
export const tzOffsetLabel = (tz: string, ms: number) => {
  const m = Math.round(offsetMs(tz, ms) / 60000);
  const sign = m < 0 ? '-' : '+';
  const a = Math.abs(m);
  return `UTC${sign}${pad(Math.floor(a / 60))}:${pad(a % 60)}`;
};
export function longDate(lang: Lang, y: number, m: number, d: number): string {
  return new Intl.DateTimeFormat(LANG_META[lang].locale + '-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
    .format(new Date(Date.UTC(y, m - 1, d)));
}
export function fmtMinutes(min: number): string {
  const h = Math.floor(min / 60), m = Math.round(min % 60);
  return h ? `${h}h ${pad(m)}m` : `${m}m`;
}
export const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export function slugify(s: string): string {
  return s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}
