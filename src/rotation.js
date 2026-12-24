// Deterministic daily rotation.
//
// The same calendar date always selects the same entry, on every device,
// with no network call and no stored state. The index is the number of whole
// days since the Unix epoch for the local calendar date, modulo the number
// of entries. Adding custom entries changes the pool, so it can change which
// entry a given date selects. That is documented behaviour, not a bug.

const MS_PER_DAY = 86_400_000;

export function dayNumber(date) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    throw new TypeError("dayNumber expects a valid Date");
  }
  // Use the local calendar date, converted through UTC so daylight saving
  // shifts can never produce a fractional or skipped day.
  const utcMidnight = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  return Math.floor(utcMidnight / MS_PER_DAY);
}

export function indexForDate(date, poolSize) {
  if (!Number.isInteger(poolSize) || poolSize < 1) {
    throw new RangeError("poolSize must be a positive integer");
  }
  const day = dayNumber(date);
  return ((day % poolSize) + poolSize) % poolSize;
}

export function entryForDate(date, entries) {
  if (!Array.isArray(entries) || entries.length === 0) {
    throw new RangeError("entries must be a non-empty array");
  }
  return entries[indexForDate(date, entries.length)];
}

export function entryForOffset(date, entries, offsetDays) {
  if (!Number.isInteger(offsetDays)) {
    throw new TypeError("offsetDays must be an integer");
  }
  const shifted = new Date(date.getFullYear(), date.getMonth(), date.getDate() + offsetDays);
  return entryForDate(shifted, entries);
}

export function dateKey(date) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

// Milliseconds from `now` until the next local occurrence of "HH:MM".
// If that time has already passed today, it rolls to tomorrow.
export function msUntilNextTime(now, timeHHMM) {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(timeHHMM || "");
  if (!match) throw new RangeError(`invalid time: ${timeHHMM}`);
  const target = new Date(now.getFullYear(), now.getMonth(), now.getDate(), Number(match[1]), Number(match[2]), 0, 0);
  if (target.getTime() <= now.getTime()) {
    target.setDate(target.getDate() + 1);
  }
  return target.getTime() - now.getTime();
}
