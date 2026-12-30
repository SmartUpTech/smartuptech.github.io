// Time zone helpers on top of Intl (works in browsers and Node, with the IANA history the browser carries).
const fmtCache = new Map<string, Intl.DateTimeFormat>();

function fmt(zone: string): Intl.DateTimeFormat {
  let f = fmtCache.get(zone);
  if (!f) {
    f = new Intl.DateTimeFormat('en-US', {
      timeZone: zone, hourCycle: 'h23', era: 'short',
      year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric',
    });
    fmtCache.set(zone, f);
  }
  return f;
}

/** Offset of [zone] from UTC at the instant, in milliseconds (like ZoneRules.getOffset). */
export function offsetMs(zone: string, epochMs: number): number {
  const parts = fmt(zone).formatToParts(new Date(epochMs));
  const v: Record<string, string> = {};
  for (const p of parts) v[p.type] = p.value;
  let year = Number(v.year);
  if (v.era === 'BC') year = 1 - year;
  const wall = Date.UTC(2000, Number(v.month) - 1, Number(v.day), Number(v.hour), Number(v.minute), Number(v.second));
  const d = new Date(wall);
  d.setUTCFullYear(year);
  return d.getTime() - Math.floor(epochMs / 1000) * 1000;
}

/** The local fields of an instant in [zone]. */
export function localFields(zone: string, epochMs: number) {
  const off = offsetMs(zone, epochMs);
  const d = new Date(epochMs + off);
  return {
    year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate(),
    hour: d.getUTCHours(), minute: d.getUTCMinutes(), second: d.getUTCSeconds(), weekday: d.getUTCDay(),
  };
}

/** The instant of a local wall-clock time, as ZonedDateTime.ofLocal does: the earlier offset in an overlap, shifted forward in a gap. */
export function zonedLocalToEpoch(zone: string, year: number, month: number, day: number, hour = 0, minute = 0): number {
  const wall = Date.UTC(year, month - 1, day, hour, minute, 0);
  const before = offsetMs(zone, wall - 86400000);
  const after = offsetMs(zone, wall + 86400000);
  const cands = [before, after].filter((o) => offsetMs(zone, wall - o) === o);
  if (cands.length === 0) return wall - before; // gap
  return wall - Math.max(...cands);
}
