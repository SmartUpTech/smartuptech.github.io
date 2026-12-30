// Dev tool: compares the TypeScript engine with the ORIGINAL panchang.js of the Android app (the engine the app's golden
// files were recorded from). Day start is 06:00 local (latitude 89.9 makes the engine fall back to it), so the first
// element of each list must agree. Run: TZ=Asia/Kolkata node --experimental-strip-types tests/parity.mjs Asia/Kolkata
import { createRequire } from 'node:module';
import { calculatePanchang } from '../src/engine/panchang.ts';
const require = createRequire(import.meta.url);
const oracle = require(process.env.ORACLE_DIR + '/panchang_oracle.js');
oracle.load(process.env.ORACLE_DIR + '/panchang.original.js');
const zone = process.argv[2];
let seed = 12345; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const N = Number(process.argv[3] || 200);
let bad = 0, checked = 0, maxMs = 0;
for (let i = 0; i < N; i++) {
  const y = i < 20 ? 2026 + (i % 3) : 1901 + Math.floor(rnd() * 199), m0 = Math.floor(rnd() * 12), d = 1 + Math.floor(rnd() * 28);
  const o = JSON.parse(oracle.dayJson(null, y, m0, d));
  const mine = calculatePanchang(y, m0 + 1, d, zone, 89.9, 0);
  const pairs = [['tithi', mine.tithis[0]], ['nakshatra', mine.nakshatras[0]], ['yoga', mine.yogas[0]], ['karna', mine.karanas[0]]];
  for (const [k, e] of pairs) {
    const ref = o[k]; checked++;
    const re = Date.parse(ref.end);
    const diff = Math.abs(re - e.end);
    maxMs = Math.max(maxMs, diff);
    if (ref.name !== e.name || diff > 1500) { bad++; if (bad < 8) console.log('MISMATCH', y, m0 + 1, d, k, ref.name, e.name, new Date(re).toISOString(), new Date(e.end).toISOString()); }
  }
}
console.log(zone, 'checked', checked, 'mismatches', bad, 'max end diff ms', maxMs);
