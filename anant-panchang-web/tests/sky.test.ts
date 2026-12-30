// The engine against the JPL Horizons fixtures the app's EngineAccuracyTest uses (epoch ms; tolerances as in the app).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as S from '../src/engine/sky.ts';
import ref from './jpl_reference.json' with { type: 'json' };

const DAY = 86_400_000;
const worst = (list: number[][], f: (r: number[]) => number) => Math.max(...list.map((r) => Math.abs(f(r) - r[2])));
test('tithi and nakshatra ends are within 10 s of JPL', () => {
  assert.ok(worst(ref.TITHI_ENDS, (r) => S.tithiSpan(r[0], r[1]).end) <= 10_000);
  assert.ok(worst(ref.NAKSHATRA_ENDS, (r) => S.nakshatraSpan(r[0], r[1]).end) <= 10_000);
});
test('new and full moons are within 10 s, Sankrantis within 30 s', () => {
  assert.ok(worst(ref.NEW_MOONS, (r) => S.nextPhase(r[2] - 5 * DAY, false)) <= 10_000);
  assert.ok(worst(ref.FULL_MOONS, (r) => S.nextPhase(r[2] - 5 * DAY, true)) <= 10_000);
  assert.ok(worst(ref.SANKRANTIS, (r) => S.sankranti(r[0], r[2] - 10 * DAY)) <= 30_000);
});
