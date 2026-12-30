// Finds a place by name among the top cities and the app's 153,000 cities (search shards). Used by the header search and by
// the birth place fields of the Kundli.
import type { Lang } from './langs.ts';
import type { PlaceInfo } from './render.ts';

export interface TopCity { slug: string; name: Record<Lang, string>; state: string; country: string; lat: number; lon: number; tz: string }
export interface PlaceHit { label: string; sub: string; place: PlaceInfo }
const memo: { tops?: TopCity[]; countries?: Record<number, string>; zones?: string[] } = {};

export const normName = (s: string) => s.normalize('NFKD').replace(/[^\x00-\x7f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
export async function topCities(base: string): Promise<TopCity[]> { return (memo.tops ??= await (await fetch(`${base}/data/topcities.json`)).json()); }
export const topPlace = (c: TopCity, rank: number, lang: Lang): PlaceInfo => ({ slug: c.slug, name: c.name.en, displayName: c.name[lang], state: c.state, country: c.country, lat: c.lat, lon: c.lon, tz: c.tz, rank });

async function countryName(base: string, id: number) {
  memo.countries ??= Object.fromEntries((await (await fetch(`${base}/data/places/countries.json`)).json() as [number, string][]));
  return memo.countries![id] ?? '';
}
async function zoneName(base: string, i: number) { memo.zones ??= await (await fetch(`${base}/data/places/timezones.json`)).json(); return memo.zones![i]; }

export async function searchPlaces(base: string, lang: Lang, raw: string, limit = 8): Promise<PlaceHit[]> {
  const q = raw.trim().toLowerCase(), nq = normName(raw), hits: PlaceHit[] = [];
  const tops = await topCities(base);
  tops.forEach((c, i) => { if (hits.length < 4 && Object.values(c.name).some((n) => n.toLowerCase().startsWith(q))) hits.push({ label: c.name[lang], sub: c.state, place: topPlace(c, i, lang) }); });
  if (nq.length >= 2) {
    try {
      const rows: [string, number, string, number, number, number][] = await (await fetch(`${base}/data/search/${nq.slice(0, 2)}.json`)).json();
      const found = rows.filter((r) => normName(r[0]).startsWith(nq)).slice(0, 40);
      found.sort((x, y) => (x[1] === 101 ? -1 : 0) - (y[1] === 101 ? -1 : 0));
      for (const r of found.slice(0, limit)) {
        const country = await countryName(base, r[1]);
        hits.push({ label: r[0], sub: [r[2], country].filter(Boolean).join(', '), place: { name: r[0], state: r[2], country, lat: r[3], lon: r[4], tz: await zoneName(base, r[5]) } });
      }
    } catch { /* offline: top cities only */ }
  }
  return hits;
}
