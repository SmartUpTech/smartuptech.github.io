#!/usr/bin/env python3
"""Builds public/data/search/<prefix>.json: every city, grouped by the first two letters of its plain-ASCII name, so the
search box downloads only a few KB per lookup. Entry: [name, countryId, state, lat, lon, tzIndex]."""
import json, os, re, unicodedata
from collections import defaultdict
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = os.path.join(root, 'public/data/places'); C = os.path.join(root, 'src/data/places/cities')
def norm(s): return re.sub(r'[^a-z0-9]', '', unicodedata.normalize('NFKD', s).encode('ascii', 'ignore').decode().lower())
shards = defaultdict(list)
for f in os.listdir(C):
    cid = int(f[:-5]); d = json.load(open(os.path.join(C, f)))
    st = {s[0]: s[1] for s in d['states']}
    for name, lat, lon, tz, sid in d['cities']:
        k = norm(name)[:2]
        if len(k) == 2: shards[k].append([name, cid, st.get(sid, ''), lat, lon, tz])
out = os.path.join(root, 'public/data/search'); os.makedirs(out, exist_ok=True)
for k, rows in shards.items():
    rows.sort(key=lambda r: (r[0], r[1]))
    json.dump(rows, open(os.path.join(out, k + '.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
sizes = sorted(((os.path.getsize(os.path.join(out, f)), f) for f in os.listdir(out)), reverse=True)
print(len(shards), 'shards, largest', sizes[:3], 'total', sum(s for s, _ in sizes))
