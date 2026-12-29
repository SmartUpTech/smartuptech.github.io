import json, subprocess, re, datetime as dt, sys
from indep import *
y,m,d = 2027,1,1
sr,ss,sr2,ssp = day_events(y,m,d)
wd = dt.date(y,m,d).isoweekday()%7  # 0=Sunday
def T(jd): return fmt(jd,True)[11:]
def span(a,b): return f"{fmt(a,True)[11:]} - {fmt(b,True)[11:]}"
dayl=(ss-sr); nightl=(sr2-ss)
def part(frm, length, i, n): return (frm+length*i/n, frm+length*(i+1)/n)
RAHU=[8,2,7,5,6,4,3]; YAMA=[5,4,3,2,1,7,6]; GUL=[7,6,5,4,3,2,1]
DUR={0:[14],1:[9,12],2:[4],3:[8],4:[6,12],5:[4,9],6:[1,2]}
R={}
R["day_length_min"]=dayl*1440; R["night_length_min"]=nightl*1440
R["abhijit"]=span(*part(sr,dayl,7,15)); R["vijaya"]=span(*part(sr,dayl,10,15))
R["rahu"]=span(*part(sr,dayl,RAHU[wd]-1,8)); R["yamaganda"]=span(*part(sr,dayl,YAMA[wd]-1,8)); R["gulika"]=span(*part(sr,dayl,GUL[wd]-1,8))
R["dur"]=[span(*part(sr,dayl,k-1,15)) for k in DUR[wd]]
R["nishita"]=span(*part(ss,nightl,7,15)); R["pradosh_fifth"]=span(*part(ss,nightl,0,5))
R["brahma_proportional"]=span(*part(ssp,(sr-ssp),13,15))
R["brahma_fixed"]=span(sr-96/1440, sr-48/1440)
for n,i in [("pratahkala",0),("sangava",1),("madhyahna",2),("aparahna",3),("sayahna",4)]: R[n]=span(*part(sr,dayl,i,5))
CH=["Udveg","Chal","Labh","Amrit","Kaal","Shubh","Rog"]  # Sun, Venus, Mercury, Moon, Saturn, Jupiter, Mars
LORD0=[0,3,6,2,5,1,4]  # index in CH of weekday lord: Sun->Udveg, Mon->Amrit(3), Tue->Rog(6), Wed->Labh(2), Thu->Shubh(5), Fri->Chal(1), Sat->Kaal(4)
s=LORD0[wd]
R["choghadiya_day"]=[(CH[(s+i)%7], span(*part(sr,dayl,i,8))) for i in range(8)]
R["choghadiya_night"]=[(CH[(s+5+5*i)%7], span(*part(ss,nightl,i,8))) for i in range(8)]
# Amrit Kaal: Chitra, ghati table (Varjyam + 24)
nk_start = jd_from_local(2026,12,31,16,13,22); nk_end = jd_from_local(2027,1,1,17,29,28)
g=(nk_end-nk_start)/60
AM=[42,48,54,52,38,35,54,44,56,54,44,42,45,44,38,38,34,38,44,48,44,34,34,42,40,48,54]
R["amrit_kaal_chitra"]=span(nk_start+AM[13]*g, nk_start+(AM[13]+4)*g)
R["ghati_minutes"]=g*1440
# moonrise without refraction
def rise_norefr(body, jd0, up, center=True):
    fl = (swe.CALC_RISE if up else swe.CALC_SET)|swe.BIT_DISC_CENTER|swe.BIT_NO_REFRACTION
    return swe.rise_trans(jd0, body, fl, (LON,LAT,0), 0, 0, FL)[1][0]
j0=jd_from_local(y,m,d,0)
mr=rise_norefr(swe.MOON,j0,True); ms=rise_norefr(swe.MOON,mr,False)
R["moonrise_centre_norefr"]=T(mr); R["moonset_centre_norefr"]=T(ms)
json.dump(R, open('day.json','w'), indent=1, ensure_ascii=False)
print(json.dumps(R, indent=1, ensure_ascii=False))
