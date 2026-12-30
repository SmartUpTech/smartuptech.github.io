# Independent calculation (Swiss Ephemeris, Moshier mode, Lahiri sidereal). Not derived from the app, the web app or any panchang site.
import swisseph as swe, json, math, sys, datetime as dt
FL = swe.FLG_MOSEPH | swe.FLG_SPEED
swe.set_sid_mode(swe.SIDM_LAHIRI)
LAT, LON, TZ = 28.6139, 77.2090, 5.5  # New Delhi
def jd_from_local(y,m,d,h=0,mi=0,s=0): return swe.julday(y,m,d,h+mi/60+s/3600-TZ)
def to_local(jd):
    y,m,d,h = swe.revjul(jd+TZ/24); return dt.datetime(y,m,d)+dt.timedelta(hours=h)
def fmt(jd, sec=False):
    t = to_local(jd)+dt.timedelta(seconds=0 if sec else 30)
    return t.strftime('%Y-%m-%d %H:%M:%S' if sec else '%Y-%m-%d %H:%M')
def lon(body, jd): return swe.calc_ut(jd, body, FL)[0][0]
def ayan(jd): return swe.get_ayanamsa_ut(jd)
def sid(body, jd): return (lon(body,jd)-ayan(jd))%360
def elong(jd): return (lon(swe.MOON,jd)-lon(swe.SUN,jd))%360
def solve(f, target, jd0, rate_per_day, span=3):
    # find jd near jd0 where angle f(jd) crosses target (mod 360), Newton-secant with bracketing
    jd = jd0
    for _ in range(60):
        err = ((target - f(jd) + 180) % 360) - 180
        jd += err / rate_per_day
        if abs(err) < 1e-7: break
    return jd
def crossing_after(f, target, jd0, rate):
    # first crossing of target after jd0 (angle increasing)
    d = ((target - f(jd0)) % 360)
    return solve(f, target, jd0 + d/rate, rate)
def yogaf(jd): return (sid(swe.SUN,jd)+sid(swe.MOON,jd))%360
def rise(body, jd0, rise_flag, center=False):
    fl = swe.CALC_RISE if rise_flag else swe.CALC_SET
    if center: fl |= swe.BIT_DISC_CENTER
    r = swe.rise_trans(jd0, body, fl, (LON,LAT,0), 1013.25, 15.0, FL)
    return r[1][0]
def day_events(y,m,d):
    j0 = jd_from_local(y,m,d,0)  # local midnight
    sr = rise(swe.SUN, j0, True); ss = rise(swe.SUN, j0, False)
    sr2 = rise(swe.SUN, j0+1, True); ss_prev = rise(swe.SUN, j0-1, False)
    return sr, ss, sr2, ss_prev
NAK = ["Ashwini","Bharani","Krittika","Rohini","Mrigashira","Ardra","Punarvasu","Pushya","Ashlesha","Magha","Purva Phalguni","Uttara Phalguni","Hasta","Chitra","Swati","Vishakha","Anuradha","Jyeshtha","Mula","Purva Ashadha","Uttara Ashadha","Shravana","Dhanishta","Shatabhisha","Purva Bhadrapada","Uttara Bhadrapada","Revati"]
TITH = ["Pratipada","Dwitiya","Tritiya","Chaturthi","Panchami","Shashthi","Saptami","Ashtami","Navami","Dashami","Ekadashi","Dwadashi","Trayodashi","Chaturdashi"]
YOGA = ["Vishkambha","Priti","Ayushman","Saubhagya","Shobhana","Atiganda","Sukarma","Dhriti","Shula","Ganda","Vriddhi","Dhruva","Vyaghata","Harshana","Vajra","Siddhi","Vyatipata","Variyan","Parigha","Shiva","Siddha","Sadhya","Shubha","Shukla","Brahma","Indra","Vaidhriti"]
KAR = ["Bava","Balava","Kaulava","Taitila","Gara","Vanija","Vishti"]
def tithi_name(i):
    p = "Shukla" if i<15 else "Krishna"
    n = i%15
    if n==14: return "Purnima" if i<15 else "Amavasya"
    return f"{p} {TITH[n]}"
def karana_name(k):
    if k==0: return "Kimstughna"
    if k>=57: return ["Shakuni","Chatushpada","Naga"][k-57]
    return KAR[(k-1)%7]
def span_of(f, unit, idx, around, rate, wrap=360):
    # start/end of the interval where floor(f/unit)==idx containing 'around'
    s = solve(f, (idx*unit)%360, around - (( (f(around)-idx*unit+180)%360)-180)/rate, rate)
    e = solve(f, ((idx+1)*unit)%360, s + unit/rate*0.98, rate)
    return s, e
def elements_between(jd_a, jd_b):
    out = {"tithi":[], "karana":[], "nakshatra":[], "yoga":[]}
    for name, f, unit, rate, nmax in [("tithi", elong, 12, 12.19, 30), ("karana", elong, 6, 12.19, 60),
                                       ("nakshatra", lambda j: sid(swe.MOON,j), 360/27, 13.18, 27), ("yoga", yogaf, 360/27, 14.2, 27)]:
        idx = int(f(jd_a)//unit)
        while True:
            s, e = span_of(f, unit, idx, (jd_a if idx==int(f(jd_a)//unit) else s_prev_end+0.01), rate)
            out[name].append((idx % nmax, s, e))
            s_prev_end = e
            idx += 1
            if e >= jd_b: break
    return out
if __name__=="__main__":
    y,m,d = map(int, sys.argv[1].split('-'))
    sr,ss,sr2,ssp = day_events(y,m,d)
    R = {"date":sys.argv[1], "sunrise":fmt(sr,True), "sunset":fmt(ss,True), "sunrise_next":fmt(sr2,True), "sunset_prev":fmt(ssp,True)}
    mr = rise(swe.MOON, jd_from_local(y,m,d,0), True); ms = rise(swe.MOON, mr, False)
    mrc = rise(swe.MOON, jd_from_local(y,m,d,0), True, True); msc = rise(swe.MOON, mrc, False, True)
    R.update(moonrise_limb=fmt(mr,True), moonset_limb=fmt(ms,True), moonrise_centre=fmt(mrc,True), moonset_centre=fmt(msc,True))
    R["ayanamsa_at_sunrise"]=ayan(sr)
    R["sun_trop"]=lon(swe.SUN,sr); R["moon_trop"]=lon(swe.MOON,sr)
    R["sun_sid"]=sid(swe.SUN,sr); R["moon_sid"]=sid(swe.MOON,sr)
    R["elongation"]=elong(sr)
    R["rashi_sun"]=int(R["sun_sid"]//30); R["rashi_moon"]=int(R["moon_sid"]//30)
    E = elements_between(sr, sr2)
    R["tithi"]=[(tithi_name(i),fmt(s,True),fmt(e,True)) for i,s,e in E["tithi"]]
    R["karana"]=[(karana_name(i),fmt(s,True),fmt(e,True)) for i,s,e in E["karana"]]
    R["nakshatra"]=[(NAK[i],int((sid(swe.MOON,(s+e)/2)%(360/27))/(360/27/4))+1,fmt(s,True),fmt(e,True)) for i,s,e in E["nakshatra"]]
    R["yoga"]=[(YOGA[i],fmt(s,True),fmt(e,True)) for i,s,e in E["yoga"]]
    # new moons around, for month naming
    nm_prev = solve(elong, 0, sr - elong(sr)/12.19, 12.19)
    nm_next = crossing_after(elong, 0, sr+0.5, 12.19)
    R["new_moon_prev"]=fmt(nm_prev,True); R["new_moon_next"]=fmt(nm_next,True)
    R["sun_sign_at_prev_nm"]=int(sid(swe.SUN,nm_prev)//30); R["sun_sign_at_next_nm"]=int(sid(swe.SUN,nm_next)//30)
    # sankranti of Makara after date
    mk = crossing_after(lambda j: sid(swe.SUN,j), 270, sr, 0.9856)
    R["makar_sankranti"]=fmt(mk,True)
    dk = solve(lambda j: sid(swe.SUN,j), 240, sr - ((sid(swe.SUN,sr)-240)%360)/0.9856, 0.9856)
    R["dhanu_sankranti"]=fmt(dk,True)
    print(json.dumps(R, indent=1, ensure_ascii=False))
