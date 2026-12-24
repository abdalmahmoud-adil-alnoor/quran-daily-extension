import test from "node:test";
import assert from "node:assert/strict";
import { dayNumber, indexForDate, entryForDate, entryForOffset, dateKey, msUntilNextTime } from "../src/rotation.js";

const pool = ["a", "b", "c", "d"];

test("same date always selects the same entry", () => {
  const morning = new Date(2026, 11, 21, 6, 0);
  const evening = new Date(2026, 11, 21, 23, 59);
  assert.equal(entryForDate(morning, pool), entryForDate(evening, pool));
  assert.equal(dayNumber(morning), dayNumber(evening));
});

test("consecutive days advance by one and wrap around", () => {
  const start = new Date(2026, 0, 1);
  const seen = [0, 1, 2, 3, 4].map((offset) => entryForOffset(start, pool, offset));
  assert.equal(new Set(seen.slice(0, 4)).size, 4);
  assert.equal(seen[4], seen[0]);
});

test("index is always inside the pool, including before the epoch", () => {
  for (const date of [new Date(1960, 5, 15), new Date(1970, 0, 1), new Date(2026, 11, 21), new Date(2100, 2, 1)]) {
    const index = indexForDate(date, 14);
    assert.ok(index >= 0 && index < 14, `index ${index} out of range`);
  }
});

test("a full cycle visits every entry exactly once", () => {
  const start = new Date(2026, 3, 10);
  const visited = new Set();
  for (let i = 0; i < 14; i += 1) visited.add(indexForDate(new Date(2026, 3, 10 + i), 14));
  assert.equal(visited.size, 14);
  assert.ok(start instanceof Date);
});

test("invalid inputs throw instead of guessing", () => {
  assert.throws(() => entryForDate(new Date(), []), RangeError);
  assert.throws(() => indexForDate(new Date(), 0), RangeError);
  assert.throws(() => dayNumber(new Date("not a date")), TypeError);
  assert.throws(() => msUntilNextTime(new Date(), "25:00"), RangeError);
});

test("dateKey formats with zero padding", () => {
  assert.equal(dateKey(new Date(2026, 0, 5)), "2026-01-05");
});

test("msUntilNextTime rolls to tomorrow after the time has passed", () => {
  const now = new Date(2026, 11, 21, 9, 0, 0);
  assert.equal(msUntilNextTime(now, "10:30"), 90 * 60 * 1000);
  assert.equal(msUntilNextTime(now, "08:00"), 23 * 60 * 60 * 1000);
  assert.equal(msUntilNextTime(now, "09:00"), 24 * 60 * 60 * 1000);
});
