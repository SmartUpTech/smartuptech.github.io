import type { Lang } from './langs.ts';

/** Titles of the "How it is calculated" reference page. The body of the page is in English. */
export const HOW: Record<Lang, { title: string; desc: string; note: string }> = {
  en: { title: 'How it is calculated', desc: 'Every rule behind Anant Panchang, with its source and a worked example for 1 January 2027: tithi, nakshatra, yoga, karana, muhurats, Rahu Kalam, Choghadiya, festivals and fasts.', note: '' },
  hi: { title: 'गणना कैसे होती है', desc: 'अनंत पंचांग के हर नियम का स्रोत और 1 जनवरी 2027 का उदाहरण: तिथि, नक्षत्र, योग, करण, मुहूर्त, राहु काल, चौघड़िया, त्योहार और व्रत।', note: 'यह संदर्भ पृष्ठ फ़िलहाल अंग्रेज़ी में है।' },
  mr: { title: 'गणना कशी केली जाते', desc: 'अनंत पंचांगच्या प्रत्येक नियमाचा स्रोत आणि 1 जानेवारी 2027 चे उदाहरण: तिथी, नक्षत्र, योग, करण, मुहूर्त, राहुकाल, चौघडिया, सण आणि व्रते.', note: 'हे संदर्भ पान सध्या इंग्रजीत आहे.' },
  gu: { title: 'ગણતરી કેવી રીતે થાય છે', desc: 'અનંત પંચાંગના દરેક નિયમનો સ્ત્રોત અને 1 જાન્યુઆરી 2027 નું ઉદાહરણ: તિથિ, નક્ષત્ર, યોગ, કરણ, મુહૂર્ત, રાહુ કાળ, ચોઘડિયું, તહેવાર અને વ્રત.', note: 'આ સંદર્ભ પાનું હાલમાં અંગ્રેજીમાં છે.' },
};
