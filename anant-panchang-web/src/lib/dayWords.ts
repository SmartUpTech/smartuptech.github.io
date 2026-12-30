// Short explanations for the day page: what a festival or vrat is, and when it is kept. Four languages.
import type { Lang } from './langs.ts';
import { appStrings } from './i18n.ts';
import type { Category } from './festivals.ts';

const W = {
  en: { today: 'Festivals and vrats on this day', observed: 'Observed on', sunMoonSun: 'Sun', sunMoonMoon: 'Moon', samvat: 'Vikram Samvat', moonNot: 'Moon has not risen yet', moonSet: 'Moon has set' },
  hi: { today: 'इस दिन के पर्व और व्रत', observed: 'कब मनाया जाता है', sunMoonSun: 'सूर्य', sunMoonMoon: 'चंद्रमा', samvat: 'विक्रम संवत', moonNot: 'चंद्रमा अभी उदय नहीं हुआ', moonSet: 'चंद्रमा अस्त हो चुका है' },
  mr: { today: 'या दिवसाचे सण आणि व्रते', observed: 'केव्हा साजरा केला जातो', sunMoonSun: 'सूर्य', sunMoonMoon: 'चंद्र', samvat: 'विक्रम संवत', moonNot: 'चंद्र अजून उगवला नाही', moonSet: 'चंद्र मावळला आहे' },
  gu: { today: 'આ દિવસના તહેવાર અને વ્રત', observed: 'ક્યારે ઉજવાય છે', sunMoonSun: 'સૂર્ય', sunMoonMoon: 'ચંદ્ર', samvat: 'વિક્રમ સંવત', moonNot: 'ચંદ્ર હજી ઊગ્યો નથી', moonSet: 'ચંદ્ર આથમી ગયો છે' },
} as const;
export const dayWords = (lang: Lang) => W[lang];

const CATEGORY: Record<Category, Record<Lang, string>> = {
  ekadashi: { en: 'Ekadashi is the 11th tithi of each fortnight, kept with a fast for Vishnu.', hi: 'एकादशी हर पक्ष की ग्यारहवीं तिथि है, जिस दिन विष्णु के लिए व्रत रखा जाता है।', mr: 'एकादशी ही प्रत्येक पक्षातील अकरावी तिथी आहे; या दिवशी विष्णूसाठी उपवास केला जातो.', gu: 'એકાદશી દરેક પક્ષની અગિયારમી તિથિ છે, જે દિવસે વિષ્ણુ માટે ઉપવાસ કરાય છે.' },
  pradosh: { en: 'Pradosh is the twilight of the 13th tithi, when Shiva is worshipped.', hi: 'प्रदोष त्रयोदशी तिथि की संध्या का समय है, जब शिव की पूजा होती है।', mr: 'प्रदोष म्हणजे त्रयोदशी तिथीचा संध्याकाळचा काळ, ज्या वेळी शिवपूजा केली जाते.', gu: 'પ્રદોષ એટલે ત્રયોદશી તિથિનો સંધ્યાકાળ, જ્યારે શિવપૂજા થાય છે.' },
  purnima: { en: 'Purnima is the full-moon day, the 15th tithi of the bright fortnight.', hi: 'पूर्णिमा शुक्ल पक्ष की पंद्रहवीं तिथि, यानी पूर्ण चंद्र का दिन है।', mr: 'पौर्णिमा म्हणजे शुक्ल पक्षाची पंधरावी तिथी, पूर्ण चंद्राचा दिवस.', gu: 'પૂર્ણિમા એટલે શુક્લ પક્ષની પંદરમી તિથિ, પૂનમનો દિવસ.' },
  chaturthi: { en: 'Chaturthi is the 4th tithi of a fortnight, kept for Ganesha.', hi: 'चतुर्थी पक्ष की चौथी तिथि है, जो गणेश जी को समर्पित है।', mr: 'चतुर्थी ही पक्षातील चौथी तिथी आहे, गणपतीला समर्पित.', gu: 'ચતુર્થી પક્ષની ચોથી તિથિ છે, ગણેશજીને સમર્પિત.' },
  vrat: { en: 'A vrat is a fast or vow kept on a particular tithi.', hi: 'व्रत किसी विशेष तिथि पर रखा जाने वाला उपवास या संकल्प है।', mr: 'व्रत म्हणजे विशिष्ट तिथीला केलेला उपवास किंवा संकल्प.', gu: 'વ્રત એટલે ચોક્કસ તિથિએ કરાતો ઉપવાસ કે સંકલ્પ.' },
  festival: { en: 'A festival of the Hindu calendar, kept on the tithi shown.', hi: 'हिंदू पंचांग का पर्व, जो दर्शाई गई तिथि पर मनाया जाता है।', mr: 'हिंदू पंचांगातील सण, दर्शवलेल्या तिथीला साजरा केला जातो.', gu: 'હિંદુ પંચાંગનો તહેવાર, દર્શાવેલી તિથિએ ઉજવાય છે.' },
  shraddha: { en: 'Shraddha is the rite for ancestors during Pitru Paksha.', hi: 'श्राद्ध पितृ पक्ष में पूर्वजों के लिए किया जाने वाला कर्म है।', mr: 'श्राद्ध म्हणजे पितृपक्षात पूर्वजांसाठी केले जाणारे कर्म.', gu: 'શ્રાદ્ધ એટલે પિતૃપક્ષમાં પૂર્વજો માટે કરાતું કર્મ.' },
};
const SPECIFIC: [string, Record<Lang, string>][] = [
  ['kalashtami', { en: 'Kalashtami is the monthly vrat on Krishna Ashtami, dedicated to Kaal Bhairav.', hi: 'कालाष्टमी हर महीने कृष्ण पक्ष की अष्टमी का व्रत है, जो काल भैरव को समर्पित है।', mr: 'कालाष्टमी हे दर महिन्याच्या कृष्ण पक्षातील अष्टमीचे व्रत आहे, काल भैरवाला समर्पित.', gu: 'કાલાષ્ટમી દર મહિનાની કૃષ્ણ પક્ષની અષ્ટમીનું વ્રત છે, કાલ ભૈરવને સમર્પિત.' }],
  ['masik shivaratri', { en: 'Masik Shivaratri is the monthly night vrat of Shiva on Krishna Chaturdashi.', hi: 'मासिक शिवरात्रि हर महीने कृष्ण चतुर्दशी की रात का शिव व्रत है।', mr: 'मासिक शिवरात्री हे दर महिन्याच्या कृष्ण चतुर्दशीच्या रात्रीचे शिवव्रत आहे.', gu: 'માસિક શિવરાત્રિ દર મહિનાની કૃષ્ણ ચતુર્દશીની રાત્રિનું શિવવ્રત છે.' }],
];
/** One sentence on what the observance is. */
export function blurb(name: string, cat: Category, lang: Lang): string {
  const n = name.toLowerCase();
  return (SPECIFIC.find(([k]) => n.includes(k))?.[1] ?? CATEGORY[cat])[lang];
}
const TITHI_EN = ['Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami', 'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami', 'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi'];
/** "Krishna Ashtami" in the reader's language, from a rule such as "Pausha- Krishna Ashtami"; null when it is not a plain tithi rule. */
export function observedOn(rule: string | undefined, lang: Lang): string | null {
  const m = rule?.match(/-\s*(Shukla|Krishna)\s+(\w+)\s*$/i);
  if (!m) return null;
  const a = appStrings(lang), krishna = /krishna/i.test(m[1]);
  const t = m[2].toLowerCase();
  let i = TITHI_EN.findIndex((x) => x.toLowerCase() === t || (t === 'dwadashi' && x === 'Dwadashi') || (t === 'chaturdasi' && x === 'Chaturdashi'));
  const full = t === 'purnima' ? 14 : t === 'amavasya' ? 29 : i < 0 ? -1 : i + (krishna ? 15 : 0);
  if (full < 0) return null;
  const paksha = (krishna ? a.krishna_paksha : a.shukla_paksha) as string;
  return `${paksha} ${a.tithi[full]}`;
}
