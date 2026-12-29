import type { Lang } from './langs.ts';
import { BASE } from './langs.ts';
import { ymd } from './format.ts';

export const href = (lang: Lang, path = ''): string => `${BASE}/${lang}/${path}`.replace(/\/{2,}$/, '/');
export const cityHref = (lang: Lang, slug: string) => `${BASE}/${lang}/panchang/${slug}/`;
export const dayHref = (lang: Lang, slug: string, y: number, m: number, d: number) => `${BASE}/${lang}/panchang/${slug}/${ymd(y, m, d)}/`;
/** Pages for any place and date are made in the browser; this URL carries the place in the query. */
export function dynamicHref(lang: Lang, place: { slug?: string; name: string; lat: number; lon: number; tz: string; state?: string; country?: string }, date?: string) {
  const q = new URLSearchParams();
  if (place.slug) q.set('c', place.slug);
  else q.set('c', [place.name, place.state ?? '', place.country ?? '', place.lat, place.lon, place.tz].join('~'));
  if (date) q.set('d', date);
  return `${BASE}/${lang}/panchang/?${q.toString()}`;
}
/** Cities that also get a pre-rendered page for each day of the window. */
export const DATED_CITIES = 10;
export const WINDOW_BEFORE = 7;
export const WINDOW_AFTER = 30;
