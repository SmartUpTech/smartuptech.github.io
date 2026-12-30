// The Muhurat Finder and Kundli pages. Everything is calculated in the browser; nothing is sent or stored (only the chosen city).
import type { Lang } from '../lib/langs.ts';
import { playLink } from '../lib/langs.ts';
import { appStrings, lunarMonthName, ui, weekdayName } from '../lib/i18n.ts';
import { SHRADDHA } from '../lib/shraddhaWords.ts';
import * as H from '../engine/shraddha.ts';
import { zonedLocalToEpoch } from '../engine/tz.ts';
import { tools, EVENT_ICONS, EXTRA_HEADS } from '../lib/tools.ts';
import { KUNDLI_NAMES } from '../lib/kundliNames.ts';
import { href } from '../lib/routes.ts';
import { esc, fmtRange, fmtTime } from '../lib/format.ts';
import { monthShort } from '../lib/render.ts';
import { searchPlaces } from '../lib/placeSearch.ts';
import type { PlaceInfo } from '../lib/render.ts';
import { EVENT_IDS, findMuhurats, type EventId } from '../engine/muhurat.ts';
import * as K from '../engine/kundli.ts';
import { localFields } from '../engine/tz.ts';

const cfg = JSON.parse(document.getElementById('ap-config')!.textContent || '{}') as { lang: Lang; base: string; page: 'muhurat' | 'kundli' | 'shraddha' };
const lang = cfg.lang, BASE = cfg.base, t = tools(lang), a = appStrings(lang);
const root = document.getElementById('tool-root')!;
const KEY = 'ap_place_v1';
const DEFAULT: PlaceInfo = { slug: 'new-delhi', name: 'New Delhi', state: 'Delhi', country: 'India', lat: 28.6358, lon: 77.2245, tz: 'Asia/Kolkata' };
const savedPlace = (): PlaceInfo => { try { return JSON.parse(localStorage.getItem(KEY) || 'null') ?? DEFAULT; } catch { return DEFAULT; } };
const placeName = (p: PlaceInfo) => p.displayName ?? p.name;
const pad = (n: number) => String(n).padStart(2, '0');
const toYmd = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parts = (s: string): [number, number, number] => { const [y, m, d] = s.split('-').map(Number); return [y, m, d]; };
const $ = <T extends HTMLElement>(sel: string, from: ParentNode = root) => from.querySelector<T>(sel)!;
const DAY = 86_400_000;

// ---- place picker -----------------------------------------------------------------------------------------------
function picker(host: HTMLElement, initial: PlaceInfo | null, onPick: (p: PlaceInfo) => void) {
  host.innerHTML = `<div class="pp"><input type="search" autocomplete="off" placeholder="${esc(t.pickPlace)}" aria-label="${esc(t.pickPlace)}"><div class="results" hidden></div></div>`;
  const input = host.querySelector('input')!, box = host.querySelector<HTMLElement>('.results')!;
  if (initial) input.value = placeName(initial);
  let timer: number | undefined;
  input.addEventListener('input', () => {
    clearTimeout(timer);
    timer = window.setTimeout(async () => {
      if (input.value.trim().length < 2) { box.hidden = true; return; }
      const hits = await searchPlaces(BASE, lang, input.value);
      box.innerHTML = hits.length ? hits.map((h, i) => `<button type="button" data-i="${i}"><span>${esc(h.label)}</span><span class="mut">${esc(h.sub)}</span></button>`).join('') : `<div class="none">${esc(a.app_name)}</div>`;
      box.hidden = false;
      box.onclick = (e) => { const b = (e.target as HTMLElement).closest('button'); if (!b) return; const h = hits[+b.dataset.i!]; input.value = h.label; box.hidden = true; onPick(h.place); };
    }, 150);
  });
  document.addEventListener('click', (e) => { if (!host.contains(e.target as Node)) box.hidden = true; });
}

// ---- Muhurat Finder ---------------------------------------------------------------------------------------------
function muhuratPage() {
  let place = savedPlace(), event: EventId = 'vivah';
  const today = new Date(), later = new Date(today.getTime() + 30 * DAY);
  root.innerHTML = `<div class="card pad tool">
    <div class="evs" role="radiogroup" aria-label="${esc(t.event)}">${EVENT_IDS.map((id, i) => `<button type="button" role="radio" class="ev${id === event ? ' on' : ''}" data-ev="${id}" aria-checked="${id === event}"><img src="${BASE}/icons/${EVENT_ICONS[i]}.svg" width="28" height="28" alt=""><span>${esc(t.events[i])}</span></button>`).join('')}</div>
    <div class="frm"><label>${esc(t.from)}<input type="date" id="m-from" value="${toYmd(today)}"></label><label>${esc(t.to)}<input type="date" id="m-to" value="${toYmd(later)}"></label>
    <label class="wide">${esc(t.place)}<span id="m-place" class="plc"></span></label></div>
    <label class="chk"><input type="checkbox" id="m-flex"> ${esc(t.flexible)}</label>
    <button class="btn" type="button" id="m-go">${esc(t.find)}</button><p class="mut small" id="m-note"></p></div>
    <div id="m-out" class="sec" aria-live="polite"></div>`;
  const refreshPlace = () => { $('#m-place').textContent = [placeName(place), place.state].filter(Boolean).join(', '); };
  refreshPlace();
  window.addEventListener('ap-place', (e) => { place = (e as CustomEvent<PlaceInfo>).detail; refreshPlace(); });
  root.querySelectorAll<HTMLButtonElement>('.ev').forEach((b) => b.addEventListener('click', () => {
    event = b.dataset.ev as EventId; root.querySelectorAll('.ev').forEach((x) => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-checked', String(on)); });
  }));
  $('#m-go').addEventListener('click', () => {
    const from = parts($<HTMLInputElement>('#m-from').value), to = parts($<HTMLInputElement>('#m-to').value);
    const span = (Date.UTC(...[to[0], to[1] - 1, to[2]] as [number, number, number]) - Date.UTC(from[0], from[1] - 1, from[2])) / DAY;
    const note = $('#m-note'); note.textContent = '';
    if (!(span >= 0) || span > 90) { note.textContent = t.maxRange; return; }
    const out = $('#m-out'); out.innerHTML = `<p class="mut">${esc(t.searching)}</p>`;
    window.setTimeout(() => {
      const list = findMuhurats(event, from, to, place.lat, place.lon, $<HTMLInputElement>('#m-flex').checked ? 7 : 0);
      const ev = t.events[EVENT_IDS.indexOf(event)];
      out.innerHTML = `<h2>${esc(t.results)} ${esc(ev)} · ${esc(placeName(place))}</h2><p class="mut">${list.length} ${esc(t.found)}</p>` + (list.length ? `<div class="mlist">${list.map((r, i) => muhuratRow(r, i, place)).join('')}</div>` : `<p class="card pad">${esc(t.none)}</p>`);
      out.querySelectorAll<HTMLElement>('.mrow').forEach((row) => row.addEventListener('click', () => row.classList.toggle('open')));
    }, 30);
  });
  picker($('#m-place'), place, (p) => { place = p; try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* private mode */ } });
}
function muhuratRow(r: ReturnType<typeof findMuhurats>[number], i: number, place: PlaceInfo): string {
  const m = r.muhurat, tz = place.tz, f = localFields(tz, m.start), g = localFields(tz, m.end);
  const sameDay = f.day === g.day && f.month === g.month;
  const range = sameDay ? fmtRange(m.start, m.end, tz) : `${fmtTime(m.start, tz)} - ${fmtTime(m.end, tz)} (${g.day} ${monthShort(lang, g.month)})`;
  const wd = a[['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][r.weekday] as 'Sunday'];
  const names = a.tithi as unknown as string[], naks = a.nakshatra as unknown as string[], yogs = a.yog as unknown as string[];
  const paksha = m.tithi < 15 ? a.shukla_paksha : a.krishna_paksha;
  return `<div class="card mrow" data-i="${i}" tabindex="0"><div class="mdate"><b>${r.day}</b><span>${esc(monthShort(lang, r.month))}</span></div>
    <div class="mmain"><b>${esc(range)}</b><span class="mut small">${esc(wd)} · ${esc(names[m.tithi])} · ${esc(naks[m.nakshatra])}</span></div>
    <span class="chip ${m.quality === 'uttam' ? 'good' : ''}">${esc(t.quality[m.quality as 'uttam'] as unknown as string)}${m.flexible ? ' · ' + esc(t.outside) : ''}</span>
    <dl class="mdet"><dt>${esc(t.tithi)}</dt><dd>${esc(paksha)} ${esc(names[m.tithi])}</dd><dt>${esc(t.nakshatra)}</dt><dd>${esc(naks[m.nakshatra])}</dd><dt>${esc(t.yoga)}</dt><dd>${esc(yogs[m.yoga])}</dd>
    <dt>${esc(t.weekday)}</dt><dd>${esc(wd)}</dd><dt>${esc(t.window)}</dt><dd>${esc(range)}</dd><dt>${esc(t.howCalc)}</dt><dd><a class="lk" href="${href(lang, 'how-it-is-calculated/')}">${esc(t.howCalc)}</a></dd></dl></div>`;
}

// ---- Kundli -------------------------------------------------------------------------------------------------------
interface Form { place: PlaceInfo | null; date: string; time: string; name: string }
function personForm(host: HTMLElement, title: string, withName: boolean): () => K.Birth | null {
  const f: Form = { place: null, date: '1995-01-01', time: '10:00', name: '' };
  const d0 = new Date(); void d0;
  host.innerHTML = `<fieldset class="frm"><legend>${esc(title)}</legend>${withName ? `<label>${esc(t.name)}<input type="text" data-k="name" maxlength="40"></label>` : ''}
    <label>${esc(t.dob)}<input type="date" data-k="date" value="${f.date}" max="${toYmd(new Date())}"></label><label>${esc(t.tob)}<input type="time" data-k="time" value="${f.time}"></label>
    <label class="wide">${esc(t.birthplace)}<span data-k="place"></span></label><p class="small err" data-k="err" role="alert"></p></fieldset>`;
  host.querySelectorAll<HTMLInputElement>('input[data-k]').forEach((i) => i.addEventListener('input', () => { (f as unknown as Record<string, string>)[i.dataset.k!] = i.value; }));
  picker(host.querySelector<HTMLElement>('[data-k=place]')!, null, (p) => { f.place = p; host.querySelector<HTMLElement>('[data-k=err]')!.textContent = ''; });
  return () => {
    if (!f.place) { host.querySelector<HTMLElement>('[data-k=err]')!.textContent = t.needPlace; return null; }
    const [y, m, d] = parts(f.date), [hh, mm] = f.time.split(':').map(Number);
    return { year: y, month: m, day: d, hour: hh, minute: mm, tz: f.place.tz, lat: f.place.lat, lon: f.place.lon };
  };
}
const HOUSE_CENTRES: [number, number][] = [[200, 100], [100, 50], [50, 100], [100, 200], [50, 300], [100, 350], [200, 300], [300, 350], [350, 300], [300, 200], [350, 100], [300, 50]];
const SIGN_SPOT: [number, number][] = [[200, 150], [100, 80], [80, 100], [150, 200], [80, 300], [100, 330], [200, 250], [300, 330], [320, 300], [250, 200], [320, 100], [300, 80]];
/** The North Indian chart: house 1 at the top, houses run anticlockwise. [lagnaSign] 0..11; [bodies] lists the body ids in each house. */
function chartSvg(lagnaSign: number, houseOf: number[], retro: boolean[]): string {
  const cells = HOUSE_CENTRES.map(([x, y], h) => {
    const here = houseOf.map((hh, id) => (hh === h + 1 ? id : -1)).filter((i) => i >= 0);
    const names = here.map((id) => t.planetShort[id] + (retro[id] && id < 7 ? '*' : '')), lines: string[] = [];
    for (let i = 0; i < names.length; i += 2) lines.push(names.slice(i, i + 2).join(' '));
    const [sx, sy] = SIGN_SPOT[h], top = y - (lines.length - 1) * 11;
    return `<text x="${sx}" y="${sy}" class="cs">${(lagnaSign + h) % 12 + 1}</text>${lines.map((l, i) => `<text x="${x}" y="${top + i * 22}" class="cp" text-anchor="middle">${esc(l)}</text>`).join('')}`;
  }).join('');
  return `<svg viewBox="0 0 400 400" class="chart" role="img" aria-label="${esc(t.chartLagna)}"><rect x="2" y="2" width="396" height="396" fill="#fff" stroke="#C2410C" stroke-width="2"/><path d="M2 2L398 398M398 2L2 398M200 2L398 200L200 398L2 200Z" stroke="#C2410C" fill="none" stroke-width="1.5"/>${cells}</svg>`;
}
const deg = (lon: number) => `${Math.trunc(lon % 30)}°${pad(Math.trunc((lon % 1) * 60))}′`;
const dateLabel = (ms: number, tz: string) => { const f = localFields(tz, ms); return `${f.day} ${monthShort(lang, f.month)} ${f.year}`; };

function chartReport(b: K.Birth, name: string, place: PlaceInfo): string {
  const c = K.calculateChart(b), bp = K.birthPanchang(c), moon = K.moonOf(c.positions[1]);
  const naks = a.nakshatra as unknown as string[], tithis = a.tithi as unknown as string[], yogs = a.yog as unknown as string[], kar = a.karna as unknown as string[];
  const rows = K.BODIES.map((id) => `<tr><td>${esc(t.planets[id])}${c.retrograde[id] && id < 7 ? ` <sup>${esc(t.retro)}</sup>` : ''}</td><td>${esc(t.rashi[c.rashi[id]])}</td><td>${deg(c.positions[id])}</td><td>${esc(naks[c.nakshatra[id]])} ${c.pada[id]}</td><td>${c.house[id]}</td></tr>`).join('');
  const navHouse = c.navamsa.map((n) => (n - c.navamsaLagna + 12) % 12 + 1);
  const periods = K.dashaPeriods(c.positions[1], c.millis), now = Date.now();
  const current = periods.find((p) => now >= p.start && now < p.end) ?? periods[0], subs = K.subPeriods(current), sub = subs.find((p) => now >= p.start && now < p.end);
  const chip = (k: string, v: string) => `<div class="card pad kv"><span class="mut small">${esc(k)}</span><b>${esc(v)}</b></div>`;
  return `<h2>${name ? esc(name) + ' · ' : ''}${esc(t.kundli)}</h2><p class="mut">${dateLabel(c.millis, b.tz)} · ${pad(b.hour)}:${pad(b.minute)} · ${esc(placeName(place))}</p>
  <div class="kvs">${chip(t.lagna, t.rashi[c.lagna])}${chip(t.moonSign, t.rashi[moon.rashi])}${chip(t.nakshatra, `${naks[moon.nakshatra]} · ${t.pada} ${moon.pada}`)}${chip(t.sunSign, t.rashi[c.rashi[0]])}</div>
  <div class="two"><div class="card pad"><h3>${esc(t.chartLagna)}</h3>${chartSvg(c.lagna, c.house, c.retrograde)}</div><div class="card pad"><h3>${esc(t.chartNavamsa)}</h3>${chartSvg(c.navamsaLagna, navHouse, c.retrograde)}</div></div>
  <div class="card pad sec"><h3>${esc(t.planet)}</h3><div class="tbl"><table><thead><tr><th>${esc(t.planet)}</th><th>${esc(t.sign)}</th><th>${esc(t.degree)}</th><th>${esc(t.nakshatra)}</th><th>${esc(t.house)}</th></tr></thead><tbody>
  <tr><td>${esc(t.ascendant)}</td><td>${esc(t.rashi[c.lagna])}</td><td>${deg(c.ascendant)}</td><td>${esc(naks[S_nak(c.ascendant)])}</td><td>1</td></tr>${rows}</tbody></table></div></div>
  <div class="card pad sec"><h3>${esc(t.birthPanchang)}</h3><div class="kvs">${chip(t.tithi, `${bp.shukla ? t.shukla : t.krishna} ${tithis[bp.tithi]}`)}${chip(t.nakshatra, naks[bp.nakshatra])}${chip(t.yoga, yogs[bp.yoga])}${chip(t.karana, kar[bp.karana])}</div></div>
  <div class="card pad sec"><h3>${esc(t.dasha)}</h3><p class="mut small">${esc(t.antar)}: <b>${esc(t.planets[current.lord])} – ${esc(sub ? t.planets[sub.lord] : '')}</b> (${esc(t.till)} ${sub ? dateLabel(sub.end, b.tz) : ''})</p>
  <div class="tbl"><table><thead><tr><th>${esc(t.maha)}</th><th></th><th></th></tr></thead><tbody>${periods.map((p) => `<tr${p === current ? ' class="cur"' : ''}><td>${esc(t.planets[p.lord])}</td><td>${dateLabel(p.start, b.tz)}</td><td>${dateLabel(p.end, b.tz)}</td></tr>`).join('')}</tbody></table></div></div>
  ${extrasReport(b, c, place)}${printBtn()}${appBox()}`;
}

// The sections that follow the charts in the app's Kundli PDF: birth details, calendar, the Sun, end times, attributes and dasha balance.
function extrasReport(b: K.Birth, c: K.Chart, place: PlaceInfo): string {
  const n = KUNDLI_NAMES[lang] as Record<string, string | string[]>, str = (k: string) => n[k] as string, arr = (k: string) => n[k] as string[];
  const heads = EXTRA_HEADS[lang], x = K.birthExtras(b, c, lang === 'gu' || (place.country === 'India' && (place.state ?? '').trim() === 'Gujarat'));
  const tz = b.tz, ui_ = ui(lang);
  const moon = K.moonOf(c.positions[1]), naks = a.nakshatra as unknown as string[], signs = t.rashi;
  const clock = (ms: number | null) => (ms === null ? null : fmtTime(ms, tz));
  const stamp = (ms: number | null) => (ms === null ? null : `${dateLabel(ms, tz)}, ${fmtTime(ms, tz)}`);
  const hm = (min: number) => `${Math.trunc(min / 60)}:${pad(Math.trunc(min % 60))}`;
  const dm = (v: number) => { const m = Math.trunc(Math.abs(v) * 60); return `${Math.trunc(m / 60)}° ${pad(m % 60)}′`; };
  const span = (years: number) => { const months = Math.trunc(years * 12), days = Math.trunc((years * 12 - months) * 30); return str('pdf_ymd').replace('%1$d', String(Math.trunc(months / 12))).replace('%2$d', String(months % 12)).replace('%3$d', String(days)); };
  const ghati = x.sinceSunrise === null ? null : (() => { const total = x.sinceSunrise / 24; return `${Math.trunc(total)} : ${pad(Math.trunc((total - Math.trunc(total)) * 60))}`; })();
  const angula = Math.trunc(x.palabha), vyangula = Math.trunc((x.palabha - angula) * 60);
  type Row = [string, string | null];
  const table = (title: string, rows: Row[]) => {
    const shown = rows.filter((r): r is [string, string] => !!r[1]);
    return shown.length ? `<div class="card pad sec"><h3>${esc(title)}</h3><div class="tbl"><table><tbody>${shown.map(([k, v]) => `<tr><td>${esc(k)}</td><td><b>${esc(v)}</b></td></tr>`).join('')}</tbody></table></div></div>` : '';
  };
  const month = x.lunarMonth > 0 ? lunarMonthName(lang, x.lunarMonth) + (x.adhikMonth ? ` (${ui_.adhik})` : '') : null;
  return [
    table(heads.birth, [[str('pdf_day_night'), x.isDay === null ? null : str(x.isDay ? 'pdf_day_birth' : 'pdf_night_birth')], [str('pdf_palabha'), `${angula} / ${vyangula}`],
      [str('pdf_ghati'), ghati], [str('pdf_sunrise'), clock(x.sunrise)], [str('pdf_sunset'), clock(x.sunset)]]),
    table(heads.calendar, [[str('pdf_vikram'), x.vikram > 0 ? String(x.vikram) : null], [str('pdf_shaka'), x.shaka > 0 ? String(x.shaka) : null],
      [str('pdf_samvatsara'), arr('pdf_samvatsara_names')[x.samvatsara]], [str('pdf_ayana'), str(x.uttarayana ? 'pdf_uttarayana' : 'pdf_dakshinayana')],
      [str('pdf_ritu'), arr('pdf_ritu_names')[x.ritu]], [str('pdf_month'), month]]),
    table(heads.sun, [[str('pdf_sankranti'), signs[x.sunSign]], [str('pdf_sun_degrees'), dm(x.sunDegree)], [str('pdf_sankranti_date'), stamp(x.sankranti)],
      [str('pdf_ishtakaal'), x.sinceSunrise === null ? null : hm(x.sinceSunrise)]]),
    table(heads.ends, [[str('pdf_tithi_ends'), stamp(x.tithiEnd)], [str('pdf_nakshatra_ends'), stamp(x.nakshatraEnd)], [str('pdf_yoga_ends'), stamp(x.yogaEnd)],
      [str('pdf_next_yoga'), (a.yog as unknown as string[])[x.nextYoga]]]),
    table(heads.attrs, [[str('pdf_charan'), `${naks[moon.nakshatra]} · ${t.pada} ${x.charan}`], [str('pdf_varna'), arr('pdf_varna_names')[K.RASHI_VARNA[moon.rashi]]],
      [str('pdf_vashya'), arr('pdf_vashya_names')[moon.vashya]], [str('pdf_yoni'), arr('pdf_yoni_names')[K.NAK_YONI[moon.nakshatra]]],
      [str('pdf_gana'), arr('pdf_gana_names')[K.NAK_GANA[moon.nakshatra]]], [str('pdf_nadi'), arr('pdf_nadi_names')[K.NADI_CYCLE[moon.nakshatra % 6]]],
      [str('pdf_syllable'), arr('pdf_syllables')[x.syllable]]]),
    table(heads.balance, [[str('pdf_mahadasha'), t.planets[x.dashaLord]], [str('pdf_served'), span(x.dashaServed * x.dashaYears)], [str('pdf_left'), span((1 - x.dashaServed) * x.dashaYears)]]),
  ].join('');
}
/** Browsers turn the page into a PDF from the print dialog; the print style leaves only the report. */
const printBtn = () => `<p class="sec noprint"><button class="btn" type="button" data-print>${esc(EXTRA_HEADS[lang].print)}</button></p>`;
const S_nak = (lon: number) => Math.floor(((lon % 360) + 360) % 360 * 27 / 360) % 27;
const appBox = () => `<a class="card tilecard sec" href="${playLink('kundli', lang)}" rel="noopener"><span class="tile"><img src="${BASE}/icons/kundli-chart.svg" width="24" height="24" alt=""></span><b>${esc(t.appH)}</b><span class="mut small">${esc(t.appP)}</span></a>`;

function matchReport(g: K.Birth, b: K.Birth): string {
  const gc = K.calculateChart(g), bc = K.calculateChart(b), gm = K.moonOf(gc.positions[1]), bm = K.moonOf(bc.positions[1]), r = K.match(gm, bm);
  const naks = a.nakshatra as unknown as string[];
  const rows = K.KOOTAS.map((_, i) => `<tr><td>${esc(t.kootas[i])}</td><td>${r.points[i]}</td><td>${K.KOOTA_MAX[i]}</td></tr>`).join('');
  const side = (title: string, m: K.Moon) => `<div class="card pad kv"><span class="mut small">${esc(title)}</span><b>${esc(t.rashi[m.rashi])} · ${esc(naks[m.nakshatra])} ${m.pada}</b></div>`;
  const dosha = [r.nadiDosha ? t.nadiDosha : '', r.bhakootDosha ? t.bhakootDosha : ''].filter(Boolean).map((x) => `<p class="chip bad">${esc(x)}</p>`).join(' ');
  return `<h2>${esc(t.tabMatch)}</h2><div class="kvs">${side(t.groom, gm)}${side(t.bride, bm)}</div>
  <div class="card pad sec score q-${r.verdict}"><div class="big">${r.total}<small> ${esc(t.outOf)}</small></div><b>${esc(t.verdict[r.verdict])}</b>${dosha}</div>
  <div class="card pad sec"><div class="tbl"><table><thead><tr><th></th><th>${esc(t.points)}</th><th>${esc(t.max)}</th></tr></thead><tbody>${rows}<tr class="tot"><td>${esc(t.score)}</td><td>${r.total}</td><td>36</td></tr></tbody></table></div></div>${appBox()}`;
}

function kundliPage() {
  let place = savedPlace(); void place;
  root.innerHTML = `<div class="tabs" role="tablist"><button type="button" role="tab" class="on" data-tab="chart">${esc(t.tabChart)}</button><button type="button" role="tab" data-tab="match">${esc(t.tabMatch)}</button></div>
  <div class="card pad tool" id="k-chart"><div id="k-one"></div><button class="btn" type="button" id="k-go">${esc(t.generate)}</button></div>
  <div class="card pad tool" id="k-match" hidden><div class="two"><div id="k-g"></div><div id="k-b"></div></div><button class="btn" type="button" id="k-mgo">${esc(t.matchBtn)}</button></div>
  <div id="k-out" class="sec" aria-live="polite"></div>`;
  const one = personForm($('#k-one'), t.kundli, true), groom = personForm($('#k-g'), t.groom, false), bride = personForm($('#k-b'), t.bride, false);
  const out = $('#k-out');
  out.addEventListener('click', (e) => { if ((e.target as HTMLElement).closest('[data-print]')) { out.dataset.title = `${a.app_name} · ${EXTRA_HEADS[lang].printTitle}`; document.title = out.dataset.title; window.print(); } });
  root.querySelectorAll<HTMLButtonElement>('.tabs button').forEach((b) => b.addEventListener('click', () => {
    root.querySelectorAll('.tabs button').forEach((x) => x.classList.toggle('on', x === b));
    $('#k-chart').hidden = b.dataset.tab !== 'chart'; $('#k-match').hidden = b.dataset.tab !== 'match'; out.innerHTML = '';
  }));
  let onePlace: PlaceInfo | null = null;
  $('#k-go').addEventListener('click', () => {
    const b = one(); if (!b) return;
    onePlace = { name: $<HTMLInputElement>('#k-one [data-k=place] input').value, tz: b.tz, lat: b.lat, lon: b.lon };
    out.innerHTML = chartReport(b, $<HTMLInputElement>('#k-one [data-k=name]').value.trim(), onePlace);
    out.scrollIntoView({ behavior: 'smooth' });
  });
  $('#k-mgo').addEventListener('click', () => { const g = groom(), b = bride(); if (!g || !b) return; out.innerHTML = matchReport(g, b); out.scrollIntoView({ behavior: 'smooth' }); });
}


// ---- Shraddha Tithi Finder --------------------------------------------------------------------------------------
function shraddhaPage() {
  const w = SHRADDHA[lang];
  let place = savedPlace();
  root.innerHTML = `<div class="card pad tool"><div class="frm">
    <label>${esc(w.dod)}<input type="date" id="s-date" max="${toYmd(new Date())}"></label>
    <label>${esc(w.tod)}<input type="time" id="s-time"><span class="mut small">${esc(w.todHint)}</span></label>
    <label class="wide">${esc(w.place)}<span id="s-place" class="plc"></span></label></div>
    <div id="s-tithi" class="sec" hidden></div>
    <label class="chk"><input type="checkbox" id="s-unknown"> ${esc(w.noTithi)}</label>
    <label class="chk"><input type="checkbox" id="s-husband"> ${esc(w.beforeHusband)}</label>
    <label class="chk"><input type="checkbox" id="s-untimely"> ${esc(w.untimely)}</label>
    <label class="chk"><input type="checkbox" id="s-vaishnava"> ${esc(w.vaishnava)}</label>
    <button class="btn" type="button" id="s-go">${esc(w.find)}</button><p class="mut small" id="s-note">${esc(w.private)}</p></div>
    <div id="k-out" class="sec" aria-live="polite"></div>`;
  const placeHost = document.createElement('span'); $('#s-place').replaceWith(placeHost);
  picker(placeHost, place, (p) => { place = p; refreshTithis(); });
  window.addEventListener('ap-place', (e) => { place = (e as CustomEvent<PlaceInfo>).detail; refreshTithis(); });
  const tithiName = (i: number) => `${i < 15 ? t.shukla : t.krishna} ${(a.tithi as unknown as string[])[i]}`;
  const dateOf = () => $<HTMLInputElement>('#s-date').value;
  const timeOf = () => $<HTMLInputElement>('#s-time').value;
  /** Without a time, the tithis running on that date are offered; the first is the one at sunrise. */
  function refreshTithis() {
    const box = $('#s-tithi'), date = dateOf();
    if (!date || timeOf() || $<HTMLInputElement>('#s-unknown').checked) { box.hidden = true; box.innerHTML = ''; return; }
    const [y, m, d] = parts(date), list = H.tithisOnDate(zonedLocalToEpoch(place.tz, y, m, d, 12), place.tz);
    box.hidden = false;
    box.innerHTML = `<div class="mut small">${esc(w.pickTithi)}</div>${list.map((x, i) => `<label class="chk"><input type="radio" name="s-t" value="${x.tithi}"${i === 0 ? ' checked' : ''}> ${esc(tithiName(x.tithi))}</label>`).join('')}`;
  }
  ['#s-date', '#s-time'].forEach((id) => $(id).addEventListener('input', refreshTithis));
  $('#s-unknown').addEventListener('change', refreshTithis);
  const range = (s: { start: number; end: number }) => `${fmtTime(s.start, place.tz)} – ${fmtTime(s.end, place.tz)}`;
  const dayLabel = (ms: number) => { const f = localFields(place.tz, ms); return `${weekdayName(lang, f.weekday)}, ${f.day} ${monthShort(lang, f.month)} ${f.year}`; };
  const stamp = (ms: number) => { const f = localFields(place.tz, ms); return `${f.day} ${monthShort(lang, f.month)}, ${fmtTime(ms, place.tz)}`; };
  $('#s-go').addEventListener('click', () => {
    const note = $('#s-note'), out = $('#k-out');
    note.textContent = w.private;
    if (!dateOf()) { note.textContent = w.needDate; return; }
    const [y, m, d] = parts(dateOf()), noon = zonedLocalToEpoch(place.tz, y, m, d, 12);
    const unknown = $<HTMLInputElement>('#s-unknown').checked, time = timeOf();
    let death: H.DeathTithi | null = null, deathMillis = noon;
    if (!unknown) {
      if (time) { const [hh, mm] = time.split(':').map(Number); deathMillis = zonedLocalToEpoch(place.tz, y, m, d, hh, mm); death = H.deathTithi(deathMillis); }
      else { const pick = root.querySelector<HTMLInputElement>('input[name=s-t]:checked'); death = H.deathTithiOnDate(pick ? +pick.value : H.tithisOnDate(noon, place.tz)[0].tithi, noon); }
    }
    const rules: H.ShraddhaRules = { death, deathMillis, beforeHusband: $<HTMLInputElement>('#s-husband').checked, untimely: $<HTMLInputElement>('#s-untimely').checked, vaishnava: $<HTMLInputElement>('#s-vaishnava').checked };
    const from = H.civilDay(Date.now(), place.tz).start;
    const dates = H.shraddhaDates(rules, from, from + 3 * 366 * DAY, place.lat, place.lon, place.tz);
    const header = death ? `<p><b>${esc(w.deathOn)}:</b> ${esc(tithiName(death.tithi))} · ${esc(lunarMonthName(lang, (death.monthSign + 3) % 12 + 1))}${death.adhik ? ` (${esc(w.adhik)})` : ''}</p>` : `<p class="mut">${esc(w.sarvapitri)}</p>`;
    const rows = dates.map((x) => `<div class="card pad sec"><div class="eyebrow">${esc(x.kind === 'annual' ? w.annual : w.mahalaya)}</div><h3>${esc(dayLabel(x.day))}</h3>
      <div class="kvs"><div class="card pad kv"><span class="mut small">${esc(tithiName(x.tithi))} · ${esc(w.whenTithi)}</span><b>${esc(stamp(x.tithiSpan.start))} – ${esc(stamp(x.tithiSpan.end))}</b></div>
      <div class="card pad kv"><span class="mut small">${esc(w.aparahna)}</span><b>${esc(range(x.aparahna))}</b></div>
      <div class="card pad kv"><span class="mut small">${esc(w.kutapa)}</span><b>${esc(range(x.kutapa))}</b></div>
      <div class="card pad kv"><span class="mut small">${esc(w.rohina)}</span><b>${esc(range(x.rohina))}</b></div></div>
      <p class="mut small">${esc(w.rules[x.rule])}</p></div>`).join('');
    out.innerHTML = `<h2>${esc(w.upcoming)}</h2>${header}${rows || `<p class="mut">${esc(w.none)}</p>`}<p class="mut small">${esc(w.note)} ${esc(w.noteFirstYear)}</p>
      <p class="sec noprint"><button class="btn" type="button" data-print>${esc(w.print)}</button></p>`;
    out.scrollIntoView({ behavior: 'smooth' });
  });
  const out = $('#k-out');
  out.addEventListener('click', (e) => { if ((e.target as HTMLElement).closest('[data-print]')) { out.dataset.title = `${a.app_name} · ${w.title}`; document.title = out.dataset.title; window.print(); } });
}

if (cfg.page === 'muhurat') muhuratPage(); else if (cfg.page === 'shraddha') shraddhaPage(); else kundliPage();
