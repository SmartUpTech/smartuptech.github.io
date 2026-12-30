#!/usr/bin/env python3
"""Converts the Android app's vector drawables to SVG so the web uses the very same icons.
    python3 scripts/export_icons.py <hinducalendar repo>
Colour: strokes/fills that are not "none" become currentColor so CSS can theme them."""
import os, re, sys, shutil
import xml.etree.ElementTree as ET
app = sys.argv[1]
res = os.path.join(app, 'app/src/main/res/drawable')
out = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'public/icons')
os.makedirs(out, exist_ok=True)
A = '{http://schemas.android.com/apk/res/android}'
vectors = ['ic_sunrise', 'ic_sunset', 'ic_vaar_sun', 'ic_choghadiya', 'ic_period_rahu', 'swastik', 'ic_my_location',
           'ic_chevron_right', 'ic_chevron_left', 'ic_chevron_down', 'ic_conch', 'ic_fest_festival', 'ic_fest_ekadashi',
           'ic_fest_pradosh', 'ic_fest_purnima', 'ic_fest_chaturthi', 'ic_fest_vrat', 'ic_calendar_full', 'ic_calendar_condensed',
           'share', 'moon', 'newmoon', 'fullmoon', 'ic_muhurat_vivah', 'ic_muhurat_griha', 'ic_muhurat_namkaran',
           'ic_muhurat_vehicle', 'ic_muhurat_business', 'ic_kundli_chart', 'ic_maas_calendar', 'ic_sun_moon', 'ic_yog',
           'ic_info_outline', 'ic_home_outline', 'ic_bell_outline', 'ic_ghati_day', 'ic_ghati_night', 'ic_sankashti',
           'ic_vinayak', 'ic_shraddha', 'ic_arrow_right', 'ic_tithi_change', 'ekadashi']
def color(v):
    if v is None or v.startswith('@'): return None
    return 'none' if v.lower() in ('#00000000', '@android:color/transparent') else 'currentColor'
done = []
for name in vectors:
    p = os.path.join(res, name + '.xml')
    if not os.path.exists(p): continue
    root = ET.parse(p).getroot()
    if root.tag != 'vector': continue
    w, h = root.get(A + 'viewportWidth'), root.get(A + 'viewportHeight')
    paths = []
    for el in root.iter('path'):
        d = el.get(A + 'pathData'); 
        if not d or d.startswith('@'): continue
        attrs = ['d="%s"' % d]
        fill, stroke = color(el.get(A + 'fillColor')), color(el.get(A + 'strokeColor'))
        attrs.append('fill="%s"' % (fill or 'none'))
        if stroke and stroke != 'none':
            attrs.append('stroke="currentColor"')
            attrs.append('stroke-width="%s"' % (el.get(A + 'strokeWidth') or '1'))
            if el.get(A + 'strokeLineCap'): attrs.append('stroke-linecap="%s"' % el.get(A + 'strokeLineCap'))
            if el.get(A + 'strokeLineJoin'): attrs.append('stroke-linejoin="%s"' % el.get(A + 'strokeLineJoin'))
        if el.get(A + 'fillType') == 'evenOdd': attrs.append('fill-rule="evenodd"')
        if el.get(A + 'fillAlpha'): attrs.append('fill-opacity="%s"' % el.get(A + 'fillAlpha'))
        paths.append('<path %s/>' % ' '.join(attrs))
    open(os.path.join(out, name.replace('ic_', '').replace('_', '-') + '.svg'), 'w').write(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 %s %s">%s</svg>\n' % (w, h, ''.join(paths)))
    done.append(name)
for name in ['tithi', 'nakshatra', 'yog', 'karana', 'moonrise', 'moonset']:
    src = os.path.join(res, name + '.webp')
    if os.path.exists(src): shutil.copy(src, os.path.join(out, name + '.webp')); done.append(name + '.webp')
print(len(done), done)
