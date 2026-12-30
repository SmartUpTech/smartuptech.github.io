// Renders the Panchang of one day and the month calendar to HTML strings. The same functions run at build time (static
// pages) and in the browser (any city, any date), so a page never differs between the two.
import { SHRADDHA } from './shraddhaWords.ts';
import { muhuratLines } from './muhuratView.ts';
import type { DayData } from '../engine/day.ts';
import { computeDay } from '../engine/day.ts';
import type { Place } from '../engine/day.ts';
import { localFields } from '../engine/tz.ts';
import { QUALITY } from '../engine/dayparts.ts';
import type { Lang } from './langs.ts';
import { BASE, playLink } from './langs.ts';
import { appStrings, ui, weekdayName, lunarMonthName, gregMonthName } from './i18n.ts';
import { blurb, dayWords, observedOn } from './dayWords.ts';
import { tools } from './tools.ts';
import { esc, fmtTime, fmtRange, addDays, daysInMonth, ymd, longDate, localYmd } from './format.ts';
import { categoryOf, CATEGORY_ICON, festivalName, festivalSlug, shows, sortFestivals } from './festivals.ts';
import type { Festival, MonthSystem, NameMap } from './festivals.ts';
import { dayHref, dynamicHref, href, DATED_CITIES, WINDOW_AFTER, WINDOW_BEFORE } from './routes.ts';

export interface PlaceInfo extends Place { slug?: string; displayName?: string; rank?: number }
export interface Ctx {
  lang: Lang; place: PlaceInfo; system: MonthSystem; names: NameMap;
  festivals: Map<string, Festival[]>; /** date -> events, wide enough for the page */
  upcoming: Array<{ f: Festival; days: number }>;
  todayYmd: string; /** the place's today, to label Today / Tomorrow */
}

const icon = (name: string, size = 22, cls = 'ic') => `<img class="${cls}" src="${BASE}/icons/${name}.svg" width="${size}" height="${size}" alt="" aria-hidden="true">`;
const iconWebp = (name: string, size = 22) => `<img class="ic-img" src="${BASE}/icons/${name}.webp" width="${size}" height="${size}" alt="" aria-hidden="true">`;
/** "until 1:25 PM" in English; "1:25 PM तक" in the Indian languages, where until is a postposition. */
const until = (lang: Lang, word: string, time: string) => (lang === 'en' ? `${word} ${time}` : `${time} ${word}`);
export const monthShort = (lang: Lang, m: number) => (lang === 'en' ? gregMonthName(lang, m).slice(0, 3) : gregMonthName(lang, m));
const arrow = (size = 16) => icon('arrow-right', size);

export function vikramSamvat(year: number, month: number, masaNumber: number): number {
  const base = year + 57;
  if (masaNumber <= 2) return base - 1; // Magh, Phalgun: Jan to Mar, still the old year
  if (month <= 3 && masaNumber >= 10) return base - 1;
  return base;
}
export function monthLabel(d: DayData, lang: Lang, system: MonthSystem): { name: string; adhik: boolean; krishna: boolean } {
  const m = d.panchang.masa;
  const shifted = system === 'purnimanta' && m.krishna && !m.adhik;
  return { name: lunarMonthName(lang, shifted ? (m.number % 12) + 1 : m.number), adhik: m.adhik, krishna: m.krishna };
}

export function tithiLabel(lang: Lang, idx: number): string {
  const a = appStrings(lang), u = ui(lang);
  const name = a.tithi[idx];
  if (idx === 14 || idx === 29) return name; // Purnima, Amavasya stand alone
  const paksha = (idx < 15 ? u.waxing : u.waning).split(' ')[0];
  return `${paksha} ${name}`;
}

export function moonSvg(tithiIdx: number, size = 150, label = ''): string {
  // Elongation at the middle of the tithi: 12 degrees per tithi.
  const ang = ((tithiIdx + 0.5) * 12) % 360;
  const r = 50, c = 55;
  const waxing = ang < 180;
  const k = Math.cos((ang * Math.PI) / 180); // 1 new ... -1 full
  const rx = Math.abs(k) * r;
  const lit = '#FDBA74', dark = '#7C2D12';
  // Terminator: a half-ellipse; the lit limb is the right side when waxing and the left side when waning.
  const limb = waxing ? 1 : 0;
  const crescent = k > 0; // less than half lit
  const d = `M${c} ${c - r}A${r} ${r} 0 0 ${limb} ${c} ${c + r}A${rx.toFixed(2)} ${r} 0 0 ${crescent ? limb ^ 1 : limb} ${c} ${c - r}z`;
  return `<svg width="${size}" height="${size}" viewBox="0 0 110 110" role="img" aria-label="${esc(label)}"><circle cx="55" cy="55" r="50" fill="${dark}"/><path d="${d}" fill="${lit}"/><circle cx="55" cy="55" r="50" fill="none" stroke="#C2410C" stroke-width="1.5"/></svg>`;
}

/** One arc for the Sun or the Moon: rise on the left, set on the right, the live dot moves along it. */
function bodyArc(kind: 'sun' | 'moon', rise: number | null, set: number | null, d: DayData, ctx: Ctx): string {
  const a = appStrings(ctx.lang), tz = d.place.tz, tw = tools(ctx.lang), dw = dayWords(ctx.lang);
  const name = kind === 'sun' ? dw.sunMoonSun : dw.sunMoonMoon;
  const riseWord = kind === 'sun' ? a.sunrise : a.moonrise, setWord = kind === 'sun' ? a.sunset : a.moonset;
  const end = rise !== null && set !== null && set < rise ? set + 86_400_000 : set; // the Moon can set after midnight
  const colour = kind === 'sun' ? '#FF6600' : '#7A6455';
  const head = `<div class="bodyhd">${kind === 'sun' ? icon('vaar-sun', 18) : iconWebp('moonrise', 18)}<b>${esc(name)}</b></div>`;
  if (rise === null || end === null) return `<div class="body">${head}<p class="mut small">${esc(riseWord)} ${rise !== null ? fmtTime(rise, tz) : '-'} · ${esc(setWord)} ${set !== null ? fmtTime(set, tz) : '-'}</p></div>`;
  const pageDay = ymd(d.date.year, d.date.month, d.date.day);
  // The Moon's rise and set are the ones nearest noon and may fall on the next date: say so instead of leaving a bare time.
  const when = (t: number) => `${localYmd(t, tz) === pageDay ? '' : shortDate(localYmd(t, tz), ctx.lang) + ' '}${fmtTime(t, tz)}`;
  return `<div class="body">${head}<svg width="100%" viewBox="0 0 360 110" role="img" aria-label="${esc(`${riseWord} ${when(rise)}, ${setWord} ${when(end)}`)}" data-arc="${kind}" data-from="${rise}" data-to="${end}">
<path d="M20 90 A160 80 0 0 1 340 90" fill="none" stroke="${colour}" stroke-width="2" stroke-dasharray="2 7" stroke-linecap="round"/><line x1="8" y1="90" x2="352" y2="90" stroke="#E7CDB8"/>
<circle cx="20" cy="90" r="5" fill="${colour}"/><circle cx="340" cy="90" r="5" fill="#7C2D12"/><circle data-dot cx="180" cy="10" r="8" fill="${colour}" stroke="#fff" stroke-width="2" display="none"/></svg>
<div class="rs"><span>${esc(riseWord)} <b>${when(rise)}</b></span><span>${esc(setWord)} <b>${when(end)}</b></span></div><div class="mut small arc-st" data-status></div></div>`;
}

/** One element card: the name, when it ends and what follows. */
function entryLines(entries: Array<{ name: number; start: number; end: number }>, names: string[], d: DayData, ctx: Ctx, ld: string): string {
  const u = ui(ctx.lang), tz = d.place.tz;
  return entries.map((e, i) => {
    const endDay = localYmd(e.end, tz);
    const when = `${endDay === ld ? '' : shortDate(endDay, ctx.lang) + ' '}${fmtTime(e.end, tz)}`;
    if (i === 0) return `<div class="ent"><span class="mut">${until(ctx.lang, u.until, when)}</span></div>`;
    return `<div class="ent"><span>${u.then} ${esc(names[e.name])}</span><span class="mut">${until(ctx.lang, u.until, when)}</span></div>`;
  }).join('');
}
const shortDate = (s: string, lang: Lang) => { const [, m, dd] = s.split('-').map(Number); return `${dd} ${monthShort(lang, m)}`; };

function tithiFacts(d: DayData, ctx: Ctx): string {
  const u = ui(ctx.lang), ml = monthLabel(d, ctx.lang, ctx.system), idx = d.panchang.tithis[0].name;
  const paksha = idx === 14 ? u.waxing : idx === 29 ? u.waning : (idx < 15 ? u.waxing : u.waning);
  const sam = vikramSamvat(d.date.year, d.date.month, d.panchang.masa.number);
  const row = (k: string, v: string) => `<div class="fact"><span class="mut">${esc(k)}</span><span>${esc(v)}</span></div>`;
  return `<div class="facts">${row(u.paksha, paksha)}${row(u.masa, ml.name + (ml.adhik ? ` (${u.adhik})` : ''))}${row(u.samvat, String(sam))}${row(u.monthSystem, ctx.system === 'amanta' ? u.amanta : u.purnimanta)}</div>`;
}

function elementCard(kind: 'tithi' | 'nakshatra' | 'yoga' | 'karana' | 'vara', d: DayData, ctx: Ctx): string {
  const a = appStrings(ctx.lang), u = ui(ctx.lang), tz = d.place.tz;
  const ld = ymd(d.date.year, d.date.month, d.date.day);
  const learn = `<a class="lk" href="${href(ctx.lang, 'learn/' + kind + '/')}">${u.learnAbout} ${arrow()}</a>`;
  const p = d.panchang;
  let head = '', lines = '', img = '';
  if (kind === 'tithi') {
    head = tithiLabel(ctx.lang, p.tithis[0].name);
    lines = entryLines(p.tithis, a.tithi.map((_, i) => tithiLabel(ctx.lang, i)), d, ctx, ld);
    img = iconWebp('tithi', 26);
  } else if (kind === 'nakshatra') {
    head = a.nakshatra[p.nakshatras[0].name]; lines = entryLines(p.nakshatras, a.nakshatra, d, ctx, ld); img = iconWebp('nakshatra', 26);
  } else if (kind === 'yoga') {
    head = a.yog[p.yogas[0].name]; lines = entryLines(p.yogas, a.yog, d, ctx, ld); img = iconWebp('yog', 26);
  } else if (kind === 'karana') {
    head = a.karna[p.karanas[0].name]; lines = entryLines(p.karanas, a.karna, d, ctx, ld); img = iconWebp('karana', 26);
  } else {
    head = weekdayName(ctx.lang, d.date.weekday);
    lines = d.sunrise !== null ? `<div class="ent"><span>${a.sunrise}</span><span class="mut">${fmtTime(d.sunrise, tz)}</span></div>` : '';
    img = icon('vaar-sun', 26);
  }
  const label = u[kind];
  return `<article class="card el${kind === 'tithi' ? ' el-main' : ''}"><div class="el-top"><span class="tile">${img}</span><h3 class="mut">${esc(label)}</h3></div><div class="el-name hi">${esc(head)}</div><div class="ents">${lines}</div>${kind === 'tithi' ? tithiFacts(d, ctx) : ''}${learn}</article>`;
}

function periodRow(label: string, span: { start: number; end: number } | null, tz: string, kind: 'good' | 'bad'): string {
  if (!span) return '';
  return `<div class="prow ${kind}"><span class="dot"></span><span>${esc(label)}</span><b>${fmtRange(span.start, span.end, tz)}</b></div>`;
}

function dayBar(d: DayData, ctx: Ctx): string {
  const a = appStrings(ctx.lang), u = ui(ctx.lang), tz = d.place.tz;
  if (d.sunrise === null || d.sunriseNext === null) return '';
  const t0 = d.sunrise, t1 = d.sunriseNext, span = t1 - t0;
  const pct = (t: number) => (((t - t0) / span) * 100).toFixed(3);
  const slots = [...d.dayChoghadiya, ...d.nightChoghadiya];
  const seg = slots.map((c) => `<i class="q-${c.quality}" style="left:${pct(c.start)}%;width:${(((c.end - c.start) / span) * 100).toFixed(3)}%" title="${esc(a[c.name] as string)} ${fmtRange(c.start, c.end, tz)}"><em>${esc(a[c.name] as string)}</em></i>`).join('');
  const mark = (s: { start: number; end: number } | null, cls: string, label: string) => s ? `<i class="mk ${cls}" style="left:${pct(s.start)}%;width:${(((s.end - s.start) / span) * 100).toFixed(3)}%" title="${esc(label)} ${fmtRange(s.start, s.end, tz)}"></i>` : '';
  const marks = mark(d.abhijit, 'mk-good', a.abhijit_muhurat) + mark(d.rahu, 'mk-bad', a.rahu_kaal) + mark(d.yamagand, 'mk-bad', a.yamagand) + mark(d.gulika, 'mk-bad', a.gulika_kaal);
  return `<div class="daybar" data-t0="${t0}" data-t1="${t1}" role="img" aria-label="${esc(a.choghadiya)}"><div class="segs">${seg}</div><div class="marks">${marks}</div><span class="nowpin" hidden>${u.now}</span></div>
<div class="bar-ends"><span>${fmtTime(t0, tz)}</span><span>${fmtTime(d.sunset ?? t0, tz)}</span><span>${fmtTime(t1, tz)}</span></div>
<div class="legend small mut"><span><i class="q-good"></i>${u.good}</span><span><i class="q-mixed"></i>${u.neutral}</span><span><i class="q-avoid"></i>${u.avoid}</span><span><i class="mk-good"></i>${esc(a.abhijit_muhurat)}</span><span><i class="mk-bad"></i>${esc(a.rahu_kaal)}, ${esc(a.yamagand)}, ${esc(a.gulika_kaal)}</span></div>`;
}

function chogTable(title: string, rows: DayData['dayChoghadiya'], d: DayData, ctx: Ctx): string {
  const a = appStrings(ctx.lang), u = ui(ctx.lang), tz = d.place.tz;
  const label = { good: u.good, mixed: u.neutral, avoid: u.avoid } as const;
  return `<div class="card chog"><h3>${esc(title)}</h3>${rows.map((c) => `<div class="trow q-${c.quality}" data-s="${c.start}" data-e="${c.end}"><span><i></i>${esc(a[c.name] as string)}</span><span class="mut">${fmtRange(c.start, c.end, tz)}</span><em>${label[c.quality]}</em></div>`).join('')}</div>`;
}

/** The festivals and vrats of a day, each with what it is and when it is kept, so a bare name such as Kalashtami is never left unexplained. */
function festToday(list: Festival[], ctx: Ctx, date: string, tz: string, lat: number, lon: number): string {
  const dw = dayWords(ctx.lang);
  const rows = sortFestivals(list.filter((f) => shows(f, ctx.system))).slice(0, 4).map((f) => {
    const cat = categoryOf(f.n), on = observedOn(f.r, ctx.lang);
    return `<a class="festrow" href="${href(ctx.lang, 'festival/' + festivalSlug(f.n) + '/')}"><span class="tile">${icon(CATEGORY_ICON[cat], 22)}</span><span><b>${esc(festivalName(f, ctx.lang, ctx.names, ctx.system))}</b>${on ? ` <span class="mut small">· ${esc(on)}</span>` : ''}<span class="mut small bl">${esc(blurb(f.n, cat, ctx.lang))}</span></span></a>${muhuratLines(f.n, date, { lat, lon, tz }, ctx.lang)}`;
  }).join('');
  return rows ? `<div class="fest-row"><div class="eyebrow">${esc(dw.today)}</div>${rows}</div>` : '';
}

export function festivalChips(list: Festival[], ctx: Ctx, max = 6): string {
  return sortFestivals(list.filter((f) => shows(f, ctx.system))).slice(0, max).map((f) => {
    const cat = categoryOf(f.n);
    return `<a class="chip fest" href="${href(ctx.lang, 'festival/' + festivalSlug(f.n) + '/')}">${icon(CATEGORY_ICON[cat], 16)}${esc(festivalName(f, ctx.lang, ctx.names, ctx.system))}</a>`;
  }).join('');
}

export function renderDay(d: DayData, ctx: Ctx): string {
  const a = appStrings(ctx.lang), u = ui(ctx.lang), tz = d.place.tz, { year, month, day, weekday } = d.date;
  const ld = ymd(year, month, day), p = d.panchang;
  const place = ctx.place.displayName ?? ctx.place.name;
  const t0 = p.tithis[0], tl = tithiLabel(ctx.lang, t0.name);
  const ml = monthLabel(d, ctx.lang, ctx.system);
  const sam = vikramSamvat(year, month, p.masa.number);
  const prev = addDays(year, month, day, -1), next = addDays(year, month, day, 1);
  const mkLink = (x: { year: number; month: number; day: number }) => {
    const idx = ctx.place.rank ?? 99;
    const slug = ctx.place.slug;
    const inWindow = ymd(x.year, x.month, x.day) >= addYmd(ctx.todayYmd, -WINDOW_BEFORE) && ymd(x.year, x.month, x.day) <= addYmd(ctx.todayYmd, WINDOW_AFTER);
    return slug && idx < DATED_CITIES && inWindow ? dayHref(ctx.lang, slug, x.year, x.month, x.day) : dynamicHref(ctx.lang, ctx.place, ymd(x.year, x.month, x.day));
  };
  const nextEntry = p.tithis[1];
  const sub = nextEntry
    ? `${until(ctx.lang, u.until, fmtTime(t0.end, tz))}, ${u.then} ${a.tithi[nextEntry.name]} · ${a.nakshatra[p.nakshatras[0].name]} ${u.nakshatra}`
    : `${until(ctx.lang, u.until, fmtTime(t0.end, tz))} · ${a.nakshatra[p.nakshatras[0].name]} ${u.nakshatra}`;
  const dayFest = ctx.festivals.get(ld) ?? [];
  const todayWord = ld === ctx.todayYmd ? u.todayWord : ld === addYmd(ctx.todayYmd, 1) ? u.tomorrowWord : '';
  const moonLabel = `${u.moonPhase}: ${tl}`;

  const hero = `<section class="hero"><div class="in"><nav class="crumbs mut" aria-label="breadcrumb"><a href="${href(ctx.lang)}">${u.home}</a> / <a href="${href(ctx.lang, 'panchang/' + (ctx.place.slug ?? 'new-delhi') + '/')}">${u.navPanchang}</a> / <span>${longDate(ctx.lang, year, month, day)}</span></nav>
<div class="hero-row"><div class="hero-main"><div class="datebox"><div class="bignum hi">${day}</div><div class="hi dm">${esc(gregMonthName(ctx.lang, month))} ${year}</div><div class="mut">${esc(weekdayName(ctx.lang, weekday))}</div><div class="samv small">${esc(dayWords(ctx.lang).samvat)} ${sam} · ${esc(ml.name)}${ml.adhik ? ' (' + u.adhik + ')' : ''}</div></div>
<div class="hero-t"><div class="eyebrow">${todayWord ? u.todaysTithi : u.tithi}</div><h1 class="hi tl">${esc(tl)}</h1><p class="small mut">${esc(sub)}</p>
<div class="chips">${d.abhijit ? `<span class="chip good">${esc(a.abhijit_muhurat)} ${fmtRange(d.abhijit.start, d.abhijit.end, tz)}</span>` : ''}${d.rahu ? `<span class="chip bad">${esc(a.rahu_kaal)} ${fmtRange(d.rahu.start, d.rahu.end, tz)}</span>` : ''}</div>
<div class="chips nav-chips"><a class="chip" href="${mkLink(prev)}" rel="prev">&larr; ${prev.day} ${esc(monthShort(ctx.lang, prev.month))}</a><a class="chip" href="${mkLink(next)}" rel="next">${next.day} ${esc(monthShort(ctx.lang, next.month))} &rarr;</a><label class="chip pick">${icon('calendar-condensed', 16)}<span>${u.pickDate}</span><input type="date" data-pick value="${ld}" aria-label="${u.pickDate}"></label><button class="chip" type="button" data-share>${icon('share', 16)}${u.share}</button></div></div>
<div class="moon">${moonSvg(t0.name, 150, moonLabel)}</div></div>
<aside class="card sun"><div class="eyebrow">${u.sunMoon}</div>${bodyArc('sun', d.sunrise, d.sunset, d, ctx)}${bodyArc('moon', d.moonrise, d.moonset, d, ctx)}</aside></div>
${dayFest.length ? festToday(dayFest, ctx, ld, tz, d.place.lat, d.place.lon) : ''}</div></section>`;

  const nowStrip = `<div class="in"><div class="card nowstrip" data-now hidden><span class="live"><i></i>${u.now}</span><span data-now-chog></span><span class="mut" data-now-next></span></div></div>`;

  const limbs = `<section class="in sec"><div class="eyebrow">${u.limbsEyebrow}</div><h2 class="h2 hi">${u.limbsHeading}</h2><p class="mut small">${esc(`${place} · ${u.sunriseNote}`)}</p>
<div class="els">${elementCard('tithi', d, ctx)}<div class="els-grid">${elementCard('nakshatra', d, ctx)}${elementCard('yoga', d, ctx)}${elementCard('karana', d, ctx)}${elementCard('vara', d, ctx)}</div></div></section>`;

  const hours = `<section class="in sec"><div class="eyebrow">${a.choghadiya}</div><h2 class="h2 hi">${u.hourByHour}</h2><p class="mut small">${u.hourByHourSub}</p>
<div class="card pad">${dayBar(d, ctx)}</div>
<div class="two"><div class="card pad"><h3>${icon('check-good', 20)}${u.doToday}</h3>${periodRow(a.brahma_muhurta, d.brahma, tz, 'good')}${periodRow(a.abhijit_muhurat, d.abhijit, tz, 'good')}${periodRow(a.vijay_muhurat, d.vijay, tz, 'good')}${d.amrit.map(x => periodRow(a.amrit_kaal, x, tz, 'good')).join('')}</div>
<div class="card pad"><h3>${icon('warn-bad', 20)}${u.avoidToday}</h3>${periodRow(a.rahu_kaal, d.rahu, tz, 'bad')}${periodRow(a.yamagand, d.yamagand, tz, 'bad')}${periodRow(a.gulika_kaal, d.gulika, tz, 'bad')}</div></div>
<div class="two">${chogTable(u.dayChoghadiya, d.dayChoghadiya, d, ctx)}${chogTable(u.nightChoghadiya, d.nightChoghadiya, d, ctx)}</div>
<p><a class="lk" href="${href(ctx.lang, 'learn/choghadiya/')}">${u.learnAbout} ${arrow()}</a></p></section>`;

  const app = playLink('panchang', ctx.lang);
  const explore = `<section class="in sec"><div class="eyebrow">${u.explore}</div><div class="tiles">
<a class="card tilecard" href="${href(ctx.lang, `calendar/${year}/${month}/`)}"><span class="tile">${icon('calendar-full', 24)}</span><b>${u.exploreCalendar}</b><span class="mut small">${u.exploreCalendarSub}</span></a>
<a class="card tilecard" href="${href(ctx.lang, `festivals/${year}/`)}"><span class="tile">${icon('fest-festival', 24)}</span><b>${u.exploreFestivals}</b><span class="mut small">${u.exploreFestivalsSub}</span></a>
<a class="card tilecard" href="${href(ctx.lang, 'muhurat/')}"><span class="tile">${icon('muhurat-vivah', 24)}</span><b>${u.exploreMuhurat}</b><span class="mut small">${u.exploreMuhuratSub}</span></a>
<a class="card tilecard" href="${href(ctx.lang, 'shraddha/')}"><span class="tile">${icon('shraddha', 24)}</span><b>${SHRADDHA[ctx.lang].title}</b><span class="mut small">${SHRADDHA[ctx.lang].tileSub}</span></a>
<a class="card tilecard" href="${href(ctx.lang, 'kundli/')}"><span class="tile">${icon('kundli-chart', 24)}</span><b>${u.exploreKundli}</b><span class="mut small">${u.exploreKundliSub}</span></a></div></section>`;

  const up = ctx.upcoming.length ? `<section class="in sec"><div class="eyebrow">${u.upcoming}</div><div class="rail">${ctx.upcoming.map(({ f, days }) => {
    const cat = categoryOf(f.n); const [y, m, dd] = f.d.split('-').map(Number);
    return `<a class="card rail-i" href="${href(ctx.lang, 'festival/' + festivalSlug(f.n) + '/')}"><span class="tile">${icon(CATEGORY_ICON[cat], 24)}</span><b>${esc(festivalName(f, ctx.lang, ctx.names, ctx.system))}</b><span class="mut small">${dd} ${esc(gregMonthName(ctx.lang, m))} ${y}</span><span class="when">${days === 0 ? u.todayWord : days === 1 ? u.tomorrowWord : days + ' ' + u.inDays}</span></a>`;
  }).join('')}</div></section>` : '';

  const strip = Array.from({ length: 14 }, (_, i) => addDays(year, month, day + 0, i)).map((x) => {
    const cur = i0(x, d);
    return `<a class="card dstrip${cur ? ' cur' : ''}" href="${mkLink(x)}"><span class="mut small">${esc(u.weekdaysShort[x.weekday])}</span><b class="hi">${x.day}</b><span class="mut small">${esc(monthShort(ctx.lang, x.month))}</span></a>`;
  }).join('');
  const days14 = `<section class="in sec"><div class="eyebrow">${u.next14}</div><div class="rail">${strip}</div></section>`;

  const faq = faqItems(d, ctx);
  const faqHtml = `<section class="in sec"><div class="eyebrow">${u.faq}</div><h2 class="h2 hi">${u.faqTitle}</h2><div class="faq">${faq.map(([q, an]) => `<details class="card"><summary>${esc(q)}</summary><p>${esc(an)}</p></details>`).join('')}</div></section>`;

  const banner = `<section class="in sec"><div class="appban"><div><div class="eyebrow light">${u.appBadge}</div><h2 class="h2 hi light">${u.appTitle}</h2><p>${u.appBody}</p></div><a class="btn" href="${app}" rel="noopener">${u.appCta}</a></div></section>`;
  return hero + nowStrip + limbs + hours + explore + up + days14 + faqHtml + banner;
}
const i0 = (x: { year: number; month: number; day: number }, d: DayData) => x.year === d.date.year && x.month === d.date.month && x.day === d.date.day;
export function addYmd(s: string, n: number): string { const [y, m, d] = s.split('-').map(Number); const t = addDays(y, m, d, n); return ymd(t.year, t.month, t.day); }

export function faqItems(d: DayData, ctx: Ctx): Array<[string, string]> {
  const a = appStrings(ctx.lang), u = ui(ctx.lang), tz = d.place.tz;
  const place = ctx.place.displayName ?? ctx.place.name;
  const fill = (s: string, v: Record<string, string>) => s.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? '');
  const out: Array<[string, string]> = [];
  out.push([u.qTithi, fill(u.answerTithi, { place, tithi: tithiLabel(ctx.lang, d.panchang.tithis[0].name), time: fmtTime(d.panchang.tithis[0].end, tz) })]);
  if (d.sunrise !== null && d.sunset !== null) out.push([u.qSun, fill(u.answerSun, { place, rise: fmtTime(d.sunrise, tz), set: fmtTime(d.sunset, tz) })]);
  if (d.rahu) out.push([u.qRahu, fill(u.answerRahu, { place, range: fmtRange(d.rahu.start, d.rahu.end, tz) })]);
  if (d.abhijit) out.push([u.qAbhijit, fill(u.answerAbhijit, { place, range: fmtRange(d.abhijit.start, d.abhijit.end, tz) })]);
  return out;
}

// ---- month calendar ------------------------------------------------------------------------------------------------
export function renderMonth(year: number, month: number, ctx: Ctx, monthDays?: DayData[]): string {
  const u = ui(ctx.lang), a = appStrings(ctx.lang);
  const n = daysInMonth(year, month);
  const first = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
  const days = monthDays ?? Array.from({ length: n }, (_, i) => computeDay(year, month, i + 1, ctx.place));
  const cells: string[] = [];
  for (let i = 0; i < first; i++) cells.push('<div class="cell empty"></div>');
  for (let day = 1; day <= n; day++) {
    const dd = days[day - 1], ld = ymd(year, month, day), p = dd.panchang;
    const fest = sortFestivals((ctx.festivals.get(ld) ?? []).filter((f) => shows(f, ctx.system)));
    const idx = p.tithis[0].name;
    const link = dynamicHref(ctx.lang, ctx.place, ld);
    const slug = ctx.place.slug;
    const url = slug && (ctx.place.rank ?? 99) < DATED_CITIES && ld >= addYmd(ctx.todayYmd, -WINDOW_BEFORE) && ld <= addYmd(ctx.todayYmd, WINDOW_AFTER) ? dayHref(ctx.lang, slug, year, month, day) : link;
    const marker = idx === 14 ? icon('fullmoon', 14) : idx === 29 ? icon('newmoon', 14) : '';
    cells.push(`<a class="cell${ld === ctx.todayYmd ? ' today' : ''}" href="${url}"><span class="cn hi">${day}</span><span class="ct">${marker}${esc(a.tithi[idx])}</span>${fest.slice(0, 2).map((f) => `<span class="cf">${icon(CATEGORY_ICON[categoryOf(f.n)], 12)}${esc(festivalName(f, ctx.lang, ctx.names, ctx.system))}</span>`).join('')}${fest.length > 2 ? `<span class="cm">+${fest.length - 2}</span>` : ''}</a>`);
  }
  const head = u.weekdaysShort.map((w) => `<div class="wd">${esc(w)}</div>`).join('');
  return `<div class="cal"><div class="cal-head">${head}</div><div class="cal-grid">${cells.join('')}</div></div>`;
}

export function renderFestivalList(list: Festival[], ctx: Ctx): string {
  return `<ul class="flist">${list.map((f) => {
    const cat = categoryOf(f.n); const [y, m, dd] = f.d.split('-').map(Number);
    return `<li><a class="card frow" href="${href(ctx.lang, 'festival/' + festivalSlug(f.n) + '/')}"><span class="tile">${icon(CATEGORY_ICON[cat], 24)}</span><span class="fn"><b>${esc(festivalName(f, ctx.lang, ctx.names, ctx.system))}</b><span class="mut small">${esc(weekdayName(ctx.lang, new Date(Date.UTC(y, m - 1, dd)).getUTCDay()))}</span></span><span class="fd">${dd} ${esc(gregMonthName(ctx.lang, m))}</span></a></li>`;
  }).join('')}</ul>`;
}
