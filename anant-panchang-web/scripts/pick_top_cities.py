#!/usr/bin/env python3
"""Builds src/data/topcities.json: the cities that get their own pre-rendered pages. Coordinates come from the app's
city list (public/data/places, run export_from_app.py first), names in hi/mr/gu are written here."""
import json, os
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = os.path.join(root, 'public/data/places')
zones = json.load(open(P + '/timezones.json'))
countries = {c[0]: c[1] for c in json.load(open(P + '/countries.json'))}
# slug, English name as in cities.csv, state (or country when no state matters), hi, mr, gu
TOP = [
 ('new-delhi', 'New Delhi', 'Delhi', 'नई दिल्ली', 'नवी दिल्ली', 'નવી દિલ્હી'),
 ('mumbai', 'Mumbai', 'Maharashtra', 'मुंबई', 'मुंबई', 'મુંબઈ'),
 ('bengaluru', 'Bengaluru', 'Karnataka', 'बेंगलुरु', 'बेंगळुरू', 'બેંગલુરુ'),
 ('hyderabad', 'Hyderabad', 'Telangana', 'हैदराबाद', 'हैदराबाद', 'હૈદરાબાદ'),
 ('ahmedabad', 'Ahmedabad', 'Gujarat', 'अहमदाबाद', 'अहमदाबाद', 'અમદાવાદ'),
 ('chennai', 'Chennai', 'Tamil Nadu', 'चेन्नई', 'चेन्नई', 'ચેન્નઈ'),
 ('kolkata', 'Kolkata', 'West Bengal', 'कोलकाता', 'कोलकाता', 'કોલકાતા'),
 ('pune', 'Pune', 'Maharashtra', 'पुणे', 'पुणे', 'પુણે'),
 ('jaipur', 'Jaipur', 'Rajasthan', 'जयपुर', 'जयपूर', 'જયપુર'),
 ('lucknow', 'Lucknow', 'Uttar Pradesh', 'लखनऊ', 'लखनौ', 'લખનૌ'),
 ('surat', 'Surat', 'Gujarat', 'सूरत', 'सुरत', 'સુરત'),
 ('nagpur', 'Nagpur', 'Maharashtra', 'नागपुर', 'नागपूर', 'નાગપુર'),
 ('indore', 'Indore', 'Madhya Pradesh', 'इंदौर', 'इंदूर', 'ઇન્દોર'),
 ('bhopal', 'Bhopal', 'Madhya Pradesh', 'भोपाल', 'भोपाळ', 'ભોપાલ'),
 ('patna', 'Patna', 'Bihar', 'पटना', 'पाटणा', 'પટના'),
 ('vadodara', 'Vadodara', 'Gujarat', 'वडोदरा', 'वडोदरा', 'વડોદરા'),
 ('rajkot', 'Rajkot', 'Gujarat', 'राजकोट', 'राजकोट', 'રાજકોટ'),
 ('nashik', 'Nashik', 'Maharashtra', 'नासिक', 'नाशिक', 'નાસિક'),
 ('varanasi', 'Varanasi', 'Uttar Pradesh', 'वाराणसी', 'वाराणसी', 'વારાણસી'),
 ('agra', 'Agra', 'Uttar Pradesh', 'आगरा', 'आग्रा', 'આગ્રા'),
 ('kanpur', 'Kanpur', 'Uttar Pradesh', 'कानपुर', 'कानपूर', 'કાનપુર'),
 ('ludhiana', 'Ludhiana', 'Punjab', 'लुधियाना', 'लुधियाना', 'લુધિયાણા'),
 ('chandigarh', 'Chandigarh', 'Chandigarh', 'चंडीगढ़', 'चंदीगड', 'ચંડીગઢ'),
 ('ranchi', 'Ranchi', 'Jharkhand', 'रांची', 'रांची', 'રાંચી'),
 ('guwahati', 'Guwahati', 'Assam', 'गुवाहाटी', 'गुवाहाटी', 'ગુવાહાટી'),
 ('thiruvananthapuram', 'Thiruvananthapuram', 'Kerala', 'तिरुवनंतपुरम', 'तिरुवनंतपुरम', 'તિરુવનંતપુરમ'),
 ('kochi', 'Cochin', 'Kerala', 'कोच्चि', 'कोची', 'કોચી'),
 ('coimbatore', 'Coimbatore', 'Tamil Nadu', 'कोयंबत्तूर', 'कोइंबतूर', 'કોઇમ્બતુર'),
 ('visakhapatnam', 'Visakhapatnam', 'Andhra Pradesh', 'विशाखापत्तनम', 'विशाखापट्टणम', 'વિશાખાપટ્ટનમ'),
 ('amritsar', 'Amritsar', 'Punjab', 'अमृतसर', 'अमृतसर', 'અમૃતસર'),
 ('dehradun', 'Dehradun', 'Uttarakhand', 'देहरादून', 'डेहराडून', 'દેહરાદૂન'),
 ('raipur', 'Raipur', 'Chhattisgarh', 'रायपुर', 'रायपूर', 'રાયપુર'),
 ('bhubaneswar', 'Bhubaneswar', 'Odisha', 'भुवनेश्वर', 'भुवनेश्वर', 'ભુવનેશ્વર'),
 ('ujjain', 'Ujjain', 'Madhya Pradesh', 'उज्जैन', 'उज्जैन', 'ઉજ્જૈન'),
 ('mathura', 'Mathura', 'Uttar Pradesh', 'मथुरा', 'मथुरा', 'મથુરા'),
 ('ayodhya', 'Ayodhya', 'Uttar Pradesh', 'अयोध्या', 'अयोध्या', 'અયોધ્યા'),
 ('haridwar', 'Haridwar', 'Uttarakhand', 'हरिद्वार', 'हरिद्वार', 'હરિદ્વાર'),
 ('kolhapur', 'Kolhapur', 'Maharashtra', 'कोल्हापुर', 'कोल्हापूर', 'કોલ્હાપુર'),
 ('solapur', 'Solapur', 'Maharashtra', 'सोलापुर', 'सोलापूर', 'સોલાપુર'),
 ('jamnagar', 'Jamnagar', 'Gujarat', 'जामनगर', 'जामनगर', 'જામનગર'),
 ('bhavnagar', 'Bhavnagar', 'Gujarat', 'भावनगर', 'भावनगर', 'ભાવનગર'),
 ('new-york', 'New York City', 'United States', 'न्यूयॉर्क', 'न्यूयॉर्क', 'ન્યૂયોર્ક'),
 ('london', 'London', 'United Kingdom', 'लंदन', 'लंडन', 'લંડન'),
 ('dubai', 'Dubai', 'United Arab Emirates', 'दुबई', 'दुबई', 'દુબઈ'),
 ('singapore', 'Singapore', 'Singapore', 'सिंगापुर', 'सिंगापूर', 'સિંગાપોર'),
 ('sydney', 'Sydney', 'Australia', 'सिडनी', 'सिडनी', 'સિડની'),
 ('toronto', 'Toronto', 'Canada', 'टोरंटो', 'टोरंटो', 'ટોરોન્ટો'),
 ('los-angeles', 'Los Angeles', 'United States', 'लॉस एंजिल्स', 'लॉस एंजेलिस', 'લોસ એન્જલસ'),
 ('kathmandu', 'Kathmandu', 'Nepal', 'काठमांडू', 'काठमांडू', 'કાઠમંડૂ'),
]
cname = {v: k for k, v in countries.items()}
out, missing = [], []
index = {}
for cid in set(countries):
    f = os.path.join(root, 'src/data/places/cities/%d.json' % cid)
    if os.path.exists(f): index[cid] = json.load(open(f))
for slug, en, where, hi, mr, gu in TOP:
    hit = None
    for cid, d in index.items():
        st = {s[0]: s[1] for s in d['states']}
        for c in d['cities']:
            if c[0] == en and (st.get(c[4]) == where or countries[cid] == where):
                hit = (cid, c, st[c[4]]); break
        if hit: break
    if not hit: missing.append((slug, en, where)); continue
    cid, c, st = hit
    out.append({'slug': slug, 'name': {'en': en, 'hi': hi, 'mr': mr, 'gu': gu}, 'country': countries[cid], 'countryId': cid,
                'state': st, 'lat': c[1], 'lon': c[2], 'tz': zones[c[3]]})
print('picked', len(out), 'missing', missing)
for f in ('src/data/topcities.json', 'public/data/topcities.json'): json.dump(out, open(os.path.join(root, f), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
