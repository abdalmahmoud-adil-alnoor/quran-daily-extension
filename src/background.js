// Service worker: schedules one daily alarm and posts a notification that
// contains only the reference and theme. It never sends verse text, because
// none is bundled with the extension.

import { SAMPLE_ENTRIES, referenceLabel } from "./data.js";
import { entryForDate, msUntilNextTime } from "./rotation.js";
import { loadSettings, buildPool } from "./storage.js";

const ALARM_NAME = "quranDailyReminder";

async function schedule() {
  if (typeof chrome === "undefined" || !chrome.alarms) return;
  const settings = await loadSettings();
  await chrome.alarms.clear(ALARM_NAME);
  if (!settings.notificationsEnabled) return;
  const delayMs = msUntilNextTime(new Date(), settings.notificationTime);
  chrome.alarms.create(ALARM_NAME, { when: Date.now() + delayMs });
}

async function notify() {
  const settings = await loadSettings();
  const entry = entryForDate(new Date(), buildPool(SAMPLE_ENTRIES, settings));
  if (typeof chrome !== "undefined" && chrome.notifications) {
    chrome.notifications.create(`quranDaily-${Date.now()}`, {
      type: "basic",
      iconUrl: chrome.runtime.getURL("icons/icon128.png"),
      title: `Daily reference: ${referenceLabel(entry)}`,
      message: entry.theme
        ? `Theme: ${entry.theme}. Open the extension for today's reflection prompt.`
        : "Open the extension for today's reflection prompt."
    });
  }
  await schedule();
}

if (typeof chrome !== "undefined" && chrome.runtime) {
  chrome.runtime.onInstalled.addListener(schedule);
  chrome.runtime.onStartup.addListener(schedule);
  chrome.alarms.onAlarm.addListener((alarm) => {
    if (alarm.name === ALARM_NAME) notify();
  });
  chrome.runtime.onMessage.addListener((message) => {
    if (message && message.type === "settingsChanged") schedule();
  });
}
