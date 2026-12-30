// Festival muhurat lines for the day page and the festival pages, in the four languages.
import type { Lang } from './langs.ts';
import { esc, fmtTime, localYmd } from './format.ts';
import { festivalMuhurat, festivalOf } from '../engine/festivalMuhurat.ts';
import type { Purpose, Ymd } from '../engine/festivalMuhurat.ts';
import { gregMonthName } from './i18n.ts';

type Words = Record<Purpose, string> & { muhurat: string; nextDay: string; madhyam: string; tithiNote: string; avoidMoon: string; calcLink: string; place: string };
const WORDS: Record<Lang, Words> = {
  en: {
    puja: 'Puja muhurat', lakshmi: 'Lakshmi Puja', nishitaPuja: 'Nishita Puja', rakhi: 'Rakhi tying', sthapana: 'Idol installation', visarjan: 'Visarjan (immersion)',
    abhyang: 'Abhyang snan', tilak: 'Tilak', kalash: 'Kalash sthapana', sandhi: 'Sandhi Puja', holika: 'Holika Dahan', arghyaEvening: 'Evening arghya (sunset)',
    arghyaMorning: 'Morning arghya (sunrise)', prahar: 'Prahar', punyaKaal: 'Punya Kaal', mahaPunya: 'Maha Punya Kaal', moonrise: 'Moonrise', deep: 'Deep daan',
    vijay: 'Vijay Muhurat', dwadashiEnds: 'Dwadashi ends', parana: 'Parana (breaking the fast)', muhurat: 'Muhurat', nextDay: 'next day', madhyam: 'Madhyam: the lagna that suits it does not fall in this window',
    tithiNote: 'Worked out for the tithi running in the right part of the day.', avoidMoon: 'Avoid seeing the Moon', calcLink: 'How it is calculated', place: 'for',
  },
  hi: {
    puja: 'पूजा मुहूर्त', lakshmi: 'लक्ष्मी पूजा', nishitaPuja: 'निशीथ पूजा', rakhi: 'राखी बाँधने का समय', sthapana: 'मूर्ति स्थापना', visarjan: 'विसर्जन',
    abhyang: 'अभ्यंग स्नान', tilak: 'तिलक', kalash: 'कलश स्थापना', sandhi: 'संधि पूजा', holika: 'होलिका दहन', arghyaEvening: 'सायं अर्घ्य (सूर्यास्त)',
    arghyaMorning: 'प्रातः अर्घ्य (सूर्योदय)', prahar: 'प्रहर', punyaKaal: 'पुण्य काल', mahaPunya: 'महा पुण्य काल', moonrise: 'चंद्रोदय', deep: 'दीपदान',
    vijay: 'विजय मुहूर्त', dwadashiEnds: 'द्वादशी समाप्त', parana: 'पारण (व्रत खोलना)', muhurat: 'मुहूर्त', nextDay: 'अगले दिन', madhyam: 'मध्यम: इसके लिए उपयुक्त लग्न इस समय में नहीं आता',
    tithiNote: 'दिन के सही भाग में चल रही तिथि के अनुसार गणना।', avoidMoon: 'चंद्रमा देखने से बचें', calcLink: 'गणना कैसे होती है', place: 'के लिए',
  },
  mr: {
    puja: 'पूजा मुहूर्त', lakshmi: 'लक्ष्मीपूजन', nishitaPuja: 'निशीथ पूजा', rakhi: 'राखी बांधण्याची वेळ', sthapana: 'मूर्ती स्थापना', visarjan: 'विसर्जन',
    abhyang: 'अभ्यंगस्नान', tilak: 'टिळा', kalash: 'घटस्थापना', sandhi: 'संधी पूजा', holika: 'होलिका दहन', arghyaEvening: 'सायंकाळचे अर्घ्य (सूर्यास्त)',
    arghyaMorning: 'सकाळचे अर्घ्य (सूर्योदय)', prahar: 'प्रहर', punyaKaal: 'पुण्यकाल', mahaPunya: 'महापुण्यकाल', moonrise: 'चंद्रोदय', deep: 'दीपदान',
    vijay: 'विजय मुहूर्त', dwadashiEnds: 'द्वादशी समाप्त', parana: 'पारणे (उपवास सोडणे)', muhurat: 'मुहूर्त', nextDay: 'दुसऱ्या दिवशी', madhyam: 'मध्यम: यासाठी योग्य लग्न या वेळेत येत नाही',
    tithiNote: 'दिवसाच्या योग्य भागात चालू असलेल्या तिथीनुसार गणना.', avoidMoon: 'चंद्र पाहणे टाळा', calcLink: 'गणना कशी होते', place: 'साठी',
  },
  gu: {
    puja: 'પૂજા મુહૂર્ત', lakshmi: 'લક્ષ્મી પૂજન', nishitaPuja: 'નિશીથ પૂજા', rakhi: 'રાખડી બાંધવાનો સમય', sthapana: 'મૂર્તિ સ્થાપના', visarjan: 'વિસર્જન',
    abhyang: 'અભ્યંગ સ્નાન', tilak: 'તિલક', kalash: 'કળશ સ્થાપના', sandhi: 'સંધિ પૂજા', holika: 'હોલિકા દહન', arghyaEvening: 'સાંજનું અર્ઘ્ય (સૂર્યાસ્ત)',
    arghyaMorning: 'સવારનું અર્ઘ્ય (સૂર્યોદય)', prahar: 'પ્રહર', punyaKaal: 'પુણ્ય કાળ', mahaPunya: 'મહા પુણ્ય કાળ', moonrise: 'ચંદ્રોદય', deep: 'દીપદાન',
    vijay: 'વિજય મુહૂર્ત', dwadashiEnds: 'દ્વાદશી સમાપ્ત', parana: 'પારણ (વ્રત છોડવું)', muhurat: 'મુહૂર્ત', nextDay: 'બીજા દિવસે', madhyam: 'મધ્યમ: તેને અનુકૂળ લગ્ન આ સમયમાં આવતું નથી',
    tithiNote: 'દિવસના યોગ્ય ભાગમાં ચાલતી તિથિ મુજબ ગણતરી.', avoidMoon: 'ચંદ્ર જોવાનું ટાળો', calcLink: 'ગણતરી કેવી રીતે થાય છે', place: 'માટે',
  },
};
export const muhuratWords = (lang: Lang) => WORDS[lang];

interface Where { lat: number; lon: number; tz: string }
const parts = (iso: string): Ymd => { const [y, m, d] = iso.split('-').map(Number); return { y, m, d }; };

/** The muhurat lines of one festival event on its calendar date, or '' when the festival has none or the place has no sunrise. */
export function muhuratLines(event: string, date: string, where: Where, lang: Lang): string {
  if (!festivalOf(event)) return '';
  let r;
  try { r = festivalMuhurat(event, parts(date), where.lat, where.lon); } catch { return ''; }
  if (!r) return '';
  const w = WORDS[lang];
  const dayWord = (ms: number) => { const [, m, d] = localYmd(ms, where.tz).split('-').map(Number); return `${d} ${gregMonthName(lang, m)}`; };
  /** One time or a range; the date is named once when the range is not on the festival's own date, and again only where it runs into another day. */
  const show = (start: number, end: number) => {
    const same = localYmd(start, where.tz) === localYmd(end, where.tz), own = localYmd(start, where.tz) === date;
    if (end - start < 60_000) return own ? fmtTime(start, where.tz) : `${dayWord(start)}, ${fmtTime(start, where.tz)}`;
    if (same) return `${own ? '' : dayWord(start) + ', '}${fmtTime(start, where.tz)} – ${fmtTime(end, where.tz)}`;
    return `${own ? '' : dayWord(start) + ' '}${fmtTime(start, where.tz)} – ${dayWord(end)} ${fmtTime(end, where.tz)}`;
  };
  const lines = r.windows.map((x) => {
    const label = x.purpose === 'prahar' ? `${w.prahar} ${x.index}` : w[x.purpose];
    return `<li><span>${esc(label)}${x.quality === 'madhyam' ? `<small class="mut bl">${esc(w.madhyam)}</small>` : ''}</span><b>${esc(show(x.start, x.end))}</b></li>`;
  });
  if (r.avoidMoon) lines.push(`<li class="mut"><span>${esc(w.avoidMoon)}</span><b>${esc(show(r.avoidMoon.start, r.avoidMoon.end))}</b></li>`);
  return `<ul class="mlines">${lines.join('')}</ul>`;
}

/** The muhurat block of a festival page: one heading per upcoming date, the lines for the place under it. */
export function muhuratBlock(event: string, dates: string[], where: Where & { name: string }, lang: Lang): string {
  const w = WORDS[lang];
  const parts_ = dates.map((iso) => {
    const lines = muhuratLines(event, iso, where, lang);
    if (!lines) return '';
    const [y, m, d] = iso.split('-').map(Number);
    return `<h3>${d} ${esc(gregMonthName(lang, m))} ${y}</h3>${lines}`;
  }).filter(Boolean);
  if (!parts_.length) return '';
  return `<h2 class="h2 hi">${esc(w.muhurat)} <span class="mut small">${esc(w.place)} ${esc(where.name)}</span></h2>${parts_.join('')}<p class="mut small">${esc(w.tithiNote)}</p>`;
}
