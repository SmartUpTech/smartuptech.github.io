import type { Festival, NameMap } from './festivals.ts';
import type { Lang } from './langs.ts';
import { BASE } from './langs.ts';

export const YEARS = [2026, 2027, 2028, 2029, 2030];
const cache = new Map<string, Promise<unknown>>();

async function readJson<T>(file: string): Promise<T> {
  if (typeof window === 'undefined') {
    const fs = await import(/* @vite-ignore */ 'node:' + 'fs/promises');
    const path = await import(/* @vite-ignore */ 'node:' + 'path');
    return JSON.parse(await fs.readFile(path.join(process.cwd(), 'public/data/festivals', file), 'utf8')) as T;
  }
  const res = await fetch(`${BASE}/data/festivals/${file}`);
  if (!res.ok) throw new Error('data ' + file);
  return (await res.json()) as T;
}
function once<T>(file: string): Promise<T> {
  let p = cache.get(file) as Promise<T> | undefined;
  if (!p) { p = readJson<T>(file); cache.set(file, p); }
  return p;
}
export const loadYear = (year: number): Promise<Festival[]> => once<Festival[]>(`${year}.json`).catch(() => []);
export const loadNames = async (lang: Lang): Promise<NameMap> => (lang === 'en' ? {} : once<NameMap>(`names.${lang}.json`));

export async function loadRange(fromYear: number, toYear: number): Promise<Festival[]> {
  const all: Festival[] = [];
  for (let y = fromYear; y <= toYear; y++) all.push(...(await loadYear(y)));
  return all;
}
export function groupByDate(list: Festival[]): Map<string, Festival[]> {
  const m = new Map<string, Festival[]>();
  for (const f of list) { const a = m.get(f.d); if (a) a.push(f); else m.set(f.d, [f]); }
  return m;
}
