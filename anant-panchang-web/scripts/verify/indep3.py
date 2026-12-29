from indep import *
import datetime as dt, json
def T(jd): return fmt(jd,True)
def tithi_span_containing(idx, jd):
    s,e = span_of(elong, 12, idx, jd, 12.19); return s,e
def tithi_at(jd): return int(elong(jd)//12)
out={}
# --- Saphala Ekadashi: Krishna Ekadashi = index 25 ; Dwadashi = 26
for dd in (2,3,4,5,6):
    sr,ss,sr2,_=day_events(2027,1,dd)
    out[f"sunrise_{dd}"]=T(sr); out[f"tithi_at_sunrise_{dd}"]=tithi_name(tithi_at(sr))
s11,e11=tithi_span_containing(25, jd_from_local(2027,1,3,12))
s12,e12=tithi_span_containing(26, e11+0.1)
out["ekadashi"]=(T(s11),T(e11)); out["dwadashi"]=(T(s12),T(e12))
out["hari_vasara_ends"]=T(s12+(e12-s12)/4)
sr4,ss4,_,_=day_events(2027,1,4)
out["prat_4jan"]=(T(sr4), T(sr4+(ss4-sr4)/5))
# --- Pradosh 5 Jan: Krishna Trayodashi idx 27
sr5,ss5,sr6,_=day_events(2027,1,5)
s13,e13=tithi_span_containing(27, ss5)
out["trayodashi"]=(T(s13),T(e13)); out["sunset_5"]=T(ss5); out["pradosh_5"]=(T(ss5),T(ss5+(sr6-ss5)/5))
s14,e14=tithi_span_containing(28, ss5+0.5)
out["chaturdashi"]=(T(s14),T(e14)); out["nishita_5"]=(T(ss5+(sr6-ss5)*7/15),T(ss5+(sr6-ss5)*8/15))
# --- Sankashti 26 Dec 2026: Krishna Chaturthi idx 18 at moonrise
j0=jd_from_local(2026,12,26,0)
mr=swe.rise_trans(j0, swe.MOON, swe.CALC_RISE|swe.BIT_DISC_CENTER|swe.BIT_NO_REFRACTION,(LON,LAT,0),0,0,FL)[1][0]
out["moonrise_26dec_centre"]=T(mr); out["tithi_at_moonrise_26dec"]=tithi_name(tithi_at(mr))
s4,e4=tithi_span_containing(18, mr); out["chaturthi_26dec"]=(T(s4),T(e4))
# 25 Dec moonrise
mr25=swe.rise_trans(j0-1, swe.MOON, swe.CALC_RISE|swe.BIT_DISC_CENTER|swe.BIT_NO_REFRACTION,(LON,LAT,0),0,0,FL)[1][0]
out["moonrise_25dec"]=T(mr25); out["tithi_at_moonrise_25dec"]=tithi_name(tithi_at(mr25))
# --- Makar Sankranti
mk=crossing_after(lambda j: sid(swe.SUN,j),270,jd_from_local(2027,1,10),0.9856)
out["makar_sankranti"]=T(mk)
sr14,ss14,_,_=day_events(2027,1,14); sr15,ss15,_,_=day_events(2027,1,15)
out["sunset_14"]=T(ss14); out["sun_15"]=(T(sr15),T(ss15)); out["maha_punya_15"]=(T(sr15),T(sr15+(ss15-sr15)/6))
json.dump(out,open('fest.json','w'),indent=1,ensure_ascii=False); print(json.dumps(out,indent=1,ensure_ascii=False))
