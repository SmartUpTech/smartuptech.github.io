import type { Lang } from './langs.ts';
import { UI_STRINGS } from './ui.ts';
import type { UI } from './ui.ts';
import appEn from '../data/i18n/app.en.json' with { type: 'json' };
import appHi from '../data/i18n/app.hi.json' with { type: 'json' };
import appMr from '../data/i18n/app.mr.json' with { type: 'json' };
import appGu from '../data/i18n/app.gu.json' with { type: 'json' };

/** The app's own translated strings (src/data/i18n/app.<lang>.json, exported from the Android resources). */
export interface AppStrings {
  app_name: string; tithi: string[]; nakshatra: string[]; karna: string[]; yog: string[];
  sunrise: string; sunset: string; moonrise: string; moonset: string; shukla_paksha: string; krishna_paksha: string;
  brahma_muhurta: string; abhijit_muhurat: string; rahu_kaal: string; yamagand: string; gulika_kaal: string;
  vijay_muhurat: string; amrit_kaal: string; choghadiya: string;
  udveg: string; chal: string; labh: string; amrut: string; kaal: string; shubh: string; rog: string;
  Sunday: string; Monday: string; Tuesday: string; Wednesday: string; Thursday: string; Friday: string; Saturday: string;
  [k: string]: string | string[];
}
const APP: Record<Lang, AppStrings> = { en: appEn as AppStrings, hi: appHi as AppStrings, mr: appMr as AppStrings, gu: appGu as AppStrings };
export const appStrings = (lang: Lang): AppStrings => APP[lang];
export const ui = (lang: Lang): UI => UI_STRINGS[lang];

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] as const;
export const weekdayName = (lang: Lang, wd: number) => APP[lang][DAYS[wd]] as string;
/** Month names, hindi_month_N: 1 = Magh ... 12 = Paush (the app's numbering). */
export const lunarMonthName = (lang: Lang, n: number) => APP[lang]['hindi_month_' + n] as string;
export const gregMonthName = (lang: Lang, m: number) => APP[lang]['english_month_' + m] as string;
