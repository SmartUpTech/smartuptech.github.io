import { computeDay } from '../engine/day.ts';
import { localFields } from '../engine/tz.ts';
import type { Lang } from './langs.ts';
import { addYmd, renderDay, renderMonth } from './render.ts';
import type { Ctx, PlaceInfo } from './render.ts';
import { defaultSystem, shows, sortFestivals } from './festivals.ts';
import type { Festival, MonthSystem } from './festivals.ts';
import { groupByDate, loadNames, loadRange } from './festivalData.ts';
import { ymd, parseYmd } from './format.ts';

export const placeToday = (tz: string, now = Date.now()): string => { const f = localFields(tz, now); return ymd(f.year, f.month, f.day); };

/** Everything a page needs besides the engine: festivals around [date], names in [lang], upcoming list. */
export async function buildCtx(lang: Lang, place: PlaceInfo, date: string, now = Date.now(), system?: MonthSystem): Promise<Ctx> {
  const sys = system ?? defaultSystem(place.country, place.state, lang);
  const today = placeToday(place.tz, now);
  const y = parseYmd(date).year;
  const list = await loadRange(Math.min(y, parseYmd(today).year), Math.max(y, parseYmd(addYmd(today, 120)).year));
  const names = await loadNames(lang);
  const upcoming = sortFestivals(list.filter((f) => f.d >= today && f.p <= 2 && shows(f, sys)))
    .sort((a, b) => a.d.localeCompare(b.d)).filter(dedupe()).slice(0, 8)
    .map((f) => ({ f, days: Math.round((Date.parse(f.d) - Date.parse(today)) / 86400000) }));
  return { lang, place, system: sys, names, festivals: groupByDate(list), upcoming, todayYmd: today };
}
function dedupe() { const seen = new Set<string>(); return (f: Festival) => (seen.has(f.d + f.n) ? false : (seen.add(f.d + f.n), true)); }

export async function dayHtml(lang: Lang, place: PlaceInfo, date: string, now = Date.now()): Promise<{ html: string; ctx: Ctx; data: ReturnType<typeof computeDay> }> {
  const { year, month, day } = parseYmd(date);
  const ctx = await buildCtx(lang, place, date, now);
  const data = computeDay(year, month, day, place);
  return { html: renderDay(data, ctx), ctx, data };
}
export async function monthHtml(lang: Lang, place: PlaceInfo, year: number, month: number, now = Date.now()): Promise<{ html: string; ctx: Ctx }> {
  const ctx = await buildCtx(lang, place, ymd(year, month, 1), now);
  return { html: renderMonth(year, month, ctx), ctx };
}
