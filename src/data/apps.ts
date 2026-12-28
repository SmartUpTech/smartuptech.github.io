export interface FAQ {
  question: string;
  answer: string;
}

export interface Screenshot {
  file: string;
  title: string;
  description: string;
}

export interface App {
  id: string;
  name: string;
  topicName: string; // Generic category for articles (e.g., "Panchang", "International Days")
  tagline: string;
  shortDescription: string;
  longDescription: string;
  themeColor: string;
  category: string;
  playStoreUrl: string;
  icon: string;
  seoTitle?: string;
  seoDescription?: string;
  shareImage?: string;
  features: string[];
  featureNotes?: Record<string, string>;
  languages?: string[];
  seoKeywords: string[];
  faqs: FAQ[];
  benefits: string[];
  screenshots: Screenshot[];
}

export const apps: App[] = [
  {
    id: "panchang",
    name: "Anant Panchang: Hindu Calendar",
    topicName: "Panchang",
    tagline: "Daily Panchang, Muhurat & Festivals",
    shortDescription: "Location-based Hindu Panchang with Tithi, Nakshatra, Muhurat Finder, Kundli matching, Choghadiya, festivals, Shraddha Finder, and reminders.",
    longDescription: "Anant Panchang brings daily Panchang, the Hindu calendar, and festival planning into one clear Android app. Pick your city for location-based Tithi, Nakshatra, Yoga, Karana, Vaar, sunrise, sunset, moonrise, and moonset, then follow how each element changes on a visual Panchang timeline. Use the Muhurat Finder to look for dates for marriage, Griha Pravesh, a vehicle purchase, a naming ceremony, or a business start. Create a Kundli, match two saved Kundlis on the 36-point Ashtakoota scale, and save a PDF report. The Shraddha Finder works out annual and Mahalaya Shraddha days. Browse festivals month by month, set reminders, check day and night Choghadiya, save up to 8 places, share Panchang and Muhurat cards, and keep key details on your home screen with widgets. Available in 10 languages.",
    themeColor: "#FF9933", // Saffron
    category: "Utility & Lifestyle",
    playStoreUrl: "https://play.google.com/store/apps/details?id=net.smartlogic.hinducalendar",
    icon: "/panchang.webp",
    seoTitle: "Anant Panchang: Hindu Calendar, Tithi, Vrat & Muhurat App",
    seoDescription: "Android Panchang app with Tithi, Nakshatra, festivals, vrat reminders, Choghadiya, Rahu Kaal and Muhurat for your city, in 10 Indian languages.",
    shareImage: "/share/anant-panchang.jpg",
    features: ["Daily Panchang & Timeline", "Muhurat Finder", "Kundli & Kundli Matching", "Shraddha Finder", "Hindu Festivals & Vrat", "Choghadiya & Kaal Timings", "Saved Places", "Share Cards", "Reminders & Widgets", "10 Languages"],
    featureNotes: {
      "Daily Panchang & Timeline": "Tithi, Nakshatra, Yoga and Karana for your city, with a timeline of when each one changes.",
      "Muhurat Finder": "Find dates for marriage, Griha Pravesh, vehicle purchase, naming ceremony or business start.",
      "Kundli & Kundli Matching": "Birth chart, 36-point Ashtakoota matching and PDF report. Watching a video ad may be needed to view a Kundli.",
      "Shraddha Finder": "Annual and Mahalaya Shraddha days for this year and the next three, with reminders.",
      "Hindu Festivals & Vrat": "Festivals by month, Ekadashi, Purnima, Amavasya, Pradosh and Sankashti, with festival muhurat timings.",
      "Choghadiya & Kaal Timings": "Day and night Choghadiya, Rahu Kaal, Gulika, Yamaganda, Abhijit and Brahma Muhurat.",
      "Saved Places": "Keep up to 8 places. All times follow the one you select.",
      "Share Cards": "Share Panchang, Muhurat and Kundli images in your language.",
      "Reminders & Widgets": "Festival and vrat notifications, plus Panchang and Sun & Moon home screen widgets.",
      "10 Languages": "English, Hindi, Bengali, Gujarati, Kannada, Malayalam, Marathi, Odia, Tamil and Telugu."
    },
    languages: ["en", "hi", "bn", "gu", "kn", "ml", "mr", "or", "ta", "te"],
    seoKeywords: ["Anant Panchang", "Anant Panchang: Hindu Calendar", "Panchang App", "Hindu Calendar 2027", "Muhurat Finder", "Kundli Matching", "Marriage Muhurat", "Shraddha Finder", "Festival Calendar", "Choghadiya", "Ekadashi", "Vrat Reminder", "Panchangam", "Kundli", "Hindu Calendar"],
    benefits: [
      "See exactly when Tithi, Nakshatra, Yoga, and Karana change with a day-long Panchang timeline.",
      "Plan puja, travel, and auspicious work using Muhurat, Choghadiya, and inauspicious kaal timings for your city.",
      "Never miss Ekadashi, festivals, or vrat days with reminders tuned to the Hindu calendar.",
      "Use accurate sun and moon timings and Vikram Samvat details wherever you live—in India or abroad.",
      "Stay informed in the language you prefer with support for multiple Indian languages."
    ],
    faqs: [
      { question: "Is Anant Panchang available offline?", answer: "Yes. Core Panchang calculations, festival lists, and calendar browsing work offline once data is loaded." },
      { question: "Does it support multiple languages?", answer: "Yes. You can use Anant Panchang in several Indian languages for a more comfortable daily reference." },
      { question: "How accurate are the Muhurat and kaal timings?", answer: "Timings are computed from standard Hindu astronomical methods using your selected location, sunrise, and sunset." },
      { question: "Can I set reminders for festivals and vrat?", answer: "Yes. Smart reminders help you track festivals, Ekadashi, Purnima, Amavasya, Pradosh, and other important dates." },
      { question: "Does the app include Choghadiya and a Panchang timeline?", answer: "Yes. Day and night Choghadiya are listed with start and end times, and the timeline shows how Panchang elements shift through the day." },
      { question: "Is the app free to use?", answer: "Yes. Anant Panchang is free to download with essential Panchang, calendar, and festival features." },
      { question: "Can I find an auspicious date for a wedding or Griha Pravesh?", answer: "Yes. The Muhurat Finder searches a date range for marriage, Griha Pravesh, vehicle purchase, naming ceremony and business start." },
      { question: "Does the app make and match Kundlis?", answer: "Yes. You can create a Kundli, match two saved Kundlis on the 36-point Ashtakoota scale and save a PDF report. Results are for guidance only." },
      { question: "Are my Kundli and Shraddha details private?", answer: "Birth details, names and dates for Kundli and Shraddha are saved on your device and are not uploaded." }
    ],
    screenshots: [
      { file: "screenshot-panchang-1.webp", title: "Daily Panchang", description: "Complete Panchang at a glance—Tithi, Nakshatra, Yoga, Karana, sunrise, sunset, and festivals for your location." },
      { file: "screenshot-panchang-2.webp", title: "Modern Calendar View", description: "Modern Heritage. A beautifully clean interpretation of the traditional Hindu calendar with festivals and lunar months." },
      { file: "screenshot-panchang-5.webp", title: "Accurate Sun & Moon Timings", description: "Celestial Sync. High-precision data for localized sun and moon timings, Brahma Muhurta, and next Purnima and Amavasya." },
      { file: "screenshot-panchang-3.webp", title: "Day & Night Choghadiya", description: "Daily Flow. Master the cosmic influences of Choghadiya throughout the day and night." },
      { file: "screenshot-panchang-4.webp", title: "Live Hindu Clock (Ghadi)", description: "Live Ghadi. The heartbeat of tradition, pulsing in real-time on your device." },
      { file: "screenshot-panchang-6.webp", title: "Upcoming Festivals", description: "Festival Guide. Your essential companion for every cultural celebration, with quick reminders." },
      { file: "screenshot-panchang-7.webp", title: "Festivals by Month", description: "Browse Hindu festivals and observances month by month, with dates and reminder controls." },
      { file: "screenshot-panchang-8.webp", title: "Shubh & Ashubh Muhurat", description: "Muhurat Precision. See auspicious windows like Abhijit and Amrit Kaal alongside Rahu Kaal, Yamaganda, and Gulik Kaal." },
      { file: "screenshot-panchang-9.webp", title: "Panchang Timeline", description: "Follow the day on a visual timeline—muhurats, tithi changes, moonrise, and sunset in chronological order." },
      { file: "screenshot-panchang-10.webp", title: "Vrat Reminder", description: "Set daily and weekly fasting reminders so you never miss an observance." }
    ]
  },
  {
    id: "today",
    name: "Today",
    topicName: "Today & History",
    tagline: "Every Day Has a Story",
    shortDescription: "Discover what makes today special: stories, international and national days, on-this-day history, famous birthdays, memorials, and a daily quiz.",
    longDescription: "Today is your daily companion for curiosity and context. Open the Moment of the day and swipe through stories, see which international and national days fall on any date, and read what happened on this day in history. Explore a timeline across the centuries, a calendar, and people born or remembered on a date, then open the full story in the built-in reader. Search for people, events, and dates, take a five-question daily quiz, play daily games, and add a home screen widget. Use Today in 10 languages, with daily notifications for dates worth knowing.",
    themeColor: "#4F46E5", // Indigo
    category: "Information",
    playStoreUrl: "https://play.google.com/store/apps/details?id=net.smartlogic.three65days",
    icon: "/today.webp",
    seoTitle: "Today App | Special Days, History, Birthdays & Daily Facts | SmartUp Tech",
    features: ["Stories & Moment of the Day", "International & National Days", "History, Birthdays & Memorials", "Explore Tab", "Daily Quiz", "Universal Search", "Daily Games", "Widget & Notifications", "10 Languages"],
    featureNotes: {
      "Stories & Moment of the Day": "A quick visual look at the day's highlights, with the full story one tap away.",
      "International & National Days": "World observances and national days for any date.",
      "History, Birthdays & Memorials": "What happened on this day, and who was born or is remembered.",
      "Explore Tab": "Browse by timeline, calendar or people.",
      "Daily Quiz": "Five questions about today or yesterday, with a fact after each answer.",
      "Universal Search": "Search people, events and dates.",
      "Daily Games": "A fresh set of puzzles each day.",
      "Widget & Notifications": "A home screen summary widget and optional daily reminders.",
      "10 Languages": "English, Hindi, French, German, Italian, Dutch, Portuguese, Greek, Romanian and Spanish."
    },
    languages: ["en", "hi", "fr", "de", "it", "nl", "pt", "el", "ro", "es"],
    seoKeywords: ["International Days App", "Today Special Day", "What Happened Today in History", "Famous Birthdays Today", "Daily History Quiz", "Awareness Calendar", "National Days Calendar", "Daily History", "Important Days"],
    benefits: [
      "Answer “what’s special about today?” with observances, history, and notable lives in one place.",
      "Browse any date’s international days, milestones, birthdays, and memorials for planning or learning.",
      "Filter by region and interests so the feed matches what you care about.",
      "Get daily reminders when you want a nudge about today’s significance.",
      "Enjoy a clean, readable layout plus light puzzles when you want a quick mental break."
    ],
    faqs: [
      { question: "What can I discover in the Today app?", answer: "International and national days, historical events, famous birthdays, death anniversaries, and related facts for any date you choose." },
      { question: "Can I search or browse other dates?", answer: "Yes. Use the calendar and search tools to explore upcoming observances or past events throughout the year." },
      { question: "Are there daily notifications?", answer: "Yes. You can enable reminders to stay informed about important days and anniversaries." },
      { question: "Does Today include games?", answer: "Yes. Quick daily games and brain challenges are built in alongside the reading experience." },
      { question: "Who is Today useful for?", answer: "Students, teachers, history fans, quiz lovers, HR teams planning awareness days, and anyone curious about what makes each day unique." },
      { question: "Does it work without internet?", answer: "Cached content is available offline for many views; an internet connection helps keep listings fresh." },
      { question: "Is there a daily quiz?", answer: "Yes. A five-question quiz is available for today and yesterday, and you can share your result." },
      { question: "Which languages does Today support?", answer: "English, Hindi, French, German, Italian, Dutch, Portuguese, Greek, Romanian and Spanish." }
    ],
    screenshots: [
      { file: "screenshot-today-9.webp", title: "Global Observances", description: "World Tapestry. Stay connected with the diverse international and national events happening every day." },
      { file: "screenshot-today-10.webp", title: "Historical Milestones", description: "Echoes of Time. Journey through the past to discover the monumental events that unfolded on this very date." },
      { file: "screenshot-today-11.webp", title: "Legendary Birthdays", description: "Human Legacy. Celebrate the lives and impact of the thinkers, leaders, and icons born today." },
      { file: "screenshot-today-12.webp", title: "Solemn Tributes", description: "Lasting Impact. Honor the world's most significant memorials and share their spirit with your community." },
      { file: "screenshot-today-2.webp", title: "Daily Discoveries", description: "Fresh Perspectives. Discover a curated selection of unique observances and meaningful celebrations from across the globe." },
      { file: "screenshot-today-5.webp", title: "Enlightening Facts", description: "Infinite Wisdom. Uncover fascinating historical data and awareness facts with effortless speed and precision." },
      { file: "screenshot-today-8.webp", title: "Global Connection", description: "United Awareness. Stay in sync with official UN observances and themes that bring international communities together." }
    ]
  },
  {
    id: "graphy-calculator",
    name: "Calculator+",
    topicName: "Calculator+",
    tagline: "Calculate. Convert. Understand.",
    shortDescription: "Calculator, unit and currency converter, finance calculators, and phone measuring tools, with Graphy visual explanations.",
    longDescription: "Calculator+ puts everyday calculation, conversion, and measuring tools in one app. Use the scientific calculator, convert across 15 unit categories and world currencies, and plan money with EMI, FD, RD, and SIP calculators. Percentage, age, BMI, and fuel efficiency tools cover daily questions. The Measure section turns your phone into a bubble level, inclinometer, protractor, compass, ruler, and sound level estimator, with volume, shape, Pythagoras, and fraction helpers and saved projects you can export. Open Graphy to see how supported results were worked out, keep your favourite tools in Explore, and choose your theme and language.",
    themeColor: "#14B8A6", // Teal
    category: "Productivity",
    playStoreUrl: "https://play.google.com/store/apps/details?id=net.smartlogic.unitconverter",
    icon: "/graphy-calculator.webp",
    seoTitle: "Calculator+ App | Visual Math, Unit Conversion & Graphy | SmartUp Tech",
    features: ["Scientific Calculator", "Unit & Currency Converter", "Finance Calculators", "Everyday Tools", "Measure Tools", "Measure Projects", "Graphy Visual Explanations", "Explore & Favourites", "Themes & Languages", "Daily Games"],
    featureNotes: {
      "Scientific Calculator": "Arithmetic, parentheses, percentages, powers and roots, with history.",
      "Unit & Currency Converter": "15 unit categories and world currencies with searchable pickers.",
      "Finance Calculators": "EMI, fixed deposit, recurring deposit and SIP, with charts.",
      "Everyday Tools": "Percentage, age, BMI and fuel efficiency calculators.",
      "Measure Tools": "Bubble level, inclinometer, protractor, compass, ruler and sound meter (an estimate, not a certified meter).",
      "Measure Projects": "Save measurements with notes and export them as PDF or image.",
      "Graphy Visual Explanations": "See supported calculations as connected steps and export them as PDF or PNG.",
      "Explore & Favourites": "Pin the tools you use most and pick your start-up screen.",
      "Themes & Languages": "Appearance choices, number formats and multiple languages.",
      "Daily Games": "Puzzles for a short break (internet needed)."
    },
    languages: ["en", "de", "es", "fr", "hi", "id", "it", "nl", "pl", "pt", "ru", "tr", "vi"],
    seoKeywords: ["Calculator+", "Calculator Plus", "Unit Converter", "Currency Converter", "EMI Calculator", "SIP Calculator", "BMI Calculator", "Percentage Calculator", "Bubble Level", "Compass", "Sound Meter", "Graphy Calculator"],
    benefits: [
      "See how every answer was built with optional Graphy visual explanations.",
      "Convert across 15 unit categories and world currencies as you type.",
      "Switch between flowchart, blocks, gauge, and chart renderers for the same calculation.",
      "One shared calculation engine — Graphy never computes independently of your result.",
      "Fast calculator workflows preserved; Graphy is an optional insight panel, not a replacement."
    ],
    faqs: [
      { question: "What is Calculator+?", answer: "Calculator+ is SmartUp Tech's all-in-one calculator and unit converter with optional Graphy visual explanations for every result." },
      { question: "What is Graphy?", answer: "Graphy is the visual explanation layer inside Calculator+ that transforms your calculation result into flowcharts, blocks, gauges, or charts — showing exactly how the answer was produced." },
      { question: "Does Graphy change my calculation result?", answer: "No. Graphy and the calculator share one calculation path. Graphy visualizes the same evaluated result; it never calculates independently." },
      { question: "Which calculators support Graphy?", answer: "Graphy is rolling out across calculators including Percentage, BMI, EMI, Length Converter, and more. Flowchart is the universal fallback for every calculator." },
      { question: "Can I still use it as a regular calculator?", answer: "Yes. Your existing fast calculator and unit conversion workflows are preserved. Graphy is optional — open it when you want to understand the math." },
      { question: "Does it work offline?", answer: "Yes. Core calculations and unit conversions work offline. Currency rates update when you are online." },
      { question: "Which finance calculators are included?", answer: "EMI, fixed deposit (FD), recurring deposit (RD) and SIP calculators." },
      { question: "How accurate are the measuring tools?", answer: "They use your phone's sensors, so results depend on the device. The sound meter is an estimate and not a certified instrument. Audio is never recorded, stored or sent." }
    ],
    // Add files under public/screenshots/graphy-calculator/ before listing them here.
    screenshots: []
  },
  {
    id: "citizen-calculator",
    name: "Citizen Calculator",
    topicName: "Calculator",
    tagline: "Simplified Taxation",
    shortDescription: "GST calculator for business, with CGST and SGST split, custom tax rates, history, sharing, and unit and currency conversion.",
    longDescription: "Calculate GST quickly with a layout that feels like a desk calculator. Citizen Calculator adds or removes GST in one tap, shows the CGST and SGST split, and keeps your own tax rates on the keys. Review history, share a calculation, and convert units and currencies in the same app. Choose a colour theme and button style, and take a break with daily games. Designed for Indian shopkeepers and businesses.",
    themeColor: "#3B82F6", // Blue
    category: "Finance",
    playStoreUrl: "https://play.google.com/store/apps/details?id=net.smartlogic.citizengstcalculator",
    icon: "/citizen-calculator.webp",
    seoTitle: "Citizen Calculator | GST & Business Calculator | SmartUp Tech",
    features: ["GST Add/Remove", "Custom Tax Rates", "Business Calculations", "History & Sharing", "Unit & Currency Converter", "Themes & Button Styles", "Daily Games"],
    featureNotes: {
      "GST Add/Remove": "One-tap GST keys with the CGST and SGST split.",
      "Custom Tax Rates": "Set up to five of your own rates.",
      "Business Calculations": "Percentage, grand total and auto replay.",
      "History & Sharing": "Review past calculations and share any of them.",
      "Unit & Currency Converter": "Convert measurements and currencies without leaving the app.",
      "Themes & Button Styles": "Colour themes and five button styles. Some themes unlock with a video or Pro.",
      "Daily Games": "Puzzles for a short break (internet needed)."
    },
    languages: ["en"],
    seoKeywords: ["GST Calculator", "Citizen Calculator", "Business Calculator", "Tax Calculator"],
    benefits: [
      "Simplify your business accounting with dedicated GST buttons.",
      "Familiar layout ensures no learning curve for traditional calculator users.",
      "Accurate percentage calculations for trade and commerce.",
      "Review your calculation history to avoid errors.",
      "Fast, reliable, and optimized for low-end devices."
    ],
    faqs: [
      { question: "Can I customize the GST rates?", answer: "Yes, you can set custom tax rates to match your specific business requirements." },
      { question: "Is there a history feature?", answer: "Yes, the app maintains a history of your recent calculations for easy reference." },
      { question: "How do I add or remove GST?", answer: "Dedicated GST+ and GST- buttons allow you to calculate inclusive or exclusive amounts with one tap." },
      { question: "Is it suitable for shopkeepers?", answer: "Absolutely, it's designed specifically for daily business use and retail environments." },
      { question: "Does it support large number calculations?", answer: "Yes, the calculator is optimized for high-precision business math." },
      { question: "Can I share a calculation?", answer: "Yes. Use the share button to send a calculation to your customer or contacts." },
      { question: "Does it convert units and currencies?", answer: "Yes. The Convert tab has unit and currency converters. Currency rates need an internet connection to refresh." }
    ],
    screenshots: [
      { file: "screenshot-calculator-1.webp", title: "GST Made Simple", description: "One-Tap Tax. Dedicated GST+ and GST- buttons for lightning-fast business calculations." },
      { file: "screenshot-calculator-2.webp", title: "Business Logic", description: "Professional Grade. Accurate percentage and GST tools designed for Indian trade." },
      { file: "screenshot-calculator-3.webp", title: "Calculation History", description: "Digital Tape. Review your previous steps to ensure complete accuracy in your accounting." },
      { file: "screenshot-calculator-4.webp", title: "Custom Tax Rates", description: "Tailored to You. Set up multiple tax brackets to match your specific business needs." },
      { file: "screenshot-calculator-5.webp", title: "Classic Layout", description: "Familiar Power. The reliability of a physical calculator, enhanced with digital precision." },
      { file: "screenshot-calculator-6.webp", title: "Accurate Results", description: "High precision. Optimized for high-precision business math and financial accuracy." },
      { file: "screenshot-calculator-7.webp", title: "Fast and Reliable", description: "Smooth Performance. Optimized for all devices, ensuring a seamless experience every time." }
    ]
  },
  {
    id: "sindhi-tipno",
    name: "Sindhi Tipno",
    topicName: "Sindhi Calendar",
    tagline: "Tradition in Your Pocket",
    shortDescription: "Digital Sindhi Tipno with festivals, Tithi, Nakshatra, Muhurat, sun and moon timings, search, and reminders.",
    longDescription: "Sindhi Tipno carries the familiar paper Tipno into a modern app built for the global Sindhi community. Browse month-by-month or day-by-day views of festivals, auspicious dates, and cultural occasions; follow Tithi and Nakshatra as they change, check Muhurat when timing matters, and see sunrise, sunset, moonrise, moonset, and moon phases for your chosen location—at home or abroad. Search for a festival or date in seconds, skim upcoming events at a glance, and set reminders so Cheti Chand, Chaliho, and other community days never slip by. Traditional calendar information meets a clean interface, location-aware timings, and tools younger generations actually use.",
    themeColor: "#F59E0B", // Amber
    category: "Culture",
    playStoreUrl: "https://play.google.com/store/apps/details?id=net.smartlogic.sindhitipno",
    icon: "/sindhi-tipno.webp",
    seoTitle: "Sindhi Tipno App | Sindhi Calendar, Tithi & Festival Reminders | SmartUp Tech",
    features: ["Sindhi Festival Calendar", "Monthly & Daily Views", "Panchang Timeline", "Choghadiya & Muhurat", "Sun & Moon Timings", "Search & Upcoming Events", "Reminders & Widgets", "English & Hindi"],
    featureNotes: {
      "Sindhi Festival Calendar": "Sindhi and Hindu festivals, with a share button on each.",
      "Monthly & Daily Views": "Month view, calendar and daily Panchang.",
      "Panchang Timeline": "See how Tithi and Nakshatra change through the day.",
      "Choghadiya & Muhurat": "Day and night periods with start and end times.",
      "Sun & Moon Timings": "Sunrise, sunset, moonrise, moonset and moon phase for your city.",
      "Search & Upcoming Events": "Find a festival or date and see what is next.",
      "Reminders & Widgets": "Notifications, plus Panchang and Sun & Moon home screen widgets.",
      "English & Hindi": "Use the app in either language."
    },
    languages: ["en", "hi"],
    seoKeywords: ["Sindhi Tipno", "Sindhi Calendar", "Sindhi Festival Calendar", "Sindhi Panchang", "Cheti Chand", "Sindhi Tipno App", "Sindhi festivals"],
    benefits: [
      "Keep Sindhi festivals and auspicious days visible in a calendar made for the community.",
      "Know local sun and moon timings and lunar phases wherever you select your city.",
      "Find the right Muhurat and daily Tithi/Nakshatra details without a paper Tipno.",
      "Search any occasion quickly and preview what is coming up next.",
      "Lightweight app with reminders so important dates reach you on time."
    ],
    faqs: [
      { question: "What is a Tipno?", answer: "A Tipno is the traditional Sindhi calendar families use to track lunar dates, festivals, and auspicious days." },
      { question: "Are Sindhi festivals and cultural dates included?", answer: "Yes. Major and community occasions—including Cheti Chand and other Sindhi festivals—are listed with calendar and reminder support." },
      { question: "Can I see Tithi, Nakshatra, and Muhurat?", answer: "Yes. Daily Tithi and Nakshatra are shown with change timings, and Muhurat details are available when you need them." },
      { question: "Does Sindhi Tipno work for my location?", answer: "Sun and moon timings are based on the location you select, so they stay relevant at home or while travelling." },
      { question: "Can I search for a festival or set reminders?", answer: "Yes. Search finds festivals and dates quickly, and smart reminders notify you before events that matter to you." },
      { question: "Can I use it offline?", answer: "Core calendar and festival information is available offline after it has been loaded in the app." },
      { question: "Are there home screen widgets?", answer: "Yes. There is a Panchang widget and a Sun and Moon timings widget." }
    ],
    screenshots: [
      { file: "screenshot-tipno-1.webp", title: "Authentic Sindhi Calendar", description: "Cultural Roots. The most accurate Tipno tracking lunar phases and community dates." },
      { file: "screenshot-tipno-2.webp", title: "Major Sindhi Festivals", description: "Stay Connected. Never miss Cheti Chand, Chaliho, or any other community celebration." },
      { file: "screenshot-tipno-3.webp", title: "Cultural Heritage", description: "Ancient Wisdom. Preserve traditional Sindhi knowledge for future generations." },
      { file: "screenshot-tipno-4.webp", title: "Daily Lunar Dates", description: "Traditional Flow. Accurate Chand and Tithi information at your fingertips." },
      { file: "screenshot-tipno-5.webp", title: "Community Events", description: "Local Context. Stay informed about important religious and social dates." }
    ]
  }
];
