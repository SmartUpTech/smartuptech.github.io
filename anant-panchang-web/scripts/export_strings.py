#!/usr/bin/env python3
"""Exports the app's own translated strings (names of tithis, nakshatras, months, choghadiya...) for en/hi/mr/gu.
    python3 scripts/export_strings.py <hinducalendar repo>"""
import glob, json, os, sys
import xml.etree.ElementTree as ET
app = sys.argv[1]
res = os.path.join(app, 'app/src/main/res')
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KEYS = ['app_name', 'tithi', 'nakshatra', 'karna', 'yog', 'sunrise', 'sunset', 'moonrise', 'moonset', 'shukla_paksha',
        'krishna_paksha', 'brahma_muhurta', 'abhijit_muhurat', 'rahu_kaal', 'yamagand', 'gulika_kaal', 'vijay_muhurat',
        'amrit_kaal', 'choghadiya', 'udveg', 'chal', 'labh', 'amrut', 'kaal', 'shubh', 'rog', 'Sunday', 'Monday', 'Tuesday',
        'Wednesday', 'Thursday', 'Friday', 'Saturday'] + ['hindi_month_%d' % i for i in range(1, 13)] + ['english_month_%d' % i for i in range(1, 13)]
def text(el): return ''.join(el.itertext()).strip().replace("\\'", "'").replace('\\"', '"')
for lang, folder in (('en', 'values'), ('hi', 'values-hi'), ('mr', 'values-mr'), ('gu', 'values-gu')):
    out = {}
    for f in glob.glob(os.path.join(res, folder, '*.xml')):
        try: r = ET.parse(f).getroot()
        except ET.ParseError: continue
        for el in r:
            n = el.get('name')
            if n in KEYS:
                out[n] = [text(i) for i in el.findall('item')] if el.tag == 'string-array' else text(el)
    missing = [k for k in KEYS if k not in out]
    print(lang, len(out), 'missing', missing)
    os.makedirs(os.path.join(root, 'src/data/i18n'), exist_ok=True)
    json.dump(out, open(os.path.join(root, 'src/data/i18n/app.%s.json' % lang), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
