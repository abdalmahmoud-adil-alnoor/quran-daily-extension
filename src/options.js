import { validateEntry, referenceLabel } from "./data.js";
import { loadSettings, saveSettings } from "./storage.js";

const $ = (id) => document.getElementById(id);
let settings = await loadSettings();

function fillForm() {
  $("notificationsEnabled").checked = settings.notificationsEnabled;
  $("notificationTime").value = settings.notificationTime;
  $("showReflection").checked = settings.showReflection;
  $("includeCustomEntries").checked = settings.includeCustomEntries;
}

function renderEntries() {
  const list = $("entries");
  list.replaceChildren();
  $("empty").hidden = settings.customEntries.length > 0;
  for (const entry of settings.customEntries) {
    const item = document.createElement("li");
    const label = document.createElement("span");
    label.textContent = referenceLabel(entry) + (entry.theme ? `, ${entry.theme}` : "");
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "secondary";
    remove.textContent = "Remove";
    remove.addEventListener("click", async () => {
      settings = await saveSettings({
        ...settings,
        customEntries: settings.customEntries.filter((e) => e.id !== entry.id)
      });
      renderEntries();
    });
    item.append(label, remove);
    list.append(item);
  }
}

async function persist(message) {
  settings = await saveSettings(settings);
  if (typeof chrome !== "undefined" && chrome.runtime && chrome.runtime.sendMessage) {
    try { await chrome.runtime.sendMessage({ type: "settingsChanged" }); } catch { /* worker asleep */ }
  }
  $("status").textContent = message;
}

$("save").addEventListener("click", async () => {
  settings = {
    ...settings,
    notificationsEnabled: $("notificationsEnabled").checked,
    notificationTime: $("notificationTime").value || "08:00",
    showReflection: $("showReflection").checked,
    includeCustomEntries: $("includeCustomEntries").checked
  };
  await persist("Settings saved.");
});

$("add").addEventListener("click", async () => {
  const entry = {
    id: `custom-${Date.now()}`,
    custom: true,
    surah: Number($("surah").value),
    ayah: Number($("ayah").value),
    surahName: $("surahName").value.trim(),
    theme: $("theme").value.trim(),
    text: $("text").value.trim(),
    source: $("source").value.trim(),
    reflection: ""
  };
  const errors = validateEntry(entry);
  if (entry.text && !entry.source) {
    errors.push("add a source note for the text you pasted");
  }
  if (errors.length) {
    $("addStatus").textContent = `Please fix: ${errors.join("; ")}.`;
    return;
  }
  settings = { ...settings, customEntries: [...settings.customEntries, entry] };
  await persist("");
  $("addStatus").textContent = `Added ${referenceLabel(entry)}.`;
  for (const id of ["surah", "ayah", "surahName", "theme", "text", "source"]) $(id).value = "";
  renderEntries();
});

fillForm();
renderEntries();
