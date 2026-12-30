// Runs in the browser: saved city, search, live "right now" parts, and re-rendering a page for another city or date.
import { LANGS } from '../lib/langs.ts';
import type { Lang } from '../lib/langs.ts';
import { appStrings, ui } from '../lib/i18n.ts';
import { dayHtml, monthHtml, placeToday } from '../lib/context.ts';
import type { PlaceInfo } from '../lib/render.ts';
import { cityHref, dayHref, dynamicHref, DATED_CITIES, WINDOW_AFTER, WINDOW_BEFORE, href } from '../lib/routes.ts';
import { addYmd } from '../lib/render.ts';
import { dayWords } from '../lib/dayWords.ts';
import { loadNames } from '../lib/festivalData.ts';
import { festivalSlug } from '../lib/festivals.ts';
import { muhuratBlock } from '../lib/muhuratView.ts';
import { esc, parseYmd, ymd } from '../lib/format.ts';

interface Cfg { lang: Lang; base: string; page?: string; mode?: string; place?: PlaceInfo; date?: string; year?: number; month?: number }
const cfg: Cfg = JSON.parse(document.getElementById('ap-config')!.textContent || '{}');
const lang = cfg.lang, u = ui(lang), a = appStrings(lang), BASE = cfg.base;
const $ = <T extends HTMLElement>(s: string) => document.querySelector<T>(s);
const root = $('#app-root');
const KEY = 'ap_place_v1';

const DEFAULT: PlaceInfo = { slug: 'new-delhi', name: 'New Delhi', displayName: undefined, state: 'Delhi', country: 'India', lat: 28.6358, lon: 77.2245, tz: 'Asia/Kolkata', rank: 0 };
interface TopCity { slug: string; name: Record<Lang, string>; state: string; country: string; lat: number; lon: number; tz: string }
let tops: TopCity[] | null = null;
async function topCities(): Promise<TopCity[]> { return (tops ??= await (await fetch(`${BASE}/data/topcities.json`)).json()); }
const asPlace = (c: TopCity, rank: number): PlaceInfo => ({ slug: c.slug, name: c.name.en, displayName: c.name[lang], state: c.state, country: c.country, lat: c.lat, lon: c.lon, tz: c.tz, rank });

function saved(): PlaceInfo | null { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { return null; } }
function save(p: PlaceInfo) { try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* private mode */ } }
function setPill(p: PlaceInfo) { const el = $('#city-name'); if (el) el.textContent = p.displayName ?? p.name; }

async function placeFromQuery(): Promise<PlaceInfo | null> {
  const c = new URLSearchParams(location.search).get('c');
  if (!c) return null;
  if (!c.includes('~')) { const t = await topCities(); const i = t.findIndex((x) => x.slug === c); return i >= 0 ? asPlace(t[i], i) : null; }
  const [name, state, country, lat, lon, tz] = c.split('~');
  return { name, state, country, lat: Number(lat), lon: Number(lon), tz };
}
function urlFor(p: PlaceInfo, date: string): string {
  const today = placeToday(p.tz);
  if (p.slug && (p.rank ?? 99) < DATED_CITIES && date >= addYmd(today, -WINDOW_BEFORE) && date <= addYmd(today, WINDOW_AFTER)) {
    const { year, month, day } = parseYmd(date); return dayHref(lang, p.slug, year, month, day);
  }
  return dynamicHref(lang, p, date);
}

// ---- page rendering ---------------------------------------------------------------------------------------------
let current: { place: PlaceInfo; date: string } | null = null;
async function renderDayPage(place: PlaceInfo, date: string) {
  if (!root) return;
  const { html } = await dayHtml(lang, place, date);
  root.innerHTML = html; current = { place, date };
  setPill(place); bindDay(); live();
}
async function renderMonthPage(place: PlaceInfo, year: number, month: number) {
  const holder = $('#month-root'); if (!holder) return;
  const { html } = await monthHtml(lang, place, year, month);
  holder.innerHTML = html; setPill(place);
  const sub = $('#month-place'); if (sub) sub.textContent = place.displayName ?? place.name;
}
function bindDay() {
  $<HTMLInputElement>('[data-pick]')?.addEventListener('change', (e) => {
    const v = (e.target as HTMLInputElement).value; if (v && current) location.href = urlFor(current.place, v);
  });
  $('[data-share]')?.addEventListener('click', async () => {
    const data = { title: document.title, url: location.href };
    try { if (navigator.share) await navigator.share(data); else { await navigator.clipboard.writeText(location.href); toast(u.shared); } } catch { /* cancelled */ }
  });
}
function toast(msg: string) {
  const t = document.createElement('div'); t.textContent = msg; t.setAttribute('role', 'status');
  t.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#2A1B14;color:#fff;padding:10px 18px;border-radius:20px;z-index:99;font-size:14px';
  document.body.append(t); setTimeout(() => t.remove(), 2200);
}

// ---- live parts (only when the page shows the place's today) ----------------------------------------------------
let liveTimer: number | undefined;
function live() {
  if (liveTimer) clearInterval(liveTimer);
  if (!current) return;
  const tick = () => {
    if (!current || current.date !== placeToday(current.place.tz)) { $('[data-now]')?.setAttribute('hidden', ''); return; }
    const now = Date.now();
    const rows = [...document.querySelectorAll<HTMLElement>('.chog .trow')];
    let cur: HTMLElement | null = null, next: HTMLElement | null = null;
    rows.forEach((r) => r.classList.remove('cur'));
    for (let i = 0; i < rows.length; i++) { if (now >= +rows[i].dataset.s! && now < +rows[i].dataset.e!) { cur = rows[i]; next = rows[i + 1] ?? null; } }
    const strip = $('[data-now]');
    if (cur && strip) {
      cur.classList.add('cur');
      const name = cur.querySelector('span')!.textContent!.trim(), tag = cur.querySelector('em')!.textContent!;
      const left = Math.max(1, Math.round((+cur.dataset.e! - now) / 60000));
      $('[data-now-chog]')!.innerHTML = `${esc(a.choghadiya)} <b style="font-weight:500">${esc(name)}</b> <span class="chip ${cur.classList.contains('q-good') ? 'good' : cur.classList.contains('q-avoid') ? 'bad' : ''}" style="padding:2px 10px">${esc(tag)}</span> · ${left} ${u.minLeft}`;
      const nn = next?.querySelector('span')?.textContent?.trim();
      $('[data-now-next]')!.textContent = nn ? `${u.nextUp}: ${nn}` : '';
      strip.removeAttribute('hidden');
    }
    const bar = $('.daybar'), pin = $('.nowpin');
    if (bar && pin) { const t0 = +bar.getAttribute('data-t0')!, t1 = +bar.getAttribute('data-t1')!; if (now >= t0 && now <= t1) { pin.removeAttribute('hidden'); (pin as HTMLElement).style.left = `${((now - t0) / (t1 - t0)) * 100}%`; } }
    document.querySelectorAll<SVGElement>('[data-arc]').forEach((arc) => {
      const from = +arc.getAttribute('data-from')!, to = +arc.getAttribute('data-to')!, dot = arc.querySelector('[data-dot]') as SVGElement;
      const st = arc.parentElement!.querySelector('[data-status]'), moon = arc.getAttribute('data-arc') === 'moon', dw = dayWords(lang);
      if (now < from) { dot.setAttribute('display', 'none'); st && (st.textContent = moon ? dw.moonNot : u.sunNotRisen); }
      else if (now > to) { dot.setAttribute('display', 'none'); st && (st.textContent = moon ? dw.moonSet : u.sunHasSet); }
      else { const th = Math.PI * ((now - from) / (to - from)); dot.setAttribute('cx', String(180 - 160 * Math.cos(th))); dot.setAttribute('cy', String(90 - 80 * Math.sin(th))); dot.removeAttribute('display'); st && (st.textContent = ''); }
    });
  };
  tick(); liveTimer = window.setInterval(tick, 30000);
}

// ---- search -----------------------------------------------------------------------------------------------------
const norm = (s: string) => s.normalize('NFKD').replace(/[^\x00-\x7f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
const results = $('#results'), input = $<HTMLInputElement>('#q');
let countries: Record<number, string> | null = null;
async function countryName(id: number) { countries ??= Object.fromEntries((await (await fetch(`${BASE}/data/places/countries.json`)).json() as [number, string][])); return countries![id] ?? ''; }
let zones: string[] | null = null;
async function zoneName(i: number) { zones ??= await (await fetch(`${BASE}/data/places/timezones.json`)).json(); return zones![i]; }

async function search(raw: string) {
  const q = raw.trim(); if (!results) return;
  if (q.length < 2) { results.hidden = true; return; }
  const nq = norm(q), lq = q.toLowerCase();
  const parts: string[] = [];
  const top = (await topCities()).map((c, i) => ({ c, i })).filter(({ c }) => Object.values(c.name).some((n) => n.toLowerCase().startsWith(lq))).slice(0, 4);
  const cityRows: string[] = top.map(({ c, i }) => `<button type="button" data-top="${i}"><span>${esc(c.name[lang])}</span><span class="mut">${esc(c.state)}</span></button>`);
  if (nq.length >= 2) {
    try {
      const rows: [string, number, string, number, number, number][] = await (await fetch(`${BASE}/data/search/${nq.slice(0, 2)}.json`)).json();
      const hit = rows.filter((r) => norm(r[0]).startsWith(nq)).slice(0, 40);
      hit.sort((x, y) => (x[1] === 101 ? -1 : 0) - (y[1] === 101 ? -1 : 0));
      for (const r of hit.slice(0, 8)) {
        const country = await countryName(r[1]);
        cityRows.push(`<button type="button" data-city='${esc(JSON.stringify([r[0], r[2], country, r[3], r[4], r[5]]))}'><span>${esc(r[0])}</span><span class="mut">${esc([r[2], country].filter(Boolean).join(', '))}</span></button>`);
      }
    } catch { /* offline: top cities only */ }
  }
  if (cityRows.length) parts.push(`<div class="grp">${u.location}</div>${cityRows.join('')}`);
  const names = await loadNames(lang === 'en' ? 'hi' : lang); // keys are the English names
  const seen = new Set<string>();
  const fest = Object.entries(names).filter(([en, tr]) => (en.toLowerCase().includes(lq) || tr.toLowerCase().includes(lq)) && !seen.has(en) && seen.add(en)).slice(0, 5);
  if (fest.length) parts.push(`<div class="grp">${u.navFestivals}</div>${fest.map(([en, tr]) => `<a href="${href(lang, 'festival/' + festivalSlug(en) + '/')}"><span>${esc(lang === 'en' ? en : tr)}</span></a>`).join('')}`);
  if (!parts.length) parts.push(`<div class="none">${u.noResults}</div>`);
  results.innerHTML = parts.join(''); results.hidden = false;
}
async function choose(p: PlaceInfo) {
  save(p);
  if (cfg.page === 'muhurat' || cfg.page === 'kundli' || cfg.page === 'shraddha') { setPill(p); if (results) results.hidden = true; if (input) input.value = ''; window.dispatchEvent(new CustomEvent('ap-place', { detail: p })); return; }
  const date = current?.date ?? placeToday(p.tz);
  if (cfg.page === 'month') { location.href = href(lang, `calendar/${cfg.year}/${cfg.month}/`); return; }
  if (cfg.page === 'day' || !cfg.page) location.href = p.slug && cfg.mode !== 'dated' && cfg.mode !== 'dynamic' ? cityHref(lang, p.slug) : urlFor(p, date);
  else location.href = p.slug ? cityHref(lang, p.slug) : dynamicHref(lang, p);
}
results?.addEventListener('click', async (e) => {
  const b = (e.target as HTMLElement).closest('button'); if (!b) return;
  if (b.dataset.top) { const t = await topCities(); const i = +b.dataset.top; return choose(asPlace(t[i], i)); }
  if (b.dataset.city) { const [name, state, country, lat, lon, tzi] = JSON.parse(b.dataset.city); return choose({ name, state, country, lat, lon, tz: await zoneName(tzi) }); }
  if (b.dataset.geo) geo();
});
let timer: number | undefined;
input?.addEventListener('input', () => { clearTimeout(timer); timer = window.setTimeout(() => search(input.value), 150); });
input?.addEventListener('focus', () => { if (input.value.length < 2 && results) { results.innerHTML = `<button type="button" data-geo="1"><span>${esc(u.useMyLocation)}</span></button>`; results.hidden = false; } });
document.addEventListener('click', (e) => { if (!(e.target as HTMLElement).closest('.searchbox')) results && (results.hidden = true); });
input?.addEventListener('keydown', (e) => { if (e.key === 'Escape') { results && (results.hidden = true); input.blur(); } });
$('#city-pill')?.addEventListener('click', () => input?.focus());
function geo() {
  navigator.geolocation?.getCurrentPosition((pos) => choose({ name: u.location, lat: +pos.coords.latitude.toFixed(4), lon: +pos.coords.longitude.toFixed(4), tz: Intl.DateTimeFormat().resolvedOptions().timeZone }));
}

// ---- external links open in a new tab, also those drawn by this script ----------------------------------------------
function markExternal(scope: ParentNode) {
  scope.querySelectorAll<HTMLAnchorElement>('a[href]').forEach((a) => {
    const url = new URL(a.getAttribute('href')!, location.href);
    if (url.origin === location.origin && url.pathname.startsWith(BASE + '/')) return;
    if (!/^https?:$/.test(url.protocol)) return;
    a.target = '_blank'; a.rel = 'noopener noreferrer';
  });
}
markExternal(document);
new MutationObserver(() => markExternal(document)).observe(document.body, { childList: true, subtree: true });

// ---- start ------------------------------------------------------------------------------------------------------
(async () => {
  const s = saved();
  if (cfg.page === 'day') {
    const staticPlace = cfg.place!;
    if (cfg.mode === 'home') {
      const p = s ?? staticPlace, today = placeToday(p.tz);
      setPill(p);
      if (p.name !== staticPlace.name || p.lat !== staticPlace.lat || today !== cfg.date) await renderDayPage(p, today);
      else { current = { place: p, date: cfg.date! }; bindDay(); live(); }
    } else if (cfg.mode === 'dynamic') {
      const p = (await placeFromQuery()) ?? s ?? staticPlace;
      const d = new URLSearchParams(location.search).get('d') || placeToday(p.tz);
      await renderDayPage(p, d);
    } else if (cfg.mode === 'city') {
      setPill(staticPlace); const today = placeToday(staticPlace.tz);
      if (today !== cfg.date) await renderDayPage(staticPlace, today); else { current = { place: staticPlace, date: cfg.date! }; bindDay(); live(); }
    } else { setPill(staticPlace); current = { place: staticPlace, date: cfg.date! }; bindDay(); live(); }
  } else if (cfg.page === 'month') {
    const p = s ?? cfg.place!; setPill(p);
    if (p.name !== cfg.place!.name || p.lat !== cfg.place!.lat) await renderMonthPage(p, cfg.year!, cfg.month!);
  } else {
    const p = s ?? cfg.place ?? DEFAULT; setPill(p);
    // A festival page shows its muhurat for the saved city, not the city it was built for.
    const fm = document.querySelector<HTMLElement>('[data-fm]');
    if (fm && s) fm.innerHTML = muhuratBlock(fm.dataset.event!, fm.dataset.dates!.split(','), { lat: p.lat, lon: p.lon, tz: p.tz, name: p.displayName ?? p.name }, lang);
  }
})();
void LANGS; void ymd;
