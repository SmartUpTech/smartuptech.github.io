// Muhurat windows of the festivals: port of muhurat/FestivalRules.kt, FestivalMuhurats.kt and Parana.kt of the app.
// Rules are compared with the reference Panchang and published sources in the app's research notes; keep both in step.
import * as S from './sky.ts';
import * as P from './dayparts.ts';
import type { TimeSpan } from './dayparts.ts';

const MINUTE = 60_000;
const GHATI = 24 * MINUTE;
const HOUR = 60 * MINUTE;

export type PartId = 'pratahkala' | 'forenoon' | 'madhyahna' | 'aparahna' | 'sayahna' | 'daytime' | 'abhijit' | 'pradosh' | 'nishita' | 'night' | 'arunodaya' | 'predawn' | 'firstThird' | 'eveningTenth';
export type Purpose = 'puja' | 'lakshmi' | 'nishitaPuja' | 'rakhi' | 'sthapana' | 'visarjan' | 'abhyang' | 'tilak' | 'kalash' | 'sandhi' | 'holika' | 'arghyaEvening' | 'arghyaMorning' | 'prahar' | 'punyaKaal' | 'mahaPunya' | 'moonrise' | 'deep' | 'vijay' | 'dwadashiEnds' | 'parana';
export interface Window extends TimeSpan { purpose: Purpose; quality: 'uttam' | 'madhyam'; index?: number }
export interface Ymd { y: number; m: number; d: number }

type Rule =
  | { k: 'part'; tithis: number[]; parts: PartId[]; purpose?: Purpose; noBhadra?: boolean; lagna?: number; nishitaToo?: boolean; wholePart?: boolean; vijayToo?: boolean; nextDayIfBhadra?: boolean; tithiAnyNight?: boolean; otherwise?: PartId; minDayShare?: number; endIfGoneByEvening?: boolean }
  | { k: 'parana'; vaishnava: boolean }
  | { k: 'shivratri'; tithis: number[] }
  | { k: 'chhath' } | { k: 'visarjan' } | { k: 'sandhi' }
  | { k: 'moonrise'; tithi: number; puja: boolean }
  | { k: 'sankranti'; sign: number; ghatis: number };

const VRISHABHA = 1;
const at = (tithis: number[], parts: PartId[], purpose?: Purpose, extra: Partial<Extract<Rule, { k: 'part' }>> = {}): Rule => ({ k: 'part', tithis, parts, purpose, ...extra });

/** Festival event names of the calendar (English) and their rule, in the order they appear on a day. */
export const FESTIVALS: { id: string; names: string[]; rule: Rule }[] = [
  { id: 'lakshmi', names: ['Lakshmi Puja', 'Diwali'], rule: at([29], ['pradosh'], 'lakshmi', { lagna: VRISHABHA, nishitaToo: true }) },
  { id: 'rakhi', names: ['Raksha Bandhan'], rule: at([14], ['aparahna', 'pradosh', 'daytime'], 'rakhi', { noBhadra: true }) },
  { id: 'ganesh', names: ['Ganesh Chaturthi'], rule: at([3], ['madhyahna'], 'sthapana') },
  { id: 'visarjan', names: ['Ganesh Visarjan', 'Anant Chaturdashi'], rule: { k: 'visarjan' } },
  { id: 'chhath', names: ['Chhath Puja'], rule: { k: 'chhath' } },
  { id: 'dhanteras', names: ['Dhanteras'], rule: at([27], ['pradosh'], undefined, { lagna: VRISHABHA }) },
  { id: 'narak', names: ['Narak Chaturdashi'], rule: at([28], ['predawn'], 'abhyang') },
  { id: 'karwa', names: ['Karwa Chauth'], rule: { k: 'moonrise', tithi: 18, puja: true } },
  { id: 'govardhan', names: ['Govardhan Puja', 'Annakut'], rule: at([0], ['pratahkala', 'sayahna'], undefined, { minDayShare: 2 / 3 }) },
  { id: 'bhaiya', names: ['Bhaiya Dooj'], rule: at([1], ['aparahna'], 'tilak') },
  { id: 'holibhai', names: ['Bhai Dooj'], rule: at([16, 1], ['aparahna', 'daytime'], 'tilak') },
  { id: 'holika', names: ['Holika Dahan'], rule: at([14], ['pradosh', 'night'], 'holika', { noBhadra: true, nextDayIfBhadra: true }) },
  { id: 'janmashtami', names: ['Krishna Janmashtami'], rule: at([22], ['nishita'], 'nishitaPuja', { wholePart: true, tithiAnyNight: true }) },
  { id: 'shivratri', names: ['Maha Shivaratri'], rule: { k: 'shivratri', tithis: [28] } },
  { id: 'ramnavami', names: ['Ram Navami'], rule: at([8], ['madhyahna'], undefined, { wholePart: true }) },
  { id: 'ghatasthapana', names: ['Ghatasthapana', 'Navratri Begins', 'Chaitra Navratri'], rule: at([0], ['firstThird', 'abhijit'], 'kalash') },
  { id: 'dussehra', names: ['Dussehra', 'Vijayadashami'], rule: at([9], ['aparahna'], undefined, { wholePart: true, vijayToo: true }) },
  { id: 'sandhi', names: ['Sandhi Puja', 'Durga Ashtami'], rule: { k: 'sandhi' } },
  { id: 'vasant', names: ['Vasant Panchami'], rule: at([4], ['forenoon']) },
  { id: 'gudi', names: ['Gudi Padwa', 'Ugadi'], rule: at([0], ['pratahkala']) },
  { id: 'akshaya', names: ['Akshaya Tritiya'], rule: at([2], ['forenoon']) },
  { id: 'hanuman', names: ['Hanuman Jayanti'], rule: at([14], ['pratahkala']) },
  { id: 'nag', names: ['Nag Panchami'], rule: at([4], ['pratahkala']) },
  { id: 'hartalika', names: ['Hartalika Teej'], rule: at([2], ['pratahkala'], undefined, { otherwise: 'pradosh' }) },
  { id: 'kali', names: ['Kali Puja'], rule: at([29], ['nishita'], 'nishitaPuja', { wholePart: true }) },
  { id: 'sharad', names: ['Sharad Purnima', 'Kojagara Puja'], rule: at([14], ['nishita'], 'nishitaPuja', { wholePart: true }) },
  { id: 'tulsi', names: ['Tulsi Vivah'], rule: at([11], ['pradosh'], undefined, { endIfGoneByEvening: true }) },
  { id: 'devdiwali', names: ['Dev Diwali'], rule: at([14], ['pradosh'], 'deep') },
  { id: 'makar', names: ['Makar Sankranti'], rule: { k: 'sankranti', sign: 9, ghatis: 40 } },
  { id: 'pradosh', names: ['Pradosh Vrat'], rule: at([12, 27], ['pradosh']) },
  { id: 'masikshivratri', names: ['Masik Shivaratri'], rule: at([28], ['nishita'], 'nishitaPuja', { wholePart: true }) },
  { id: 'sankashti', names: ['Sankashti Chaturthi'], rule: { k: 'moonrise', tithi: 18, puja: false } },
];
const BY_NAME = new Map<string, (typeof FESTIVALS)[number]>();
for (const f of FESTIVALS) for (const n of f.names) BY_NAME.set(n, f);
const EKADASHI = { id: 'ekadashi', names: [] as string[], rule: { k: 'parana', vaishnava: false } as Rule };
const VAISHNAVA = { id: 'vaishnavaEkadashi', names: [] as string[], rule: { k: 'parana', vaishnava: true } as Rule };

/** The festival with a muhurat for a calendar event name, or null. */
export function festivalOf(event: string) {
  const name = event.trim();
  const known = BY_NAME.get(name);
  if (known) return known;
  if (/^Vaishnava .+ Ekadashi$/.test(name)) return VAISHNAVA;
  if (/ Ekadashi$/.test(name)) return EKADASHI;
  return null;
}

export interface FestivalMuhurat {
  id: string;
  /** The day the muhurat falls on at this place; can differ by one from [listed]. */
  day: Ymd; listed: Ymd;
  windows: Window[];
  /** Tithi (0..29) and its span the muhurat is cut from, for the explanation line. */
  tithi?: { index: number; start: number; end: number };
  /** The day part the first window was cut from. */
  base?: TimeSpan; basePart?: PartId;
  /** Bhadra stretches around the window (Raksha Bandhan, Holika Dahan). */
  bhadra: TimeSpan[];
  /** Moon rise to set, which Ganesh Chaturthi avoids seeing the Moon. */
  avoidMoon?: TimeSpan;
  /** Parana: Hari Vasara end and Dwadashi span. */
  hariVasaraEnd?: number; dwadashi?: TimeSpan;
}

// ---- helpers --------------------------------------------------------------------------------------------------------------
const intersect = (a: TimeSpan, b: TimeSpan): TimeSpan | null => {
  const s = Math.max(a.start, b.start), e = Math.min(a.end, b.end);
  return e > s ? { start: s, end: e } : null;
};
function minus(span: TimeSpan, blocked: TimeSpan[]): TimeSpan[] {
  let free = [span];
  for (const b of blocked) {
    free = free.flatMap((s) => (intersect(s, b) === null ? [s]
      : [{ start: s.start, end: b.start }, { start: b.end, end: s.end }].filter((x) => x.end > x.start)));
  }
  return free;
}
const len = (s: TimeSpan) => s.end - s.start;
const dayAt = (d: Ymd, offset: number): Ymd => { const t = new Date(Date.UTC(d.y, d.m - 1, d.d + offset)); return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() }; };
const noonOf = (d: Ymd) => Date.UTC(d.y, d.m - 1, d.d, 12);
const cutMinute = (ms: number) => Math.floor(ms / MINUTE) * MINUTE;
const rounded = (s: TimeSpan): TimeSpan => ({ start: P.nearestMinute(s.start), end: P.nearestMinute(s.end) });

interface Sun { day: Ymd; sunrise: number; sunset: number; nextSunrise: number; moonrise: number | null; moonset: number | null; weekday: number }
class Place {
  readonly lat: number;
  readonly lon: number;
  constructor(lat: number, lon: number) { this.lat = lat; this.lon = lon; }
  sunrise(d: Ymd): number | null { return S.sunMoonOfDate(d.y, d.m - 1, d.d, this.lat, this.lon).sunrise; }
  sun(d: Ymd): Sun | null {
    const s = S.sunMoonOfDate(d.y, d.m - 1, d.d, this.lat, this.lon);
    if (s.sunrise === null || s.sunset === null || s.sunriseNext === null) return null;
    // Moonrise is the first rise of the Moon's centre after local midnight, as the reference Panchang counts it.
    const midnight = S.solarDayStart(d.y, d.m - 1, d.d, this.lon);
    const rise = S.moonHorizon(midnight, this.lat, this.lon, true);
    const moonrise = rise !== null && rise < midnight + 24 * HOUR ? rise : null;
    return {
      day: d, sunrise: s.sunrise, sunset: s.sunset, nextSunrise: s.sunriseNext, moonrise,
      moonset: moonrise !== null ? S.moonHorizon(moonrise, this.lat, this.lon, false) : null,
      weekday: new Date(Date.UTC(d.y, d.m - 1, d.d)).getUTCDay(),
    };
  }
}

function exactSpan(part: PartId, s: Sun): TimeSpan {
  switch (part) {
    case 'pratahkala': return P.pratahkala(s.sunrise, s.sunset);
    case 'forenoon': return P.forenoon(s.sunrise, s.sunset);
    case 'madhyahna': return P.madhyahna(s.sunrise, s.sunset);
    case 'aparahna': return P.aparahna(s.sunrise, s.sunset);
    case 'sayahna': return P.sayahna(s.sunrise, s.sunset);
    case 'daytime': return { start: s.sunrise, end: s.sunset };
    case 'abhijit': return P.abhijit(s.sunrise, s.sunset);
    case 'pradosh': return P.pradosh(s.sunset, s.nextSunrise);
    case 'nishita': return P.nishita(s.sunset, s.nextSunrise);
    case 'night': return { start: s.sunset, end: s.nextSunrise };
    case 'arunodaya': return P.arunodaya(s.sunrise);
    case 'predawn': return s.moonrise !== null && s.moonrise < s.sunrise ? { start: s.moonrise, end: s.sunrise } : P.arunodaya(s.sunrise);
    case 'firstThird': return P.firstThird(s.sunrise, s.sunset);
    case 'eveningTenth': return P.eveningTenth(s.sunset, s.nextSunrise);
  }
}
const partSpan = (part: PartId, s: Sun) => rounded(exactSpan(part, s));

/** The stretch of [base] in which one of [tithis] runs, with that tithi's own span. */
function tithiIn(tithis: number[], base: TimeSpan): { index: number; running: TimeSpan; overlap: TimeSpan } | null {
  for (const index of tithis) {
    const running = S.tithiSpan(index, base.start + len(base) / 2);
    const overlap = intersect(running, base);
    if (overlap && len(overlap) >= MINUTE) return { index, running, overlap };
  }
  return null;
}

const result = (id: string, day: Ymd, listed: Ymd, windows: Window[], extra: Partial<FestivalMuhurat> = {}): FestivalMuhurat =>
  ({ id, day, listed, windows, bhadra: [], ...extra });
const win = (purpose: Purpose, s: TimeSpan, quality: 'uttam' | 'madhyam' = 'uttam', index?: number): Window => ({ purpose, start: s.start, end: s.end, quality, index });

// ---- the rules --------------------------------------------------------------------------------------------------------------
function atPart(id: string, rule: Extract<Rule, { k: 'part' }>, listed: Ymd, day: Ymd, place: Place): FestivalMuhurat | null {
  const sun = place.sun(day);
  if (!sun) return null;
  for (let index = 0; index < rule.parts.length; index++) {
    const partId = rule.parts[index];
    const base = partSpan(partId, sun);
    let found = tithiIn(rule.tithis, base);
    if (!found && rule.tithiAnyNight) {
      const night = tithiIn(rule.tithis, { start: sun.sunset, end: sun.nextSunrise });
      if (night) found = { index: night.index, running: night.running, overlap: base };
    }
    if (!found) continue;
    const { index: tithi, running, overlap } = found;
    // A day on which the tithi ends before this share of the day has passed is skipped.
    if (running.end < sun.sunrise + (sun.sunset - sun.sunrise) * (rule.minDayShare ?? 0)) continue;
    const bhadra = rule.noBhadra ? S.bhadra(base) : [];
    let span: TimeSpan | null = minus(overlap, bhadra).filter((x) => len(x) >= MINUTE).sort((a, b) => len(b) - len(a))[0] ?? null;
    if (!span && rule.nextDayIfBhadra && index === 0) {
      // Bhadra covers the whole evening: the next evening, if the tithi lasts three and a half of that day's four prahars.
      const nextDay = dayAt(day, 1);
      const following = place.sun(nextDay);
      if (following && running.end >= P.eighthEdges(following.sunrise, following.sunset)[7]) {
        const later = partSpan(partId, following);
        return result(id, nextDay, listed, [win(rule.purpose ?? 'puja', later)], {
          tithi: { index: tithi, start: running.start, end: running.end }, base: later, basePart: partId,
          bhadra: S.bhadra({ start: running.start, end: later.start }),
        });
      }
      // Otherwise it stays this evening: inside Bhadra if that runs past Hindu midnight.
      const midnight = sun.sunset + (sun.nextSunrise - sun.sunset) / 2;
      if (bhadra.some((b) => b.end > midnight)) span = overlap;
    }
    if (!span) continue;
    if (rule.wholePart) span = base;
    else {
      // A tithi's own start and end are printed cut off at the minute.
      span = { start: span.start === running.start ? cutMinute(span.start) : span.start, end: span.end === running.end ? cutMinute(span.end) : span.end };
    }
    let quality: 'uttam' | 'madhyam' = 'uttam';
    if (rule.lagna !== undefined) {
      const rising = S.lagnaSpan(rule.lagna, base, place.lat, place.lon);
      const within = rising ? intersect(rising, span) : null;
      // A rising sign is printed cut off at the minute it ends.
      if (!within) quality = 'madhyam'; else span = { start: within.start, end: cutMinute(within.end) };
    }
    const windows = [win(rule.purpose ?? 'puja', span, quality)];
    if (rule.vijayToo) windows.unshift(win('vijay', rounded(P.vijay(sun.sunrise, sun.sunset))));
    if (rule.nishitaToo) {
      const n = tithiIn(rule.tithis, partSpan('nishita', sun));
      if (n) windows.push(win('nishitaPuja', n.overlap));
    }
    return result(id, sun.day, listed, windows, {
      tithi: { index: tithi, start: running.start, end: running.end }, base, basePart: partId,
      bhadra: rule.noBhadra ? S.bhadra({ start: running.start, end: Math.max(running.end, base.end) }) : [],
      avoidMoon: id === 'ganesh' && sun.moonrise !== null && sun.moonset !== null ? { start: sun.moonrise, end: sun.moonset } : undefined,
    });
  }
  return null;
}

function tithiEnd(id: string, rule: Extract<Rule, { k: 'part' }>, listed: Ymd, place: Place): FestivalMuhurat | null {
  if (!rule.endIfGoneByEvening) return null;
  const sun = place.sun(listed);
  if (!sun) return null;
  if (tithiIn(rule.tithis, partSpan(rule.parts[0], sun))) return null;
  const tithi = rule.tithis[0];
  const running = S.tithiSpan(tithi, sun.sunrise);
  if (sun.sunrise < running.start || sun.sunrise >= running.end) return null;
  const end = cutMinute(running.end);
  return result(id, listed, listed, [win('dwadashiEnds', { start: end, end })], { tithi: { index: tithi, start: running.start, end: running.end } });
}

/** No day near the date has the tithi in the rule's part, though it runs on the date itself: the date's own window is given. */
function listedPart(id: string, rule: Extract<Rule, { k: 'part' }>, listed: Ymd, place: Place): FestivalMuhurat | null {
  const sun = place.sun(listed);
  if (!sun) return null;
  const noon = noonOf(listed);
  if (!tithiIn(rule.tithis, { start: noon - 12 * HOUR, end: noon + 12 * HOUR })) return null;
  const partId = rule.otherwise ?? rule.parts[0];
  const span = partSpan(partId, sun);
  return result(id, listed, listed, [win(rule.purpose ?? 'puja', span)], { base: span, basePart: partId });
}

function nearby<T>(listed: Ymd, f: (d: Ymd) => T | null): T | null {
  for (const offset of [0, -1, 1]) { const r = f(dayAt(listed, offset)); if (r) return r; }
  return null;
}

function shivratri(id: string, rule: Extract<Rule, { k: 'shivratri' }>, listed: Ymd, day: Ymd, place: Place): FestivalMuhurat | null {
  const sun = place.sun(day);
  if (!sun) return null;
  const base = partSpan('nishita', sun);
  const found = tithiIn(rule.tithis, base);
  if (!found) return null;
  const windows = [win('nishitaPuja', base), ...[0, 1, 2, 3].map((i) => win('prahar', P.prahar(i, sun.sunset, sun.nextSunrise), 'uttam', i + 1))];
  return result(id, sun.day, listed, windows, { tithi: { index: found.index, start: found.running.start, end: found.running.end }, base, basePart: 'nishita' });
}

function moonrise(id: string, rule: Extract<Rule, { k: 'moonrise' }>, listed: Ymd, day: Ymd, place: Place): FestivalMuhurat | null {
  const sun = place.sun(day);
  if (!sun || sun.moonrise === null || S.tithi(sun.moonrise) !== rule.tithi) return null;
  const running = S.tithiSpan(rule.tithi, sun.moonrise);
  const shown = P.nearestMinute(sun.moonrise);
  const windows = [win('moonrise', { start: shown, end: shown })];
  let base: TimeSpan | undefined;
  if (rule.puja) {
    const evening = partSpan('eveningTenth', sun);
    const cut = intersect(running, evening);
    if (cut) { windows.unshift(win('puja', cut)); base = evening; }
  }
  return result(id, sun.day, listed, windows, { tithi: { index: rule.tithi, start: running.start, end: running.end }, base, basePart: base ? 'eveningTenth' : undefined });
}
function listedMoonrise(id: string, listed: Ymd, place: Place): FestivalMuhurat | null {
  const rise = place.sun(listed)?.moonrise;
  if (rise === null || rise === undefined) return null;
  const shown = P.nearestMinute(rise);
  return result(id, listed, listed, [win('moonrise', { start: shown, end: shown })]);
}

function chhath(id: string, listed: Ymd, place: Place): FestivalMuhurat | null {
  const sun = place.sun(listed);
  if (!sun) return null;
  const set = P.nearestMinute(sun.sunset), rise = P.nearestMinute(sun.nextSunrise);
  return result(id, listed, listed, [win('arghyaEvening', { start: set, end: set }), win('arghyaMorning', { start: rise, end: rise })]);
}

function visarjan(id: string, listed: Ymd, place: Place): FestivalMuhurat | null {
  const sun = place.sun(listed);
  if (!sun) return null;
  const rahu = P.rahuKaal(sun.weekday, sun.sunrise, sun.sunset);
  const slots: TimeSpan[] = [];
  for (const slot of P.dayChoghadiya(sun.weekday, sun.sunrise, sun.sunset)) {
    if (!['amrut', 'shubh', 'labh', 'chal'].includes(slot.name)) continue;
    for (const free of minus(slot, [rahu])) {
      // Back to back good slots read as one window.
      const last = slots[slots.length - 1];
      if (last && last.end === free.start) last.end = free.end; else slots.push({ ...free });
    }
  }
  if (!slots.length) return null;
  return result(id, listed, listed, slots.map((s) => win('visarjan', s)));
}

function sandhi(id: string, listed: Ymd): FestivalMuhurat | null {
  const end = cutMinute(S.tithiSpan(7, noonOf(listed)).end);
  const day = new Date(end + 0);
  const noon = Date.UTC(day.getUTCFullYear(), day.getUTCMonth(), day.getUTCDate(), 12);
  // Ashtami ending days away means this entry is not the Sandhi one.
  if (Math.abs(noon - noonOf(listed)) > 36 * HOUR) return null;
  return result(id, listed, listed, [win('sandhi', { start: end - GHATI, end: end + GHATI })]);
}

function sankranti(id: string, rule: Extract<Rule, { k: 'sankranti' }>, listed: Ymd, place: Place): FestivalMuhurat | null {
  const ingress = S.sankranti(rule.sign, noonOf(listed));
  const dt = new Date(ingress);
  let day: Ymd = { y: dt.getUTCFullYear(), m: dt.getUTCMonth() + 1, d: dt.getUTCDate() };
  // The ingress belongs to the civil day of this place: use the day whose sunrise-to-sunrise holds it.
  let sun = place.sun(day);
  if (sun && ingress < sun.sunrise - 12 * HOUR) { day = dayAt(day, -1); sun = place.sun(day); }
  if (!sun) return null;
  const afterSunset = ingress >= sun.sunset;
  if (afterSunset) { day = dayAt(day, 1); sun = place.sun(day); if (!sun) return null; }
  const from = Math.max(ingress, sun.sunrise);
  const to = afterSunset ? sun.sunset : Math.min(ingress + rule.ghatis * GHATI, sun.sunset);
  if (to <= from) return null;
  return result(id, day, listed, [
    win('punyaKaal', rounded({ start: from, end: to })),
    win('mahaPunya', rounded({ start: from, end: Math.min(to, from + (sun.sunset - sun.sunrise) / 6) })),
  ]);
}

// ---- Parana ----------------------------------------------------------------------------------------------------------------
const DASHAMI = 9, EKADASHI_T = 10, TRAYODASHI = 12;
/** The day fasted at a place, as days from the calendar's date, or null if it cannot be told. [tithi] gives the tithi of the fortnight (0..14) at sunrise that many days away. */
export function fastOffset(vaishnava: boolean, tithi: (days: number) => number): number | null {
  const days = [-3, -2, -1, 0, 1, 2, 3];
  const atSunrise = new Map(days.map((d) => [d, tithi(d)] as const));
  const ekadashi = days.filter((d) => atSunrise.get(d) === EKADASHI_T);
  let smartha: number;
  if (ekadashi.length >= 2) smartha = ekadashi[1];
  else if (ekadashi.length === 1) smartha = tithi(ekadashi[0] + 1) === TRAYODASHI ? ekadashi[0] - 1 : ekadashi[0];
  else {
    const dashami = days.filter((d) => atSunrise.get(d) === DASHAMI);
    if (!dashami.length) return null;
    smartha = dashami[dashami.length - 1];
  }
  return vaishnava ? smartha + 1 : smartha;
}
/** The window on the day with [sunrise] and [sunset] for the fast whose Dwadashi is [dwadashi]. */
export function paranaWindow(sunrise: number, sunset: number, dwadashi: TimeSpan): { window: TimeSpan; hariVasaraEnd: number; part: 'pratahkala' | 'aparahna' | null } {
  const rise = P.nearestMinute(sunrise);
  const end = cutMinute(dwadashi.end);
  const hariVasara = cutMinute(dwadashi.start + len(dwadashi) / 4);
  const pratahkala = rounded(P.pratahkala(sunrise, sunset));
  if (end <= rise) return { window: pratahkala, hariVasaraEnd: hariVasara, part: 'pratahkala' };
  const from = Math.max(rise, hariVasara);
  if (from < pratahkala.end) return { window: { start: from, end: Math.min(pratahkala.end, end) }, hariVasaraEnd: hariVasara, part: 'pratahkala' };
  const rest = { start: from, end };
  const afternoon = intersect(rounded(P.aparahna(sunrise, sunset)), rest);
  return afternoon ? { window: afternoon, hariVasaraEnd: hariVasara, part: 'aparahna' } : { window: rest, hariVasaraEnd: hariVasara, part: null };
}
function parana(id: string, rule: Extract<Rule, { k: 'parana' }>, listed: Ymd, place: Place): FestivalMuhurat | null {
  const offset = fastOffset(rule.vaishnava, (days) => { const sr = place.sunrise(dayAt(listed, days)); return sr === null ? -1 : S.tithi(sr) % 15; });
  if (offset === null) return null;
  const sun = place.sun(dayAt(listed, offset + 1));
  if (!sun) return null;
  // Dwadashi is tithi 11 or 26: whichever starts nearer this sunrise.
  const dwadashi = [11, 26].map((t) => S.tithiSpan(t, sun.sunrise)).sort((a, b) => Math.abs(a.start - sun.sunrise) - Math.abs(b.start - sun.sunrise))[0];
  const r = paranaWindow(sun.sunrise, sun.sunset, dwadashi);
  return result(id, dayAt(listed, offset), listed, [win('parana', r.window)], {
    base: r.part ? partSpan(r.part, sun) : undefined, basePart: r.part ?? undefined, hariVasaraEnd: r.hariVasaraEnd, dwadashi,
  });
}

/** Muhurat of a festival for the calendar's date [listed] at a place; null where the Sun does not rise or set or the rule cannot be met. */
export function festivalMuhurat(event: string, listed: Ymd, lat: number, lon: number): FestivalMuhurat | null {
  const f = festivalOf(event);
  if (!f) return null;
  const place = new Place(lat, lon);
  const rule = f.rule;
  switch (rule.k) {
    case 'part': return tithiEnd(f.id, rule, listed, place) ?? nearby(listed, (d) => atPart(f.id, rule, listed, d, place)) ?? listedPart(f.id, rule, listed, place);
    case 'shivratri': return nearby(listed, (d) => shivratri(f.id, rule, listed, d, place));
    case 'moonrise': return nearby(listed, (d) => moonrise(f.id, rule, listed, d, place)) ?? listedMoonrise(f.id, listed, place);
    case 'chhath': return chhath(f.id, listed, place);
    case 'visarjan': return visarjan(f.id, listed, place);
    case 'sandhi': return sandhi(f.id, listed);
    case 'sankranti': return sankranti(f.id, rule, listed, place);
    case 'parana': return parana(f.id, rule, listed, place);
  }
}
