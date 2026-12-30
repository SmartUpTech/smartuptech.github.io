// Words of the Shraddha Tithi Finder, in the four languages.
import type { Lang } from './langs.ts';

export interface ShraddhaWords {
  title: string; h1: string; sub: string;
  dod: string; tod: string; todHint: string; place: string; pickTithi: string; noTithi: string;
  beforeHusband: string; untimely: string; vaishnava: string; find: string; needPlace: string; needDate: string;
  deathOn: string; annual: string; mahalaya: string; none: string; upcoming: string; aparahna: string; kutapa: string; rohina: string;
  whenTithi: string; rules: Record<'aparahnaOne' | 'aparahnaMore' | 'daytimeMore', string>; sarvapitri: string; note: string; print: string; adhik: string;
  tileSub: string; dateCol: string; kindCol: string; timesCol: string; noteFirstYear: string; private: string;
}
export const SHRADDHA: Record<Lang, ShraddhaWords> = {
  en: {
    title: 'Shraddha Tithi Finder', h1: 'Find the Shraddha dates of a loved one', sub: 'Annual Shraddha and Pitru Paksha (Mahalaya) dates, with Kutapa, Rohina and Aparahna times, worked out from the date of death for any city.',
    dod: 'Date of death', tod: 'Time of death', todHint: 'Optional. Without it, choose the tithi that was running that day.', place: 'City where the rite is done', pickTithi: 'Tithi on that day', noTithi: 'I do not know the tithi',
    beforeHusband: 'A married woman who passed away before her husband', untimely: 'Untimely death (accident, violence or weapon)', vaishnava: 'Vaishnava practice (Ekadashi moves to Dwadashi)',
    find: 'Find Shraddha dates', needPlace: 'Choose a city.', needDate: 'Enter the date of death.',
    deathOn: 'Tithi at death', annual: 'Annual Shraddha', mahalaya: 'Pitru Paksha (Mahalaya) Shraddha', none: 'No Shraddha date in the next three years. Check the date and city.', upcoming: 'Next three years',
    aparahna: 'Aparahna', kutapa: 'Kutapa Muhurat', rohina: 'Rohina Muhurat', whenTithi: 'Tithi runs',
    rules: { aparahnaOne: 'The tithi covers the Aparahna of this day only.', aparahnaMore: 'The tithi covers the Aparahna of two days; this day has more of it.', daytimeMore: 'The tithi does not cover any Aparahna; this day has more of it in daylight.' },
    sarvapitri: 'Without the tithi, only Sarvapitri Amavasya applies.', note: 'The rite is done in the Aparahna (the fourth of five equal parts of the daytime), best in the Kutapa and Rohina muhurats.', print: 'Save as PDF / Print', adhik: 'Adhik',
    tileSub: 'Annual and Pitru Paksha dates',
    dateCol: 'Date', kindCol: 'Shraddha', timesCol: 'Times', noteFirstYear: 'The first annual Shraddha comes about a year after the death; Pitru Paksha Shraddha starts after it.', private: 'Everything is worked out in your browser. Nothing you enter is sent or stored.',
  },
  hi: {
    title: 'श्राद्ध तिथि खोजक', h1: 'अपने प्रियजन की श्राद्ध तिथियाँ जानें', sub: 'किसी भी शहर के लिए मृत्यु की तिथि से वार्षिक श्राद्ध और पितृ पक्ष (महालय) की तिथियाँ, कुतप, रोहिण और अपराह्न समय सहित।',
    dod: 'मृत्यु की तिथि', tod: 'मृत्यु का समय', todHint: 'वैकल्पिक। समय न हो तो उस दिन चल रही तिथि चुनें।', place: 'जहाँ श्राद्ध किया जाएगा वह शहर', pickTithi: 'उस दिन की तिथि', noTithi: 'मुझे तिथि पता नहीं',
    beforeHusband: 'पति से पहले दिवंगत हुई सुहागिन स्त्री', untimely: 'अकाल मृत्यु (दुर्घटना, हिंसा या शस्त्र से)', vaishnava: 'वैष्णव परंपरा (एकादशी का श्राद्ध द्वादशी को)',
    find: 'श्राद्ध तिथियाँ खोजें', needPlace: 'शहर चुनें।', needDate: 'मृत्यु की तिथि भरें।',
    deathOn: 'मृत्यु के समय तिथि', annual: 'वार्षिक श्राद्ध', mahalaya: 'पितृ पक्ष (महालय) श्राद्ध', none: 'अगले तीन वर्षों में कोई श्राद्ध तिथि नहीं। तिथि और शहर जाँच लें।', upcoming: 'अगले तीन वर्ष',
    aparahna: 'अपराह्न', kutapa: 'कुतप मुहूर्त', rohina: 'रोहिण मुहूर्त', whenTithi: 'तिथि रहती है',
    rules: { aparahnaOne: 'तिथि केवल इसी दिन के अपराह्न में रहती है।', aparahnaMore: 'तिथि दो दिनों के अपराह्न में रहती है; इस दिन उसका अधिक भाग है।', daytimeMore: 'तिथि किसी भी अपराह्न में नहीं रहती; इस दिन दिन में उसका अधिक भाग है।' },
    sarvapitri: 'तिथि पता न होने पर केवल सर्वपितृ अमावस्या मान्य है।', note: 'श्राद्ध अपराह्न (दिन के पाँच बराबर भागों में चौथा) में किया जाता है, कुतप और रोहिण मुहूर्त श्रेष्ठ हैं।', print: 'PDF सहेजें / प्रिंट करें', adhik: 'अधिक',
    tileSub: 'वार्षिक और पितृ पक्ष की तिथियाँ',
    dateCol: 'तिथि', kindCol: 'श्राद्ध', timesCol: 'समय', noteFirstYear: 'पहला वार्षिक श्राद्ध मृत्यु के लगभग एक वर्ष बाद आता है; पितृ पक्ष श्राद्ध उसके बाद शुरू होता है।', private: 'सारी गणना आपके ब्राउज़र में होती है। आपकी भरी जानकारी न भेजी जाती है, न सहेजी जाती है।',
  },
  mr: {
    title: 'श्राद्ध तिथी शोधक', h1: 'आपल्या प्रियजनाच्या श्राद्ध तिथी जाणून घ्या', sub: 'कोणत्याही शहरासाठी मृत्यूच्या तारखेवरून वार्षिक श्राद्ध आणि पितृ पक्ष (महालय) तिथी, कुतप, रोहिण आणि अपराण्ह वेळांसह.',
    dod: 'मृत्यूची तारीख', tod: 'मृत्यूची वेळ', todHint: 'ऐच्छिक. वेळ माहीत नसल्यास त्या दिवशी चालू असलेली तिथी निवडा.', place: 'श्राद्ध करण्याचे शहर', pickTithi: 'त्या दिवशीची तिथी', noTithi: 'मला तिथी माहीत नाही',
    beforeHusband: 'पतीच्या आधी निधन झालेली सुवासिनी', untimely: 'अकाली मृत्यू (अपघात, हिंसा किंवा शस्त्र)', vaishnava: 'वैष्णव परंपरा (एकादशीचे श्राद्ध द्वादशीला)',
    find: 'श्राद्ध तिथी शोधा', needPlace: 'शहर निवडा.', needDate: 'मृत्यूची तारीख भरा.',
    deathOn: 'मृत्यूच्या वेळची तिथी', annual: 'वार्षिक श्राद्ध', mahalaya: 'पितृ पक्ष (महालय) श्राद्ध', none: 'पुढील तीन वर्षांत श्राद्ध तिथी नाही. तारीख आणि शहर तपासा.', upcoming: 'पुढील तीन वर्षे',
    aparahna: 'अपराण्ह', kutapa: 'कुतप मुहूर्त', rohina: 'रोहिण मुहूर्त', whenTithi: 'तिथी असते',
    rules: { aparahnaOne: 'तिथी फक्त याच दिवसाच्या अपराण्हात असते.', aparahnaMore: 'तिथी दोन दिवसांच्या अपराण्हात असते; या दिवशी तिचा जास्त भाग आहे.', daytimeMore: 'तिथी कोणत्याही अपराण्हात नसते; या दिवशी दिवसा तिचा जास्त भाग आहे.' },
    sarvapitri: 'तिथी माहीत नसल्यास फक्त सर्वपित्री अमावस्या लागू होते.', note: 'श्राद्ध अपराण्हात (दिवसाच्या पाच समान भागांपैकी चौथा) केले जाते; कुतप आणि रोहिण मुहूर्त उत्तम.', print: 'PDF जतन करा / प्रिंट करा', adhik: 'अधिक',
    tileSub: 'वार्षिक आणि पितृ पक्ष तिथी',
    dateCol: 'तारीख', kindCol: 'श्राद्ध', timesCol: 'वेळा', noteFirstYear: 'पहिले वार्षिक श्राद्ध मृत्यूनंतर सुमारे एका वर्षाने येते; पितृ पक्ष श्राद्ध त्यानंतर सुरू होते.', private: 'सर्व गणना तुमच्या ब्राउझरमध्ये होते. तुम्ही भरलेली माहिती पाठवली किंवा साठवली जात नाही.',
  },
  gu: {
    title: 'શ્રાદ્ધ તિથિ શોધક', h1: 'સ્વજનની શ્રાદ્ધ તિથિઓ જાણો', sub: 'કોઈપણ શહેર માટે મૃત્યુની તારીખ પરથી વાર્ષિક શ્રાદ્ધ અને પિતૃ પક્ષ (મહાલય) તિથિઓ, કુતપ, રોહિણ અને અપરાહ્ન સમય સાથે.',
    dod: 'મૃત્યુની તારીખ', tod: 'મૃત્યુનો સમય', todHint: 'વૈકલ્પિક. સમય ન હોય તો તે દિવસે ચાલતી તિથિ પસંદ કરો.', place: 'જ્યાં શ્રાદ્ધ કરવામાં આવશે તે શહેર', pickTithi: 'તે દિવસની તિથિ', noTithi: 'મને તિથિ ખબર નથી',
    beforeHusband: 'પતિ પહેલાં અવસાન પામેલી સૌભાગ્યવતી સ્ત્રી', untimely: 'અકાળ મૃત્યુ (અકસ્માત, હિંસા કે શસ્ત્ર)', vaishnava: 'વૈષ્ણવ પરંપરા (એકાદશીનું શ્રાદ્ધ દ્વાદશીએ)',
    find: 'શ્રાદ્ધ તિથિઓ શોધો', needPlace: 'શહેર પસંદ કરો.', needDate: 'મૃત્યુની તારીખ ભરો.',
    deathOn: 'મૃત્યુ સમયે તિથિ', annual: 'વાર્ષિક શ્રાદ્ધ', mahalaya: 'પિતૃ પક્ષ (મહાલય) શ્રાદ્ધ', none: 'આગામી ત્રણ વર્ષમાં શ્રાદ્ધ તિથિ નથી. તારીખ અને શહેર તપાસો.', upcoming: 'આગામી ત્રણ વર્ષ',
    aparahna: 'અપરાહ્ન', kutapa: 'કુતપ મુહૂર્ત', rohina: 'રોહિણ મુહૂર્ત', whenTithi: 'તિથિ રહે છે',
    rules: { aparahnaOne: 'તિથિ ફક્ત આ જ દિવસના અપરાહ્નમાં રહે છે.', aparahnaMore: 'તિથિ બે દિવસના અપરાહ્નમાં રહે છે; આ દિવસે તેનો વધુ ભાગ છે.', daytimeMore: 'તિથિ કોઈ અપરાહ્નમાં રહેતી નથી; આ દિવસે દિવસ દરમિયાન તેનો વધુ ભાગ છે.' },
    sarvapitri: 'તિથિ ખબર ન હોય તો ફક્ત સર્વપિતૃ અમાસ લાગુ પડે છે.', note: 'શ્રાદ્ધ અપરાહ્નમાં (દિવસના પાંચ સમાન ભાગમાંથી ચોથો) કરવામાં આવે છે; કુતપ અને રોહિણ મુહૂર્ત શ્રેષ્ઠ.', print: 'PDF સાચવો / પ્રિન્ટ કરો', adhik: 'અધિક',
    tileSub: 'વાર્ષિક અને પિતૃ પક્ષ તિથિઓ',
    dateCol: 'તારીખ', kindCol: 'શ્રાદ્ધ', timesCol: 'સમય', noteFirstYear: 'પહેલું વાર્ષિક શ્રાદ્ધ મૃત્યુ પછી લગભગ એક વર્ષે આવે છે; પિતૃ પક્ષ શ્રાદ્ધ તે પછી શરૂ થાય છે.', private: 'બધી ગણતરી તમારા બ્રાઉઝરમાં થાય છે. તમે ભરેલી માહિતી મોકલાતી કે સંગ્રહાતી નથી.',
  },
};
