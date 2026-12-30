// Words of the Muhurat Finder and Kundli pages, in the four languages. Tithi, nakshatra and yoga names come from the app strings.
import type { Lang } from './langs.ts';

export interface ToolWords {
  events: [string, string, string, string, string]; rashi: string[]; planets: string[]; planetShort: string[]; kootas: string[];
  quality: { uttam: string; madhyam: string }; verdict: { excellent: string; good: string; acceptable: string; not_recommended: string };
  [k: string]: unknown;
}
const common = {
  en: {
    muhurat: 'Muhurat Finder', muhuratH1: 'Find auspicious dates', muhuratSub: 'Marriage, Griha Pravesh, vehicle, naming and business muhurats for your city, worked out from the same Panchang engine as the Anant Panchang app.',
    event: 'Event', from: 'From', to: 'To', flexible: 'Also show dates up to 7 days outside this range', find: 'Find muhurats', maxRange: 'Choose at most 90 days.',
    none: 'No muhurat in this range. Try a longer range or tick "also show dates outside this range".', outside: 'outside range', place: 'Place', searching: 'Searching…',
    window: 'Muhurat', tithi: 'Tithi', nakshatra: 'Nakshatra', yoga: 'Yoga', weekday: 'Weekday', quality: 'Quality', howCalc: 'How it is calculated',
    results: 'Muhurats in', found: 'dates found', kundli: 'Kundli', kundliH1: 'Janma Kundli and Kundli matching', kundliSub: 'Birth chart, planets, Navamsa, Vimshottari dasha and 36-point Ashtakoota matching, calculated in your browser. Nothing is sent or stored.',
    tabChart: 'Janma Kundli', tabMatch: 'Kundli matching', name: 'Name', dob: 'Date of birth', tob: 'Time of birth', birthplace: 'Birth place', pickPlace: 'Search a city', generate: 'Show Kundli', matchBtn: 'Match Kundli',
    groom: 'Groom', bride: 'Bride', lagna: 'Lagna', moonSign: 'Moon sign', sunSign: 'Sun sign', pada: 'Pada', planet: 'Planet', sign: 'Sign', degree: 'Degree', house: 'House', retro: 'R',
    chartLagna: 'Lagna chart', chartNavamsa: 'Navamsa chart', birthPanchang: 'Panchang at birth', dasha: 'Vimshottari dasha', maha: 'Maha dasha', antar: 'Antar dasha running now', till: 'until',
    score: 'Guna score', outOf: 'out of 36', points: 'Points', max: 'Out of', nadiDosha: 'Nadi dosha is present.', bhakootDosha: 'Bhakoot dosha is present.', needPlace: 'Choose the birth place from the list.', paksha: 'Paksha', shukla: 'Shukla', krishna: 'Krishna', karana: 'Karana',
    ascendant: 'Ascendant', meaning: 'Moon at birth', share: 'Share', appH: 'Open this in the app', appP: 'Save Kundlis, download the PDF report and match any two Kundlis in the Anant Panchang app.',
  },
  hi: {
    muhurat: 'मुहूर्त खोजक', muhuratH1: 'शुभ तिथियाँ खोजें', muhuratSub: 'विवाह, गृह प्रवेश, वाहन, नामकरण और व्यापार के मुहूर्त आपके शहर के लिए, अनंत पंचांग ऐप वाले ही पंचांग इंजन से।',
    event: 'कार्य', from: 'से', to: 'तक', flexible: 'इस अवधि से 7 दिन आगे-पीछे की तिथियाँ भी दिखाएँ', find: 'मुहूर्त खोजें', maxRange: 'अधिकतम 90 दिन चुनें।',
    none: 'इस अवधि में कोई मुहूर्त नहीं मिला। अवधि बढ़ाएँ या "अवधि से बाहर की तिथियाँ" चुनें।', outside: 'अवधि से बाहर', place: 'स्थान', searching: 'खोज रहे हैं…',
    window: 'मुहूर्त', tithi: 'तिथि', nakshatra: 'नक्षत्र', yoga: 'योग', weekday: 'वार', quality: 'श्रेणी', howCalc: 'गणना कैसे होती है',
    results: 'मुहूर्त –', found: 'तिथियाँ मिलीं', kundli: 'कुंडली', kundliH1: 'जन्म कुंडली और कुंडली मिलान', kundliSub: 'जन्म चार्ट, ग्रह, नवांश, विंशोत्तरी दशा और 36 गुण अष्टकूट मिलान, आपके ब्राउज़र में ही गणना। कुछ भी भेजा या सहेजा नहीं जाता।',
    tabChart: 'जन्म कुंडली', tabMatch: 'कुंडली मिलान', name: 'नाम', dob: 'जन्म तिथि', tob: 'जन्म समय', birthplace: 'जन्म स्थान', pickPlace: 'शहर खोजें', generate: 'कुंडली देखें', matchBtn: 'कुंडली मिलाएँ',
    groom: 'वर', bride: 'वधू', lagna: 'लग्न', moonSign: 'चंद्र राशि', sunSign: 'सूर्य राशि', pada: 'चरण', planet: 'ग्रह', sign: 'राशि', degree: 'अंश', house: 'भाव', retro: 'व',
    chartLagna: 'लग्न कुंडली', chartNavamsa: 'नवांश कुंडली', birthPanchang: 'जन्म के समय का पंचांग', dasha: 'विंशोत्तरी दशा', maha: 'महादशा', antar: 'अभी चल रही अंतर्दशा', till: 'तक',
    score: 'गुण', outOf: '36 में से', points: 'प्राप्त', max: 'पूर्ण', nadiDosha: 'नाड़ी दोष है।', bhakootDosha: 'भकूट दोष है।', needPlace: 'सूची से जन्म स्थान चुनें।', paksha: 'पक्ष', shukla: 'शुक्ल', krishna: 'कृष्ण', karana: 'करण',
    ascendant: 'लग्न', meaning: 'जन्म के समय चंद्र', share: 'साझा करें', appH: 'ऐप में खोलें', appP: 'अनंत पंचांग ऐप में कुंडली सहेजें, PDF रिपोर्ट डाउनलोड करें और कोई भी दो कुंडलियाँ मिलाएँ।',
  },
  mr: {
    muhurat: 'मुहूर्त शोधक', muhuratH1: 'शुभ तारखा शोधा', muhuratSub: 'विवाह, गृहप्रवेश, वाहन, नामकरण आणि व्यवसायाचे मुहूर्त तुमच्या शहरासाठी, अनंत पंचांग ॲपच्याच पंचांग इंजिनने.',
    event: 'कार्य', from: 'पासून', to: 'पर्यंत', flexible: 'या कालावधीच्या 7 दिवस आधी-नंतरच्या तारखाही दाखवा', find: 'मुहूर्त शोधा', maxRange: 'जास्तीत जास्त 90 दिवस निवडा.',
    none: 'या कालावधीत मुहूर्त नाही. कालावधी वाढवा किंवा "कालावधीबाहेरच्या तारखा" निवडा.', outside: 'कालावधीबाहेर', place: 'ठिकाण', searching: 'शोधत आहे…',
    window: 'मुहूर्त', tithi: 'तिथी', nakshatra: 'नक्षत्र', yoga: 'योग', weekday: 'वार', quality: 'श्रेणी', howCalc: 'गणना कशी होते',
    results: 'मुहूर्त –', found: 'तारखा सापडल्या', kundli: 'कुंडली', kundliH1: 'जन्मकुंडली आणि कुंडली मिलन', kundliSub: 'जन्म चार्ट, ग्रह, नवमांश, विंशोत्तरी दशा आणि 36 गुण अष्टकूट मिलन, तुमच्या ब्राउझरमध्येच गणना. काहीही पाठवले किंवा जतन केले जात नाही.',
    tabChart: 'जन्मकुंडली', tabMatch: 'कुंडली मिलन', name: 'नाव', dob: 'जन्मतारीख', tob: 'जन्मवेळ', birthplace: 'जन्मस्थान', pickPlace: 'शहर शोधा', generate: 'कुंडली पहा', matchBtn: 'कुंडली जुळवा',
    groom: 'वर', bride: 'वधू', lagna: 'लग्न', moonSign: 'चंद्र रास', sunSign: 'सूर्य रास', pada: 'चरण', planet: 'ग्रह', sign: 'रास', degree: 'अंश', house: 'भाव', retro: 'व',
    chartLagna: 'लग्न कुंडली', chartNavamsa: 'नवमांश कुंडली', birthPanchang: 'जन्माच्या वेळचे पंचांग', dasha: 'विंशोत्तरी दशा', maha: 'महादशा', antar: 'सध्या चालू असलेली अंतर्दशा', till: 'पर्यंत',
    score: 'गुण', outOf: '36 पैकी', points: 'मिळालेले', max: 'पूर्ण', nadiDosha: 'नाडी दोष आहे.', bhakootDosha: 'भकूट दोष आहे.', needPlace: 'यादीतून जन्मस्थान निवडा.', paksha: 'पक्ष', shukla: 'शुक्ल', krishna: 'कृष्ण', karana: 'करण',
    ascendant: 'लग्न', meaning: 'जन्माच्या वेळी चंद्र', share: 'शेअर करा', appH: 'ॲपमध्ये उघडा', appP: 'अनंत पंचांग ॲपमध्ये कुंडली जतन करा, PDF अहवाल डाउनलोड करा आणि कोणत्याही दोन कुंडल्या जुळवा.',
  },
  gu: {
    muhurat: 'મુહૂર્ત શોધક', muhuratH1: 'શુભ તારીખો શોધો', muhuratSub: 'લગ્ન, ગૃહપ્રવેશ, વાહન, નામકરણ અને વ્યવસાયના મુહૂર્ત તમારા શહેર માટે, અનંત પંચાંગ એપના જ પંચાંગ એન્જિનથી.',
    event: 'કાર્ય', from: 'થી', to: 'સુધી', flexible: 'આ સમયગાળાની 7 દિવસ આગળ-પાછળની તારીખો પણ બતાવો', find: 'મુહૂર્ત શોધો', maxRange: 'વધુમાં વધુ 90 દિવસ પસંદ કરો.',
    none: 'આ સમયગાળામાં મુહૂર્ત નથી. સમયગાળો વધારો અથવા "સમયગાળા બહારની તારીખો" પસંદ કરો.', outside: 'સમયગાળા બહાર', place: 'સ્થળ', searching: 'શોધી રહ્યા છીએ…',
    window: 'મુહૂર્ત', tithi: 'તિથિ', nakshatra: 'નક્ષત્ર', yoga: 'યોગ', weekday: 'વાર', quality: 'શ્રેણી', howCalc: 'ગણતરી કેવી રીતે થાય છે',
    results: 'મુહૂર્ત –', found: 'તારીખો મળી', kundli: 'કુંડળી', kundliH1: 'જન્મકુંડળી અને કુંડળી મેળાપ', kundliSub: 'જન્મ ચાર્ટ, ગ્રહો, નવમાંશ, વિંશોત્તરી દશા અને 36 ગુણ અષ્ટકૂટ મેળાપ, તમારા બ્રાઉઝરમાં જ ગણતરી. કંઈ મોકલાતું કે સાચવાતું નથી.',
    tabChart: 'જન્મકુંડળી', tabMatch: 'કુંડળી મેળાપ', name: 'નામ', dob: 'જન્મ તારીખ', tob: 'જન્મ સમય', birthplace: 'જન્મ સ્થળ', pickPlace: 'શહેર શોધો', generate: 'કુંડળી જુઓ', matchBtn: 'કુંડળી મેળવો',
    groom: 'વર', bride: 'કન્યા', lagna: 'લગ્ન', moonSign: 'ચંદ્ર રાશિ', sunSign: 'સૂર્ય રાશિ', pada: 'ચરણ', planet: 'ગ્રહ', sign: 'રાશિ', degree: 'અંશ', house: 'ભાવ', retro: 'વ',
    chartLagna: 'લગ્ન કુંડળી', chartNavamsa: 'નવમાંશ કુંડળી', birthPanchang: 'જન્મ સમયનું પંચાંગ', dasha: 'વિંશોત્તરી દશા', maha: 'મહાદશા', antar: 'હાલ ચાલતી અંતર્દશા', till: 'સુધી',
    score: 'ગુણ', outOf: '36 માંથી', points: 'મળેલ', max: 'પૂર્ણ', nadiDosha: 'નાડી દોષ છે.', bhakootDosha: 'ભકૂટ દોષ છે.', needPlace: 'યાદીમાંથી જન્મ સ્થળ પસંદ કરો.', paksha: 'પક્ષ', shukla: 'શુક્લ', krishna: 'કૃષ્ણ', karana: 'કરણ',
    ascendant: 'લગ્ન', meaning: 'જન્મ સમયે ચંદ્ર', share: 'શેર કરો', appH: 'એપમાં ખોલો', appP: 'અનંત પંચાંગ એપમાં કુંડળી સાચવો, PDF રિપોર્ટ ડાઉનલોડ કરો અને કોઈપણ બે કુંડળી મેળવો.',
  },
} as const;

const lists: Record<Lang, Pick<ToolWords, 'events' | 'rashi' | 'planets' | 'planetShort' | 'kootas' | 'quality' | 'verdict'>> = {
  en: { events: ['Marriage', 'Griha Pravesh', 'Vehicle', 'Naming ceremony', 'Business'],
    rashi: ['Mesha', 'Vrishabha', 'Mithuna', 'Karka', 'Simha', 'Kanya', 'Tula', 'Vrishchika', 'Dhanu', 'Makara', 'Kumbha', 'Meena'],
    planets: ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'], planetShort: ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa', 'Ra', 'Ke'],
    kootas: ['Varna', 'Vashya', 'Tara', 'Yoni', 'Graha Maitri', 'Gana', 'Bhakoot', 'Nadi'], quality: { uttam: 'Uttam', madhyam: 'Madhyam' },
    verdict: { excellent: 'Excellent match', good: 'Good match', acceptable: 'Acceptable match', not_recommended: 'Not recommended' } },
  hi: { events: ['विवाह', 'गृह प्रवेश', 'वाहन', 'नामकरण', 'व्यापार'],
    rashi: ['मेष', 'वृषभ', 'मिथुन', 'कर्क', 'सिंह', 'कन्या', 'तुला', 'वृश्चिक', 'धनु', 'मकर', 'कुंभ', 'मीन'],
    planets: ['सूर्य', 'चंद्र', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि', 'राहु', 'केतु'], planetShort: ['सू', 'चं', 'मं', 'बु', 'गु', 'शु', 'श', 'रा', 'के'],
    kootas: ['वर्ण', 'वश्य', 'तारा', 'योनि', 'ग्रह मैत्री', 'गण', 'भकूट', 'नाड़ी'], quality: { uttam: 'उत्तम', madhyam: 'मध्यम' },
    verdict: { excellent: 'अति उत्तम मिलान', good: 'उत्तम मिलान', acceptable: 'मध्यम मिलान', not_recommended: 'अनुशंसित नहीं' } },
  mr: { events: ['विवाह', 'गृहप्रवेश', 'वाहन', 'नामकरण', 'व्यवसाय'],
    rashi: ['मेष', 'वृषभ', 'मिथुन', 'कर्क', 'सिंह', 'कन्या', 'तूळ', 'वृश्चिक', 'धनु', 'मकर', 'कुंभ', 'मीन'],
    planets: ['सूर्य', 'चंद्र', 'मंगळ', 'बुध', 'गुरु', 'शुक्र', 'शनि', 'राहू', 'केतू'], planetShort: ['सू', 'चं', 'मं', 'बु', 'गु', 'शु', 'श', 'रा', 'के'],
    kootas: ['वर्ण', 'वश्य', 'तारा', 'योनी', 'ग्रहमैत्री', 'गण', 'भकूट', 'नाडी'], quality: { uttam: 'उत्तम', madhyam: 'मध्यम' },
    verdict: { excellent: 'अतिउत्तम मिलन', good: 'उत्तम मिलन', acceptable: 'मध्यम मिलन', not_recommended: 'शिफारस नाही' } },
  gu: { events: ['લગ્ન', 'ગૃહપ્રવેશ', 'વાહન', 'નામકરણ', 'વ્યવસાય'],
    rashi: ['મેષ', 'વૃષભ', 'મિથુન', 'કર્ક', 'સિંહ', 'કન્યા', 'તુલા', 'વૃશ્ચિક', 'ધન', 'મકર', 'કુંભ', 'મીન'],
    planets: ['સૂર્ય', 'ચંદ્ર', 'મંગળ', 'બુધ', 'ગુરુ', 'શુક્ર', 'શનિ', 'રાહુ', 'કેતુ'], planetShort: ['સૂ', 'ચં', 'મં', 'બુ', 'ગુ', 'શુ', 'શ', 'રા', 'કે'],
    kootas: ['વર્ણ', 'વશ્ય', 'તારા', 'યોનિ', 'ગ્રહમૈત્રી', 'ગણ', 'ભકૂટ', 'નાડી'], quality: { uttam: 'ઉત્તમ', madhyam: 'મધ્યમ' },
    verdict: { excellent: 'અતિ ઉત્તમ મેળાપ', good: 'ઉત્તમ મેળાપ', acceptable: 'મધ્યમ મેળાપ', not_recommended: 'ભલામણ નથી' } },
};
export const tools = (lang: Lang) => ({ ...common[lang], ...lists[lang] }) as unknown as Record<string, string> & ToolWords;
export const EVENT_ICONS = ['muhurat-vivah', 'muhurat-griha', 'muhurat-vehicle', 'muhurat-namkaran', 'muhurat-business'];

/** Headings of the Janma Patrika sections that follow the charts (the app's Kundli PDF). */
export const EXTRA_HEADS: Record<Lang, { birth: string; calendar: string; sun: string; ends: string; attrs: string; balance: string; rowDay: string; print: string; printTitle: string }> = {
  en: { birth: 'Birth details', calendar: 'Calendar at birth', sun: 'The Sun at birth', ends: 'Panchang ends after birth', attrs: 'Nakshatra attributes', balance: 'Dasha balance at birth', rowDay: 'Day', print: 'Save as PDF / Print', printTitle: 'Janma Patrika' },
  hi: { birth: 'जन्म विवरण', calendar: 'जन्म के समय का पंचांग', sun: 'जन्म के समय सूर्य', ends: 'जन्म के बाद समाप्ति', attrs: 'नक्षत्र के गुण', balance: 'जन्म के समय दशा शेष', rowDay: 'दिन', print: 'PDF सहेजें / प्रिंट करें', printTitle: 'जन्म पत्रिका' },
  mr: { birth: 'जन्म तपशील', calendar: 'जन्माच्या वेळचे पंचांग', sun: 'जन्माच्या वेळी सूर्य', ends: 'जन्मानंतरचे समाप्ती वेळ', attrs: 'नक्षत्राचे गुण', balance: 'जन्मवेळी दशा शिल्लक', rowDay: 'दिवस', print: 'PDF जतन करा / प्रिंट करा', printTitle: 'जन्म पत्रिका' },
  gu: { birth: 'જન્મ વિગતો', calendar: 'જન્મ સમયનું પંચાંગ', sun: 'જન્મ સમયે સૂર્ય', ends: 'જન્મ પછી સમાપ્તિ', attrs: 'નક્ષત્રના ગુણ', balance: 'જન્મ સમયે દશા શેષ', rowDay: 'દિવસ', print: 'PDF સાચવો / પ્રિન્ટ કરો', printTitle: 'જન્મ પત્રિકા' },
};
