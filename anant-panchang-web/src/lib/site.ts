// Build-time helpers shared by the Astro pages.
import tops from '../data/topcities.json' with { type: 'json' };
import { LANGS } from './langs.ts';
import type { Lang } from './langs.ts';
import type { PlaceInfo } from './render.ts';

export const BUILD_NOW = Date.now();
export interface Top { slug: string; name: Record<Lang, string>; country: string; state: string; lat: number; lon: number; tz: string }
export const TOPS = tops as Top[];
export const placeOf = (t: Top, rank: number, lang: Lang): PlaceInfo =>
  ({ slug: t.slug, name: t.name.en, displayName: t.name[lang], state: t.state, country: t.country, lat: t.lat, lon: t.lon, tz: t.tz, rank });
export const langPaths = () => LANGS.map((lang) => ({ params: { lang } }));
export const slim = (p: PlaceInfo) => ({ slug: p.slug, name: p.name, displayName: p.displayName, state: p.state, country: p.country, lat: p.lat, lon: p.lon, tz: p.tz, rank: p.rank });
