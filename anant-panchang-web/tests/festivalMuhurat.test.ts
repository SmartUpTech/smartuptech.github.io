// Festival windows read from the reference Panchang in December 2026 (the app's FestivalWindowsReferenceTest), to within a minute,
// and Ekadashi Parana windows to within two minutes (ParanaReferenceTest).
import test from 'node:test';
import assert from 'node:assert/strict';
import { festivalMuhurat } from '../src/engine/festivalMuhurat.ts';

const CITIES: Record<string, [number, number]> = {
  Delhi: [28.63556, 77.22444], Pune: [18.51957, 73.85535], Mumbai: [19.07278, 72.8825],
  Kolkata: [22.5625, 88.36278], Chennai: [13.08778, 80.27833], Bengaluru: [12.97167, 77.59361],
};
const IST = 330 * 60_000;
const clock = (ms: number) => { const t = new Date(ms + IST); return t.getUTCHours() * 60 + t.getUTCMinutes(); };
const off = (a: number, b: number) => Math.min(Math.abs(a - b), 1440 - Math.abs(a - b));
const mins = (text: string) => { const [h, m] = text.split(':').map(Number); return h * 60 + m; };

const CASES: [string, string, string, ...string[]][] = [
  ['Delhi', 'Dhanteras', '2026-11-06', '18:02-19:57'], ['Delhi', 'Narak Chaturdashi', '2026-11-08', '05:41-06:38'],
  ['Delhi', 'Lakshmi Puja', '2026-11-08', '17:54-19:50', '23:39-00:31'], ['Delhi', 'Karwa Chauth', '2026-10-29', '17:38-18:56', '20:17-20:17'],
  ['Delhi', 'Sankashti Chaturthi', '2026-10-29', '20:17-20:17'], ['Delhi', 'Govardhan Puja', '2026-11-10', '06:40-08:50'],
  ['Delhi', 'Bhaiya Dooj', '2026-11-11', '13:10-15:20'], ['Delhi', 'Holika Dahan', '2026-03-02', '18:22-20:50'],
  ['Delhi', 'Holika Dahan', '2027-03-21', '18:33-20:55'], ['Pune', 'Holika Dahan', '2027-03-21', '18:46-21:08'],
  ['Pune', 'Holika Dahan', '2026-03-02', '18:41-21:07'], ['Delhi', 'Krishna Janmashtami', '2026-09-04', '23:57-00:43'],
  ['Delhi', 'Maha Shivaratri', '2026-02-15', '00:09-01:01', '18:11-21:23', '21:23-00:35', '00:35-03:47', '03:47-06:59'],
  ['Delhi', 'Ram Navami', '2026-03-26', '11:13-13:41'], ['Delhi', 'Ghatasthapana', '2026-10-11', '06:19-10:12'],
  ['Delhi', 'Dussehra', '2026-10-20', '13:59-14:45', '13:14-15:30'], ['Delhi', 'Sandhi Puja', '2026-10-19', '10:27-11:15'],
  ['Delhi', 'Vasant Panchami', '2026-01-23', '07:13-12:33'], ['Delhi', 'Akshaya Tritiya', '2026-04-19', '10:49-12:20'],
  ['Delhi', 'Nag Panchami', '2026-08-17', '05:51-08:29'], ['Delhi', 'Hartalika Teej', '2026-09-14', '06:05-07:06'],
  ['Delhi', 'Makar Sankranti', '2027-01-14', '07:15-17:46', '07:15-09:00'], ['Delhi', 'Makar Sankranti', '2026-01-14', '15:07-17:45', '15:07-16:52'],
  ['Mumbai', 'Makar Sankranti', '2027-01-14', '07:15-18:21', '07:15-09:06'], ['Chennai', 'Makar Sankranti', '2027-01-14', '06:35-18:01', '06:35-08:29'],
  ['Delhi', 'Govardhan Puja', '2029-11-06', '15:21-17:32'], ['Delhi', 'Govardhan Puja', '2028-10-18', '08:26-08:41'],
  ['Mumbai', 'Govardhan Puja', '2026-11-09', '15:46-18:02'], ['Mumbai', 'Govardhan Puja', '2025-10-22', '06:35-08:54'],
  ['Kolkata', 'Govardhan Puja', '2028-10-18', '14:50-17:09'], ['Mumbai', 'Dhanteras', '2026-11-06', '18:35-20:35'],
  ['Mumbai', 'Narak Chaturdashi', '2026-11-08', '05:45-06:42'], ['Mumbai', 'Lakshmi Puja', '2026-11-08', '18:27-20:27', '23:58-00:47'],
  ['Mumbai', 'Karwa Chauth', '2026-10-29', '18:07-19:22', '21:00-21:00'], ['Mumbai', 'Krishna Janmashtami', '2026-09-04', '00:14-01:01'],
  ['Mumbai', 'Ram Navami', '2026-03-26', '11:31-13:58'], ['Mumbai', 'Ghatasthapana', '2026-10-11', '06:31-10:27'],
  ['Mumbai', 'Dussehra', '2026-10-20', '14:19-15:06', '13:33-15:53'], ['Mumbai', 'Ganesh Chaturthi', '2026-09-14', '11:20-13:48'],
  ['Kolkata', 'Dhanteras', '2026-11-06', '17:28-19:26'], ['Kolkata', 'Narak Chaturdashi', '2026-11-08', '04:45-05:45'],
  ['Kolkata', 'Karwa Chauth', '2026-10-29', '17:01-18:17', '19:47-19:47'], ['Kolkata', 'Govardhan Puja', '2026-11-10', '05:46-08:00'],
  ['Kolkata', 'Krishna Janmashtami', '2026-09-04', '23:13-23:59'], ['Kolkata', 'Ram Navami', '2026-03-26', '10:29-12:56'],
  ['Kolkata', 'Dussehra', '2026-10-20', '13:17-14:03', '12:30-14:49'], ['Kolkata', 'Vasant Panchami', '2026-01-23', '06:18-11:48'],
  ['Chennai', 'Dhanteras', '2026-11-06', '18:14-20:09'], ['Chennai', 'Narak Chaturdashi', '2026-11-08', '05:06-06:05'],
  ['Chennai', 'Karwa Chauth', '2026-10-29', '17:43-18:57', '20:44-20:44'], ['Chennai', 'Krishna Janmashtami', '2026-09-04', '23:45-00:31'],
  ['Chennai', 'Ghatasthapana', '2026-10-11', '05:59-09:57'], ['Chennai', 'Ganesh Chaturthi', '2026-09-14', '10:51-13:18'],
  ['Bengaluru', 'Dhanteras', '2026-11-06', '18:25-20:20'], ['Bengaluru', 'Narak Chaturdashi', '2026-11-08', '05:17-06:15'],
  ['Bengaluru', 'Karwa Chauth', '2026-10-29', '17:54-19:08', '20:55-20:55'], ['Bengaluru', 'Holika Dahan', '2026-03-02', '18:29-20:54'],
];
const ymd = (iso: string) => { const [y, m, d] = iso.split('-').map(Number); return { y, m, d }; };

test('festival windows match the reference Panchang within a minute', () => {
  const failures: string[] = [];
  for (const [city, name, date, ...windows] of CASES) {
    const [lat, lon] = CITIES[city];
    const r = festivalMuhurat(name, ymd(date), lat, lon);
    if (!r) { failures.push(`${city} ${name} ${date}: no result`); continue; }
    windows.forEach((expected, i) => {
      const w = r.windows[i];
      const [a, b] = expected.split('-').map(mins);
      if (!w || off(a, clock(w.start)) > 1 || off(b, clock(w.end)) > 1) failures.push(`${city} ${name} ${date} window ${i + 1}: reference ${expected}, here ${w ? `${clock(w.start)}-${clock(w.end)} min of day` : 'none'}`);
    });
  }
  assert.equal(failures.length, 0, failures.join('\n'));
});

const PARANA: [string, string, string, string, string?][] = [
  ['Pausha Putrada Ekadashi', '2027-01-18', '2027-01-19 13:35', '2027-01-19 15:42'],
  ['Amalaki Ekadashi', '2027-03-18', '2027-03-19 07:12', '2027-03-19 08:52'],
  ['Kamada Ekadashi', '2027-04-17', '2027-04-18 05:53', '2027-04-18 07:42'],
  ['Nirjala Ekadashi', '2027-06-14', '2027-06-15 13:45', '2027-06-15 16:33'],
  ['Jaya Ekadashi', '2028-02-06', '2028-02-07 14:46', '2028-02-07 15:53'],
  ['Mokshada Ekadashi', '2028-11-27', '2028-11-28 08:46', '2028-11-28 09:00'],
  ['Utpanna Ekadashi', '2029-12-01', '2029-12-03 06:01', '2029-12-03 06:40', 'Kolkata'],
];
const stamp = (text: string) => { const [d, t] = text.split(' '); const [y, m, dd] = d.split('-').map(Number); const [h, mi] = t.split(':').map(Number); return Date.UTC(y, m - 1, dd, h, mi) - IST; };

test('Ekadashi parana windows match the reference Panchang within two minutes', () => {
  for (const [name, listed, from, to, city = 'Delhi'] of PARANA) {
    const [lat, lon] = city === 'Delhi' ? [28.6139, 77.209] : [22.5726, 88.3639];
    const r = festivalMuhurat(name, ymd(listed), lat, lon);
    assert.ok(r, name);
    const w = r.windows[0];
    assert.ok(Math.abs(w.start - stamp(from)) <= 120_000 && Math.abs(w.end - stamp(to)) <= 120_000,
      `${name}: reference ${from} to ${to}, here ${new Date(w.start + IST).toISOString()} to ${new Date(w.end + IST).toISOString()}`);
  }
});
