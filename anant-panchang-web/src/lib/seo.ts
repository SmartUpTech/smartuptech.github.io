import type { Lang } from './langs.ts';
import { BASE, SITE, PLAY_STORE } from './langs.ts';
import { ui } from './i18n.ts';

type T = (v: Record<string, string>) => string;
const f = (s: string): T => (v) => s.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? '');
interface Titles { day: T; dayDesc: T; city: T; cityDesc: T; month: T; monthDesc: T; fest: T; festDesc: T; festYear: T; festYearDesc: T; home: T; homeDesc: T }

export const TITLES: Record<Lang, Titles> = {
  hi: {
    day: f('{date} का पंचांग, {place}: तिथि, नक्षत्र, राहु काल | अनंत पंचांग'), dayDesc: f('{place} में {date} का पंचांग: तिथि {tithi}, नक्षत्र {nak}, योग, करण, सूर्योदय {rise}, सूर्यास्त {set}, राहु काल, अभिजित मुहूर्त और चौघड़िया।'),
    city: f('आज का पंचांग, {place}: तिथि, नक्षत्र, राहु काल | अनंत पंचांग'), cityDesc: f('{place} का आज का पंचांग: तिथि, नक्षत्र, योग, करण, सूर्योदय, सूर्यास्त, राहु काल, अभिजित मुहूर्त और चौघड़िया, स्थानीय सूर्योदय के अनुसार।'),
    month: f('{month} {year} का हिन्दू कैलेंडर, {place} | अनंत पंचांग'), monthDesc: f('{month} {year} का हिन्दू पंचांग कैलेंडर: हर दिन की तिथि, व्रत और त्योहार, {place} के अनुसार।'),
    fest: f('{name} {year}: तारीख और समय | अनंत पंचांग'), festDesc: f('{name} कब है? {name} की तारीखें: {dates}।'),
    festYear: f('{year} के हिन्दू त्योहार और व्रत की तारीखें | अनंत पंचांग'), festYearDesc: f('{year} में सभी हिन्दू त्योहारों, व्रतों, एकादशी, प्रदोष, पूर्णिमा और अमावस्या की तारीखें।'),
    home: f('अनंत पंचांग: आज का पंचांग, तिथि, राहु काल, त्योहार'), homeDesc: f('सटीक और भरोसेमंद हिन्दू पंचांग: आज की तिथि, नक्षत्र, योग, करण, राहु काल, चौघड़िया और त्योहार, आपके शहर के सूर्योदय के अनुसार।'),
  },
  en: {
    day: f('Panchang for {date}, {place}: Tithi, Nakshatra, Rahu Kaal | Anant Panchang'), dayDesc: f('Panchang for {date} in {place}: Tithi {tithi}, Nakshatra {nak}, Yoga, Karana, sunrise {rise}, sunset {set}, Rahu Kaal, Abhijit Muhurat and Choghadiya.'),
    city: f("Today's Panchang, {place}: Tithi, Nakshatra, Rahu Kaal | Anant Panchang"), cityDesc: f("Today's Panchang for {place}: Tithi, Nakshatra, Yoga, Karana, sunrise, sunset, Rahu Kaal, Abhijit Muhurat and Choghadiya, calculated for local sunrise."),
    month: f('{month} {year} Hindu calendar, {place} | Anant Panchang'), monthDesc: f('Hindu Panchang calendar for {month} {year}: tithi, vrats and festivals for every day, for {place}.'),
    fest: f('{name} {year}: date and time | Anant Panchang'), festDesc: f('When is {name}? Dates of {name}: {dates}.'),
    festYear: f('Hindu festivals and vrat dates {year} | Anant Panchang'), festYearDesc: f('Dates of all Hindu festivals and vrats in {year}, including Ekadashi, Pradosh, Purnima and Amavasya.'),
    home: f("Anant Panchang: today's Panchang, Tithi, Rahu Kaal, festivals"), homeDesc: f("An accurate, trusted Hindu Panchang: today's Tithi, Nakshatra, Yoga, Karana, Rahu Kaal, Choghadiya and festivals, calculated for the sunrise of your city."),
  },
  mr: {
    day: f('{date} चे पंचांग, {place}: तिथी, नक्षत्र, राहू काळ | अनंत पंचांग'), dayDesc: f('{place} मधील {date} चे पंचांग: तिथी {tithi}, नक्षत्र {nak}, योग, करण, सूर्योदय {rise}, सूर्यास्त {set}, राहू काळ, अभिजित मुहूर्त आणि चौघडिया.'),
    city: f('आजचे पंचांग, {place}: तिथी, नक्षत्र, राहू काळ | अनंत पंचांग'), cityDesc: f('{place} चे आजचे पंचांग: तिथी, नक्षत्र, योग, करण, सूर्योदय, सूर्यास्त, राहू काळ, अभिजित मुहूर्त आणि चौघडिया, स्थानिक सूर्योदयानुसार.'),
    month: f('{month} {year} दिनदर्शिका, {place} | अनंत पंचांग'), monthDesc: f('{month} {year} ची हिंदू पंचांग दिनदर्शिका: प्रत्येक दिवसाची तिथी, व्रते आणि सण, {place} नुसार.'),
    fest: f('{name} {year}: तारीख आणि वेळ | अनंत पंचांग'), festDesc: f('{name} केव्हा आहे? {name} च्या तारखा: {dates}.'),
    festYear: f('{year} मधील हिंदू सण आणि व्रतांच्या तारखा | अनंत पंचांग'), festYearDesc: f('{year} मधील सर्व हिंदू सण, व्रते, एकादशी, प्रदोष, पौर्णिमा आणि अमावस्येच्या तारखा.'),
    home: f('अनंत पंचांग: आजचे पंचांग, तिथी, राहू काळ, सण'), homeDesc: f('अचूक आणि विश्वासार्ह हिंदू पंचांग: आजची तिथी, नक्षत्र, योग, करण, राहू काळ, चौघडिया आणि सण, तुमच्या शहरातील सूर्योदयानुसार.'),
  },
  gu: {
    day: f('{date} નું પંચાંગ, {place}: તિથિ, નક્ષત્ર, રાહુ કાળ | અનંત પંચાંગ'), dayDesc: f('{place} માં {date} નું પંચાંગ: તિથિ {tithi}, નક્ષત્ર {nak}, યોગ, કરણ, સૂર્યોદય {rise}, સૂર્યાસ્ત {set}, રાહુ કાળ, અભિજિત મુહૂર્ત અને ચોઘડિયું.'),
    city: f('આજનું પંચાંગ, {place}: તિથિ, નક્ષત્ર, રાહુ કાળ | અનંત પંચાંગ'), cityDesc: f('{place} નું આજનું પંચાંગ: તિથિ, નક્ષત્ર, યોગ, કરણ, સૂર્યોદય, સૂર્યાસ્ત, રાહુ કાળ, અભિજિત મુહૂર્ત અને ચોઘડિયું, સ્થાનિક સૂર્યોદય મુજબ.'),
    month: f('{month} {year} કેલેન્ડર, {place} | અનંત પંચાંગ'), monthDesc: f('{month} {year} નું હિન્દુ પંચાંગ કેલેન્ડર: દરેક દિવસની તિથિ, વ્રત અને તહેવાર, {place} મુજબ.'),
    fest: f('{name} {year}: તારીખ અને સમય | અનંત પંચાંગ'), festDesc: f('{name} ક્યારે છે? {name} ની તારીખો: {dates}.'),
    festYear: f('{year} ના હિન્દુ તહેવારો અને વ્રતની તારીખો | અનંત પંચાંગ'), festYearDesc: f('{year} માં બધા હિન્દુ તહેવારો, વ્રત, એકાદશી, પ્રદોષ, પૂર્ણિમા અને અમાસની તારીખો.'),
    home: f('અનંત પંચાંગ: આજનું પંચાંગ, તિથિ, રાહુ કાળ, તહેવાર'), homeDesc: f('ચોક્કસ અને વિશ્વસનીય હિન્દુ પંચાંગ: આજની તિથિ, નક્ષત્ર, યોગ, કરણ, રાહુ કાળ, ચોઘડિયું અને તહેવાર, તમારા શહેરના સૂર્યોદય મુજબ.'),
  },
};

export const org = () => ({ '@context': 'https://schema.org', '@type': 'Organization', name: 'SmartUp Tech', url: SITE, logo: `${SITE}${BASE}/brand/icon-512.png` });
export const appLd = (lang: Lang) => ({
  '@context': 'https://schema.org', '@type': 'MobileApplication', name: 'Anant Panchang', operatingSystem: 'ANDROID', applicationCategory: 'LifestyleApplication',
  url: PLAY_STORE, downloadUrl: PLAY_STORE, inLanguage: lang, publisher: { '@type': 'Organization', name: 'SmartUp Tech' }, offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
});
export const breadcrumbs = (lang: Lang, items: Array<[string, string]>) => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${SITE}${BASE}/${lang}/${path}` })),
});
export const faqLd = (qa: Array<[string, string]>) => ({
  '@context': 'https://schema.org', '@type': 'FAQPage',
  mainEntity: qa.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
});
export const brandName = (lang: Lang) => ui(lang).brand;
