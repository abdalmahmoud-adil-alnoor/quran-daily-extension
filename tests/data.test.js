import test from "node:test";
import assert from "node:assert/strict";
import { SAMPLE_ENTRIES, SAMPLE_NOTICE, referenceLabel, validateEntry } from "../src/data.js";
import { buildPool, DEFAULT_SETTINGS } from "../src/storage.js";

test("sample dataset is non-empty with unique ids and references", () => {
  assert.ok(SAMPLE_ENTRIES.length >= 7);
  assert.equal(new Set(SAMPLE_ENTRIES.map((e) => e.id)).size, SAMPLE_ENTRIES.length);
  assert.equal(new Set(SAMPLE_ENTRIES.map(referenceLabel)).size, SAMPLE_ENTRIES.length);
});

test("every sample entry is a valid reference", () => {
  for (const entry of SAMPLE_ENTRIES) {
    assert.deepEqual(validateEntry(entry), [], referenceLabel(entry));
    assert.match(referenceLabel(entry), /^\S.* \d+:\d+$/);
  }
});

test("sample data carries no verse text and is labelled as sample", () => {
  for (const entry of SAMPLE_ENTRIES) {
    assert.equal(entry.text, undefined, `${entry.id} must not bundle verse text`);
    assert.ok(entry.theme.length > 0);
    assert.ok(entry.reflection.length > 0);
  }
  assert.match(SAMPLE_NOTICE, /Sample data/);
  assert.match(SAMPLE_NOTICE, /not bundled/);
});

test("validateEntry rejects out of range references", () => {
  assert.ok(validateEntry({ surah: 0, ayah: 1, surahName: "X" }).length > 0);
  assert.ok(validateEntry({ surah: 115, ayah: 1, surahName: "X" }).length > 0);
  assert.ok(validateEntry({ surah: 2, ayah: 0, surahName: "X" }).length > 0);
  assert.ok(validateEntry(null).length > 0);
});

test("buildPool only adds custom entries when enabled", () => {
  const custom = [{ id: "custom-1", surah: 1, ayah: 1, surahName: "Al-Fatihah" }];
  assert.equal(buildPool(SAMPLE_ENTRIES, { ...DEFAULT_SETTINGS, customEntries: custom }).length, SAMPLE_ENTRIES.length + 1);
  assert.equal(
    buildPool(SAMPLE_ENTRIES, { ...DEFAULT_SETTINGS, customEntries: custom, includeCustomEntries: false }).length,
    SAMPLE_ENTRIES.length
  );
});
