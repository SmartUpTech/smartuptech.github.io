#!/usr/bin/env python3
"""Exports the Android app's bundled data into this project's JSON files.

    python3 scripts/export_from_app.py <path to hinducalendar repo> [<dumped strings json>]

Reads (all from the app, so web and app never disagree):
  app/src/main/assets/DB_HINDU_CALENDAR9   festival calendar 2019-2030
  app/src/main/assets/{cities,states,countries}.csv, timezones.txt
  app/src/main/java/.../hashmap/hash_en_{hi,mr,gu}.java   festival name translations
Writes:
  public/data/festivals/<year>.json, public/data/festivals/names.<lang>.json
  public/data/places/{countries,timezones}.json, src/data/places/cities/<countryId>.json (build input only)
"""
import csv, json, os, re, sqlite3, sys
from datetime import datetime
from collections import defaultdict

app = sys.argv[1]
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
assets = os.path.join(app, 'app/src/main/assets')

def dump(path, obj):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'w', encoding='utf-8') as f:
        json.dump(obj, f, ensure_ascii=False, separators=(',', ':'))
        f.write('\n')

# ---- festivals -----------------------------------------------------------------------------------------------
db = sqlite3.connect(os.path.join(assets, 'DB_HINDU_CALENDAR9'))
by_year = defaultdict(list)
for _id, d, ev, img, read, prio, msys in db.execute(
        'select ID, EVENT_DATE, EVENT, IMAGE, READ, PRIORITY, MONTH_SYSTEM from TABLE_EVENT_MASTER order by ID'):
    dt = datetime.strptime(d, '%d-%b-%Y')
    row = {'d': dt.strftime('%Y-%m-%d'), 'n': ev.strip(), 'p': int(prio)}
    if img and img != 'calendar': row['i'] = img
    if read: row['r'] = read.strip()
    if msys: row['m'] = msys  # '' = both systems; 'amanta' / 'purnimanta' = only that one
    by_year[dt.year].append(row)
for y, rows in by_year.items():
    rows.sort(key=lambda r: (r['d'], r['p']))
    dump(os.path.join(root, 'public/data/festivals/%d.json' % y), rows)
names = {r['n'] for rows in by_year.values() for r in rows}
print('festivals', sum(len(v) for v in by_year.values()), 'years', sorted(by_year), 'distinct names', len(names))

put = re.compile(r'\.put\("((?:[^"\\]|\\.)*)",\s*"((?:[^"\\]|\\.)*)"\);')
def unesc(s): return s.replace('\\"', '"').replace('\\\\', '\\').replace("\\'", "'")
hm = os.path.join(app, 'app/src/main/java/net/smartlogic/hinducalendar/hashmap')
for lang in ('hi', 'mr', 'gu'):
    tr = {unesc(a).strip(): unesc(b) for a, b in put.findall(open(os.path.join(hm, 'hash_en_%s.java' % lang), encoding='utf-8').read())}
    out = {n: tr[n] for n in sorted(names) if n in tr}
    print(lang, 'translated', len(out), 'of', len(names))
    dump(os.path.join(root, 'public/data/festivals/names.%s.json' % lang), out)

# ---- places --------------------------------------------------------------------------------------------------
places = os.path.join(root, 'public/data/places')
countries = [[int(r[0]), r[1]] for r in list(csv.reader(open(os.path.join(assets, 'countries.csv'), encoding='utf-8')))[1:]]
states = {}
for r in list(csv.reader(open(os.path.join(assets, 'states.csv'), encoding='utf-8')))[1:]:
    states[r[0]] = (int(r[1]), r[2])
zones = [l.strip() for l in open(os.path.join(assets, 'timezones.txt'), encoding='utf-8') if l.strip()]
dump(os.path.join(places, 'countries.json'), countries)
dump(os.path.join(places, 'timezones.json'), zones)
by_country = defaultdict(list)
state_rows = defaultdict(list)
for sid, (cid, name) in states.items():
    state_rows[cid].append([int(sid), name])
n = 0
for r in list(csv.reader(open(os.path.join(assets, 'cities.csv'), encoding='utf-8')))[1:]:
    if len(r) < 4 or not r[2].strip() or not r[3].strip() or r[0] not in states: continue
    tz = int(r[4]) if len(r) > 4 and r[4].strip() else 0
    by_country[states[r[0]][0]].append([r[1], round(float(r[2]) / 1e6, 4), round(float(r[3]) / 1e6, 4), tz, int(r[0])])
    n += 1
for cid, rows in by_country.items():
    rows.sort(key=lambda x: (x[4], x[0]))
    dump(os.path.join(root, 'src/data/places/cities/%d.json' % cid), {'states': sorted(state_rows[cid], key=lambda s: s[1]), 'cities': rows})
print('cities', n, 'countries with cities', len(by_country))
