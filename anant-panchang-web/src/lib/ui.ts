import type { Lang } from './langs.ts';

/** Words the web adds on top of the app's own strings (src/data/i18n/app.<lang>.json). */
export interface UI {
  brand: string; tagline: string;
  navPanchang: string; navCalendar: string; navFestivals: string; navMuhurat: string; navKundli: string; navLearn: string;
  search: string; searchHint: string; noResults: string; changeCity: string; useMyLocation: string;
  today: string; yesterday: string; tomorrow: string; pickDate: string; share: string; shared: string;
  todaysTithi: string; limbsEyebrow: string; limbsHeading: string; until: string; then: string; from: string;
  tithi: string; nakshatra: string; yoga: string; karana: string; vara: string; paksha: string; masa: string; samvat: string; adhik: string;
  sunMoon: string; sunHasSet: string; sunNotRisen: string; dayDuration: string;
  now: string; nextUp: string; minLeft: string; inMin: string;
  shubhSamay: string; ashubhSamay: string; dayChoghadiya: string; nightChoghadiya: string; good: string; neutral: string; avoid: string;
  hourByHour: string; hourByHourSub: string; doToday: string; avoidToday: string;
  explore: string; exploreMuhurat: string; exploreMuhuratSub: string; exploreKundli: string; exploreKundliSub: string;
  exploreCalendar: string; exploreCalendarSub: string; exploreFestivals: string; exploreFestivalsSub: string;
  upcoming: string; inDays: string; tomorrowWord: string; todayWord: string; allFestivals: string;
  next14: string; faq: string; faqTitle: string;
  appTitle: string; appBody: string; appCta: string; appBadge: string;
  learnMore: string; learnAbout: string; readMore: string;
  month: string; year: string; festivalsIn: string; festivalDates: string; datesTitle: string; category: string; allCategories: string;
  monthSystem: string; amanta: string; purnimanta: string; monthSystemNote: string;
  footerAbout: string; footerLinks: string; footerLang: string; privacy: string; contact: string; allRights: string;
  home: string; weekdaysShort: string[]; location: string; dateLabel: string; noFestival: string; moonPhase: string;
  waxing: string; waning: string; fullMoon: string; newMoon: string; calendarFor: string; festivalOn: string;
  placeholderLoading: string; tithiChanges: string; endsAt: string; dayStartsAt: string; sunriseNote: string;
  vrat: string; ekadashi: string; pradosh: string; purnima: string; chaturthi: string; festival: string; shraddha: string; amavasya: string;
  answerTithi: string; answerSun: string; answerRahu: string; answerAbhijit: string;
  qTithi: string; qSun: string; qRahu: string; qAbhijit: string;
}

const hi: UI = {
  brand: 'अनंत पंचांग', tagline: 'आपका भरोसेमंद दैनिक पंचांग',
  navPanchang: 'पंचांग', navCalendar: 'कैलेंडर', navFestivals: 'त्योहार', navMuhurat: 'मुहूर्त', navKundli: 'कुंडली', navLearn: 'जानें',
  search: 'खोजें', searchHint: 'शहर या त्योहार खोजें', noResults: 'कोई परिणाम नहीं मिला', changeCity: 'शहर बदलें', useMyLocation: 'मेरा स्थान उपयोग करें',
  today: 'आज', yesterday: 'कल', tomorrow: 'कल', pickDate: 'तारीख चुनें', share: 'शेयर करें', shared: 'लिंक शेयर हुआ',
  todaysTithi: 'आज की तिथि', limbsEyebrow: 'पंचांग के पाँच अंग', limbsHeading: 'आज का पंचांग एक नज़र में', until: 'तक', then: 'फिर', from: 'से',
  tithi: 'तिथि', nakshatra: 'नक्षत्र', yoga: 'योग', karana: 'करण', vara: 'वार', paksha: 'पक्ष', masa: 'मास', samvat: 'विक्रम संवत्', adhik: 'अधिक',
  sunMoon: 'सूर्य और चंद्र', sunHasSet: 'सूर्यास्त हो चुका', sunNotRisen: 'सूर्योदय से पहले', dayDuration: 'दिनमान',
  now: 'अभी', nextUp: 'आगे', minLeft: 'मि शेष', inMin: 'मि में',
  shubhSamay: 'शुभ समय', ashubhSamay: 'अशुभ समय', dayChoghadiya: 'दिन का चौघड़िया', nightChoghadiya: 'रात का चौघड़िया', good: 'शुभ', neutral: 'सामान्य', avoid: 'अशुभ',
  hourByHour: 'पूरे दिन का समय', hourByHourSub: 'चौघड़िया और विशेष काल, सूर्योदय से सूर्योदय तक', doToday: 'आज शुभ', avoidToday: 'आज टालें',
  explore: 'और जानें', exploreMuhurat: 'मुहूर्त खोजक', exploreMuhuratSub: 'विवाह, गृह प्रवेश, नामकरण और वाहन के शुभ मुहूर्त ऐप में',
  exploreKundli: 'कुंडली', exploreKundliSub: 'जन्म कुंडली और कुंडली मिलान ऐप में',
  exploreCalendar: 'मासिक कैलेंडर', exploreCalendarSub: 'हर दिन की तिथि और त्योहार', exploreFestivals: 'त्योहार', exploreFestivalsSub: 'व्रत और त्योहारों की तारीखें',
  upcoming: 'आने वाले त्योहार', inDays: 'दिन में', tomorrowWord: 'कल', todayWord: 'आज', allFestivals: 'सभी त्योहार',
  next14: 'अगले 14 दिन', faq: 'अक्सर पूछे जाने वाले प्रश्न', faqTitle: 'आज के पंचांग के प्रश्न',
  appTitle: 'हर दिन का पंचांग, आपकी जेब में', appBody: 'अनंत पंचांग ऐप में सूचनाएं, विजेट, मुहूर्त खोजक और कुंडली भी हैं।', appCta: 'Google Play पर पाएं', appBadge: 'Android ऐप',
  learnMore: 'और जानें', learnAbout: 'इसके बारे में जानें', readMore: 'विस्तार से पढ़ें',
  month: 'महीना', year: 'वर्ष', festivalsIn: 'में त्योहार', festivalDates: 'त्योहार की तारीखें', datesTitle: 'तारीखें', category: 'श्रेणी', allCategories: 'सभी',
  monthSystem: 'मास पद्धति', amanta: 'अमांत', purnimanta: 'पूर्णिमांत', monthSystemNote: 'उत्तर भारत में पूर्णिमांत, दक्षिण और पश्चिम भारत में अमांत मास चलता है।',
  footerAbout: 'अनंत पंचांग: सटीक, भरोसेमंद हिन्दू पंचांग। गणना आपके शहर के सूर्योदय के अनुसार।', footerLinks: 'पन्ने', footerLang: 'भाषा', privacy: 'गोपनीयता नीति', contact: 'संपर्क', allRights: 'सर्वाधिकार सुरक्षित',
  home: 'मुख्य पृष्ठ', weekdaysShort: ['रवि', 'सोम', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि'], location: 'स्थान', dateLabel: 'तारीख', noFestival: 'इस दिन कोई त्योहार नहीं', moonPhase: 'चंद्र कला',
  waxing: 'शुक्ल पक्ष', waning: 'कृष्ण पक्ष', fullMoon: 'पूर्णिमा', newMoon: 'अमावस्या', calendarFor: 'का कैलेंडर', festivalOn: 'तारीख',
  placeholderLoading: 'लोड हो रहा है', tithiChanges: 'तिथि परिवर्तन', endsAt: 'समाप्त', dayStartsAt: 'पंचांग दिन', sunriseNote: 'पंचांग का दिन स्थानीय सूर्योदय से अगले सूर्योदय तक चलता है।',
  vrat: 'व्रत', ekadashi: 'एकादशी', pradosh: 'प्रदोष', purnima: 'पूर्णिमा', chaturthi: 'चतुर्थी', festival: 'त्योहार', shraddha: 'श्राद्ध', amavasya: 'अमावस्या',
  answerTithi: 'आज {place} में {tithi} है, जो {time} तक रहेगी।', answerSun: 'आज {place} में सूर्योदय {rise} और सूर्यास्त {set} बजे है।',
  answerRahu: 'आज {place} में राहु काल {range} है।', answerAbhijit: 'आज {place} में अभिजित मुहूर्त {range} है।',
  qTithi: 'आज की तिथि क्या है?', qSun: 'आज सूर्योदय और सूर्यास्त कब है?', qRahu: 'आज राहु काल कब है?', qAbhijit: 'आज अभिजित मुहूर्त कब है?',
};

const en: UI = {
  brand: 'Anant Panchang', tagline: 'Your trusted daily Panchang',
  navPanchang: 'Panchang', navCalendar: 'Calendar', navFestivals: 'Festivals', navMuhurat: 'Muhurat', navKundli: 'Kundli', navLearn: 'Learn',
  search: 'Search', searchHint: 'Search a city or festival', noResults: 'No results found', changeCity: 'Change city', useMyLocation: 'Use my location',
  today: 'Today', yesterday: 'Yesterday', tomorrow: 'Tomorrow', pickDate: 'Pick date', share: 'Share', shared: 'Link shared',
  todaysTithi: "Today's tithi", limbsEyebrow: 'The five limbs of the Panchang', limbsHeading: "Today's Panchang at a glance", until: 'until', then: 'then', from: 'from',
  tithi: 'Tithi', nakshatra: 'Nakshatra', yoga: 'Yoga', karana: 'Karana', vara: 'Vara', paksha: 'Paksha', masa: 'Month', samvat: 'Vikram Samvat', adhik: 'Adhik',
  sunMoon: 'Sun and moon', sunHasSet: 'Sun has set', sunNotRisen: 'Before sunrise', dayDuration: 'Day length',
  now: 'Now', nextUp: 'Next', minLeft: 'min left', inMin: 'min',
  shubhSamay: 'Shubh Samay', ashubhSamay: 'Ashubh Samay', dayChoghadiya: 'Day Choghadiya', nightChoghadiya: 'Night Choghadiya', good: 'Good', neutral: 'Neutral', avoid: 'Avoid',
  hourByHour: 'The day, hour by hour', hourByHourSub: 'Choghadiya and special periods, sunrise to sunrise', doToday: 'Auspicious today', avoidToday: 'Avoid today',
  explore: 'Explore more', exploreMuhurat: 'Muhurat Finder', exploreMuhuratSub: 'Auspicious dates for marriage, griha pravesh, naming and vehicles, in the app',
  exploreKundli: 'Kundli', exploreKundliSub: 'Birth chart and Kundli matching, in the app',
  exploreCalendar: 'Monthly calendar', exploreCalendarSub: 'Tithi and festivals for every day', exploreFestivals: 'Festivals', exploreFestivalsSub: 'Dates of vrats and festivals',
  upcoming: 'Upcoming festivals', inDays: 'days', tomorrowWord: 'Tomorrow', todayWord: 'Today', allFestivals: 'All festivals',
  next14: 'Next 14 days', faq: 'Frequently asked questions', faqTitle: "Questions about today's Panchang",
  appTitle: "Every day's Panchang, in your pocket", appBody: 'The Anant Panchang app adds notifications, widgets, Muhurat Finder and Kundli.', appCta: 'Get it on Google Play', appBadge: 'Android app',
  learnMore: 'Learn more', learnAbout: 'Learn about this', readMore: 'Read more',
  month: 'Month', year: 'Year', festivalsIn: 'festivals', festivalDates: 'Festival dates', datesTitle: 'Dates', category: 'Type', allCategories: 'All',
  monthSystem: 'Month system', amanta: 'Amanta', purnimanta: 'Purnimanta', monthSystemNote: 'North India follows the Purnimanta month, western and southern India the Amanta month.',
  footerAbout: 'Anant Panchang: an accurate, trusted Hindu Panchang, calculated for the sunrise of your city.', footerLinks: 'Pages', footerLang: 'Language', privacy: 'Privacy policy', contact: 'Contact', allRights: 'All rights reserved',
  home: 'Home', weekdaysShort: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], location: 'Location', dateLabel: 'Date', noFestival: 'No festival on this day', moonPhase: 'Moon phase',
  waxing: 'Shukla Paksha', waning: 'Krishna Paksha', fullMoon: 'Purnima', newMoon: 'Amavasya', calendarFor: 'calendar', festivalOn: 'Date',
  placeholderLoading: 'Loading', tithiChanges: 'Tithi changes', endsAt: 'ends', dayStartsAt: 'Panchang day', sunriseNote: 'The Panchang day runs from local sunrise to the next sunrise.',
  vrat: 'Vrat', ekadashi: 'Ekadashi', pradosh: 'Pradosh', purnima: 'Purnima', chaturthi: 'Chaturthi', festival: 'Festival', shraddha: 'Shraddha', amavasya: 'Amavasya',
  answerTithi: 'Today in {place} the tithi is {tithi}, until {time}.', answerSun: 'Today in {place} sunrise is at {rise} and sunset at {set}.',
  answerRahu: 'Today in {place} Rahu Kaal is {range}.', answerAbhijit: 'Today in {place} Abhijit Muhurat is {range}.',
  qTithi: "What is today's tithi?", qSun: 'When is sunrise and sunset today?', qRahu: 'When is Rahu Kaal today?', qAbhijit: 'When is Abhijit Muhurat today?',
};

const mr: UI = {
  brand: 'अनंत पंचांग', tagline: 'तुमचे विश्वासू दैनिक पंचांग',
  navPanchang: 'पंचांग', navCalendar: 'दिनदर्शिका', navFestivals: 'सण', navMuhurat: 'मुहूर्त', navKundli: 'कुंडली', navLearn: 'जाणून घ्या',
  search: 'शोधा', searchHint: 'शहर किंवा सण शोधा', noResults: 'काही सापडले नाही', changeCity: 'शहर बदला', useMyLocation: 'माझे स्थान वापरा',
  today: 'आज', yesterday: 'काल', tomorrow: 'उद्या', pickDate: 'तारीख निवडा', share: 'शेअर करा', shared: 'लिंक शेअर केली',
  todaysTithi: 'आजची तिथी', limbsEyebrow: 'पंचांगाची पाच अंगे', limbsHeading: 'आजचे पंचांग एका नजरेत', until: 'पर्यंत', then: 'नंतर', from: 'पासून',
  tithi: 'तिथी', nakshatra: 'नक्षत्र', yoga: 'योग', karana: 'करण', vara: 'वार', paksha: 'पक्ष', masa: 'मास', samvat: 'विक्रम संवत', adhik: 'अधिक',
  sunMoon: 'सूर्य आणि चंद्र', sunHasSet: 'सूर्यास्त झाला', sunNotRisen: 'सूर्योदयापूर्वी', dayDuration: 'दिनमान',
  now: 'आत्ता', nextUp: 'पुढे', minLeft: 'मि शिल्लक', inMin: 'मि मध्ये',
  shubhSamay: 'शुभ वेळ', ashubhSamay: 'अशुभ वेळ', dayChoghadiya: 'दिवसाचे चौघडिया', nightChoghadiya: 'रात्रीचे चौघडिया', good: 'शुभ', neutral: 'सामान्य', avoid: 'अशुभ',
  hourByHour: 'संपूर्ण दिवसाच्या वेळा', hourByHourSub: 'चौघडिया आणि विशेष काळ, सूर्योदय ते सूर्योदय', doToday: 'आज शुभ', avoidToday: 'आज टाळा',
  explore: 'अधिक जाणून घ्या', exploreMuhurat: 'मुहूर्त शोधक', exploreMuhuratSub: 'विवाह, गृहप्रवेश, नामकरण आणि वाहनासाठी शुभ मुहूर्त ॲपमध्ये',
  exploreKundli: 'कुंडली', exploreKundliSub: 'जन्मकुंडली आणि कुंडली मिलन ॲपमध्ये',
  exploreCalendar: 'मासिक दिनदर्शिका', exploreCalendarSub: 'प्रत्येक दिवसाची तिथी आणि सण', exploreFestivals: 'सण', exploreFestivalsSub: 'व्रते आणि सणांच्या तारखा',
  upcoming: 'येणारे सण', inDays: 'दिवसांत', tomorrowWord: 'उद्या', todayWord: 'आज', allFestivals: 'सर्व सण',
  next14: 'पुढील 14 दिवस', faq: 'नेहमी विचारले जाणारे प्रश्न', faqTitle: 'आजच्या पंचांगाबद्दल प्रश्न',
  appTitle: 'रोजचे पंचांग, तुमच्या खिशात', appBody: 'अनंत पंचांग ॲपमध्ये सूचना, विजेट, मुहूर्त शोधक आणि कुंडलीही आहे.', appCta: 'Google Play वर मिळवा', appBadge: 'Android ॲप',
  learnMore: 'अधिक जाणून घ्या', learnAbout: 'याबद्दल जाणून घ्या', readMore: 'सविस्तर वाचा',
  month: 'महिना', year: 'वर्ष', festivalsIn: 'मधील सण', festivalDates: 'सणांच्या तारखा', datesTitle: 'तारखा', category: 'प्रकार', allCategories: 'सर्व',
  monthSystem: 'मास पद्धत', amanta: 'अमांत', purnimanta: 'पौर्णिमांत', monthSystemNote: 'उत्तर भारतात पौर्णिमांत, पश्चिम आणि दक्षिण भारतात अमांत मास चालतो.',
  footerAbout: 'अनंत पंचांग: अचूक आणि विश्वासार्ह हिंदू पंचांग. गणना तुमच्या शहरातील सूर्योदयानुसार.', footerLinks: 'पाने', footerLang: 'भाषा', privacy: 'गोपनीयता धोरण', contact: 'संपर्क', allRights: 'सर्व हक्क राखीव',
  home: 'मुख्यपृष्ठ', weekdaysShort: ['रवि', 'सोम', 'मंगळ', 'बुध', 'गुरु', 'शुक्र', 'शनि'], location: 'स्थान', dateLabel: 'तारीख', noFestival: 'या दिवशी कोणताही सण नाही', moonPhase: 'चंद्रकला',
  waxing: 'शुक्ल पक्ष', waning: 'कृष्ण पक्ष', fullMoon: 'पौर्णिमा', newMoon: 'अमावस्या', calendarFor: 'दिनदर्शिका', festivalOn: 'तारीख',
  placeholderLoading: 'लोड होत आहे', tithiChanges: 'तिथी बदल', endsAt: 'समाप्त', dayStartsAt: 'पंचांग दिवस', sunriseNote: 'पंचांगाचा दिवस स्थानिक सूर्योदयापासून पुढील सूर्योदयापर्यंत चालतो.',
  vrat: 'व्रत', ekadashi: 'एकादशी', pradosh: 'प्रदोष', purnima: 'पौर्णिमा', chaturthi: 'चतुर्थी', festival: 'सण', shraddha: 'श्राद्ध', amavasya: 'अमावस्या',
  answerTithi: 'आज {place} मध्ये {tithi} आहे, ती {time} पर्यंत राहील.', answerSun: 'आज {place} मध्ये सूर्योदय {rise} आणि सूर्यास्त {set} वाजता आहे.',
  answerRahu: 'आज {place} मध्ये राहू काळ {range} आहे.', answerAbhijit: 'आज {place} मध्ये अभिजित मुहूर्त {range} आहे.',
  qTithi: 'आजची तिथी कोणती?', qSun: 'आज सूर्योदय आणि सूर्यास्त कधी आहे?', qRahu: 'आज राहू काळ कधी आहे?', qAbhijit: 'आज अभिजित मुहूर्त कधी आहे?',
};

const gu: UI = {
  brand: 'અનંત પંચાંગ', tagline: 'તમારું વિશ્વસનીય દૈનિક પંચાંગ',
  navPanchang: 'પંચાંગ', navCalendar: 'કેલેન્ડર', navFestivals: 'તહેવાર', navMuhurat: 'મુહૂર્ત', navKundli: 'કુંડળી', navLearn: 'જાણો',
  search: 'શોધો', searchHint: 'શહેર અથવા તહેવાર શોધો', noResults: 'કોઈ પરિણામ મળ્યું નથી', changeCity: 'શહેર બદલો', useMyLocation: 'મારું સ્થાન વાપરો',
  today: 'આજે', yesterday: 'ગઈકાલે', tomorrow: 'આવતીકાલે', pickDate: 'તારીખ પસંદ કરો', share: 'શેર કરો', shared: 'લિંક શેર થઈ',
  todaysTithi: 'આજની તિથિ', limbsEyebrow: 'પંચાંગના પાંચ અંગ', limbsHeading: 'આજનું પંચાંગ એક નજરે', until: 'સુધી', then: 'પછી', from: 'થી',
  tithi: 'તિથિ', nakshatra: 'નક્ષત્ર', yoga: 'યોગ', karana: 'કરણ', vara: 'વાર', paksha: 'પક્ષ', masa: 'માસ', samvat: 'વિક્રમ સંવત', adhik: 'અધિક',
  sunMoon: 'સૂર્ય અને ચંદ્ર', sunHasSet: 'સૂર્યાસ્ત થઈ ગયો', sunNotRisen: 'સૂર્યોદય પહેલાં', dayDuration: 'દિનમાન',
  now: 'હમણાં', nextUp: 'હવે પછી', minLeft: 'મિ બાકી', inMin: 'મિ માં',
  shubhSamay: 'શુભ સમય', ashubhSamay: 'અશુભ સમય', dayChoghadiya: 'દિવસનું ચોઘડિયું', nightChoghadiya: 'રાતનું ચોઘડિયું', good: 'શુભ', neutral: 'સામાન્ય', avoid: 'અશુભ',
  hourByHour: 'આખા દિવસનો સમય', hourByHourSub: 'ચોઘડિયાં અને વિશેષ કાળ, સૂર્યોદયથી સૂર્યોદય સુધી', doToday: 'આજે શુભ', avoidToday: 'આજે ટાળો',
  explore: 'વધુ જાણો', exploreMuhurat: 'મુહૂર્ત શોધક', exploreMuhuratSub: 'લગ્ન, ગૃહપ્રવેશ, નામકરણ અને વાહનના શુભ મુહૂર્ત એપમાં',
  exploreKundli: 'કુંડળી', exploreKundliSub: 'જન્મકુંડળી અને કુંડળી મેળાપ એપમાં',
  exploreCalendar: 'માસિક કેલેન્ડર', exploreCalendarSub: 'દરેક દિવસની તિથિ અને તહેવાર', exploreFestivals: 'તહેવાર', exploreFestivalsSub: 'વ્રત અને તહેવારોની તારીખો',
  upcoming: 'આવનારા તહેવાર', inDays: 'દિવસમાં', tomorrowWord: 'આવતીકાલે', todayWord: 'આજે', allFestivals: 'બધા તહેવાર',
  next14: 'આગામી 14 દિવસ', faq: 'વારંવાર પૂછાતા પ્રશ્નો', faqTitle: 'આજના પંચાંગ વિશે પ્રશ્નો',
  appTitle: 'રોજનું પંચાંગ, તમારા ખિસ્સામાં', appBody: 'અનંત પંચાંગ એપમાં નોટિફિકેશન, વિજેટ, મુહૂર્ત શોધક અને કુંડળી પણ છે.', appCta: 'Google Play પર મેળવો', appBadge: 'Android એપ',
  learnMore: 'વધુ જાણો', learnAbout: 'આના વિશે જાણો', readMore: 'વિગતે વાંચો',
  month: 'મહિનો', year: 'વર્ષ', festivalsIn: 'માં તહેવાર', festivalDates: 'તહેવારની તારીખો', datesTitle: 'તારીખો', category: 'પ્રકાર', allCategories: 'બધા',
  monthSystem: 'માસ પદ્ધતિ', amanta: 'અમાંત', purnimanta: 'પૂર્ણિમાંત', monthSystemNote: 'ઉત્તર ભારતમાં પૂર્ણિમાંત, પશ્ચિમ અને દક્ષિણ ભારતમાં અમાંત માસ ચાલે છે.',
  footerAbout: 'અનંત પંચાંગ: ચોક્કસ અને વિશ્વસનીય હિન્દુ પંચાંગ. ગણતરી તમારા શહેરના સૂર્યોદય મુજબ.', footerLinks: 'પાનાં', footerLang: 'ભાષા', privacy: 'ગોપનીયતા નીતિ', contact: 'સંપર્ક', allRights: 'સર્વ હક્ક સુરક્ષિત',
  home: 'મુખ્ય પૃષ્ઠ', weekdaysShort: ['રવિ', 'સોમ', 'મંગળ', 'બુધ', 'ગુરુ', 'શુક્ર', 'શનિ'], location: 'સ્થાન', dateLabel: 'તારીખ', noFestival: 'આ દિવસે કોઈ તહેવાર નથી', moonPhase: 'ચંદ્રકળા',
  waxing: 'શુક્લ પક્ષ', waning: 'કૃષ્ણ પક્ષ', fullMoon: 'પૂર્ણિમા', newMoon: 'અમાસ', calendarFor: 'કેલેન્ડર', festivalOn: 'તારીખ',
  placeholderLoading: 'લોડ થઈ રહ્યું છે', tithiChanges: 'તિથિ ફેરફાર', endsAt: 'સમાપ્ત', dayStartsAt: 'પંચાંગ દિવસ', sunriseNote: 'પંચાંગનો દિવસ સ્થાનિક સૂર્યોદયથી આગામી સૂર્યોદય સુધી ચાલે છે.',
  vrat: 'વ્રત', ekadashi: 'એકાદશી', pradosh: 'પ્રદોષ', purnima: 'પૂર્ણિમા', chaturthi: 'ચતુર્થી', festival: 'તહેવાર', shraddha: 'શ્રાદ્ધ', amavasya: 'અમાસ',
  answerTithi: 'આજે {place} માં {tithi} છે, જે {time} સુધી રહેશે.', answerSun: 'આજે {place} માં સૂર્યોદય {rise} અને સૂર્યાસ્ત {set} વાગ્યે છે.',
  answerRahu: 'આજે {place} માં રાહુ કાળ {range} છે.', answerAbhijit: 'આજે {place} માં અભિજિત મુહૂર્ત {range} છે.',
  qTithi: 'આજની તિથિ કઈ છે?', qSun: 'આજે સૂર્યોદય અને સૂર્યાસ્ત ક્યારે છે?', qRahu: 'આજે રાહુ કાળ ક્યારે છે?', qAbhijit: 'આજે અભિજિત મુહૂર્ત ક્યારે છે?',
};

export const UI_STRINGS: Record<Lang, UI> = { hi, en, mr, gu };
