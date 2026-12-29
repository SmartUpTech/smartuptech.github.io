export const LANGS = ['hi', 'en', 'mr', 'gu'] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = 'hi';

export const LANG_META: Record<Lang, { name: string; htmlLang: string; locale: string; ogLocale: string }> = {
  hi: { name: 'हिन्दी', htmlLang: 'hi', locale: 'hi-IN', ogLocale: 'hi_IN' },
  en: { name: 'English', htmlLang: 'en', locale: 'en-IN', ogLocale: 'en_IN' },
  mr: { name: 'मराठी', htmlLang: 'mr', locale: 'mr-IN', ogLocale: 'mr_IN' },
  gu: { name: 'ગુજરાતી', htmlLang: 'gu', locale: 'gu-IN', ogLocale: 'gu_IN' },
};

export const SITE = 'https://smartuptech.in';
export const BASE = '/anant-panchang-web';
export const PLAY_STORE = 'https://play.google.com/store/apps/details?id=net.smartlogic.hinducalendar';

export function playLink(source: string, lang: Lang): string {
  const referrer = encodeURIComponent(`utm_source=web&utm_medium=${source}&utm_campaign=anant_panchang_web`);
  return `${PLAY_STORE}&hl=${lang}&referrer=${referrer}`;
}
export function isLang(x: string): x is Lang { return (LANGS as readonly string[]).includes(x); }
