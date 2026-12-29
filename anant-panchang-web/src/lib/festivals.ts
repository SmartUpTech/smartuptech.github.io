import type { Lang } from './langs.ts';
import { slugify } from './format.ts';

export interface Festival { d: string; n: string; p: number; i?: string; r?: string; m?: string }
export type MonthSystem = 'amanta' | 'purnimanta';
export type Category = 'ekadashi' | 'pradosh' | 'purnima' | 'chaturthi' | 'vrat' | 'festival' | 'shraddha';

const OTHER_VRATS = new Set(['Aadi Amavasai', 'Aghora Chaturdashi', 'Ananga Trayodashi', 'Atla Tadde', 'Dharmaraja Dashami', 'Gorupini Shashti',
  'Hala Shashti', 'Karadaiyan Nombu', 'Madhukrishna Trayodashi', 'Mahananda Navami', 'Masik Karthigai', 'Masik Krishna Janmashtami', 'Sheetala Shashti']);

/** Port of the app's FestivalCategory.of(): groups an event by its English name. */
export function categoryOf(event: string): Category {
  const has = (w: string) => event.toLowerCase().includes(w.toLowerCase());
  if (has('Shraddha') || has('Sarva Pitru')) return 'shraddha';
  if (has('Ekadashi')) return 'ekadashi';
  if (has('Pradosh')) return 'pradosh';
  if (has('Purnima')) return 'purnima';
  if (has('Ganesh Chaturthi')) return 'festival';
  if (has('Chaturthi') || has('Chathurti')) return 'chaturthi';
  if (has('Maha Shivaratri')) return 'festival';
  if (OTHER_VRATS.has(event.trim())) return 'vrat';
  if (has('Vrat') || has('Shivaratri') || has('Kalashtami') || has('Durgashtami') || has('Skanda Shashti') || has('Dwadashi') || has('Amavasya') || has('Sakat Chauth')) return 'vrat';
  return 'festival';
}
export const CATEGORY_ICON: Record<Category, string> = {
  ekadashi: 'fest-ekadashi', pradosh: 'fest-pradosh', purnima: 'fest-purnima', chaturthi: 'fest-chaturthi', vrat: 'fest-vrat', festival: 'fest-festival', shraddha: 'shraddha',
};

const AMAVASYA = ' Amavasya';
const MONTHS = ['Chaitra', 'Vaishakh', 'Jyeshtha', 'Ashadha', 'Shravan', 'Bhadrapad', 'Ashwin', 'Kartik', 'Margashirsha', 'Paush', 'Magh', 'Phalgun'];
/** Port of MonthSystem.eventName: the database names Amavasya events the Purnimanta way. */
export function eventNameFor(name: string, system: MonthSystem): string {
  if (system !== 'amanta') return name;
  const t = name.trim();
  if (!t.endsWith(AMAVASYA)) return name;
  const i = MONTHS.indexOf(t.slice(0, -AMAVASYA.length));
  if (i < 0) return name;
  return MONTHS[(i + MONTHS.length - 1) % MONTHS.length] + AMAVASYA;
}
export const shows = (f: Festival, system: MonthSystem) => !f.m || f.m === system;

const PURNIMANTA_STATES = new Set(['Bihar', 'Chandigarh', 'Chhattisgarh', 'Delhi', 'Haryana', 'Himachal Pradesh', 'Jammu and Kashmir', 'Jharkhand', 'Ladakh', 'Madhya Pradesh', 'Odisha', 'Punjab', 'Rajasthan', 'Uttar Pradesh', 'Uttarakhand']);
/** The app's default: India decides by state; elsewhere Hindi and Odia users get Purnimanta. */
export function defaultSystem(country: string | undefined, state: string | undefined, lang: Lang): MonthSystem {
  if (country === 'India' && state) return PURNIMANTA_STATES.has(state.trim()) ? 'purnimanta' : 'amanta';
  return lang === 'hi' ? 'purnimanta' : 'amanta';
}

export type NameMap = Record<string, string>;
export function festivalName(f: Festival, lang: Lang, names: NameMap | undefined, system: MonthSystem): string {
  const key = eventNameFor(f.n, system);
  return lang === 'en' ? key : (names?.[key] ?? names?.[f.n] ?? key);
}
export const festivalSlug = (englishName: string) => slugify(englishName);
export const sortFestivals = (list: Festival[]) => [...list].sort((a, b) => a.p - b.p);
