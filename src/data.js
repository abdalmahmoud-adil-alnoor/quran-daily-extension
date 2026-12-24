// Sample dataset.
//
// Honest labelling: these entries contain references, editorial theme labels,
// and original reflection prompts written for this project. They do NOT contain
// Quranic Arabic text and they do NOT contain a translation or paraphrase of
// any verse. Verse text is intentionally not bundled, so nothing here can be
// mistaken for scripture. Users can add their own verified text, with a source
// note, on the options page.

export const SAMPLE_NOTICE =
  "Sample data. Verse text is not bundled. Open your trusted mushaf or app to read this reference, or add your own verified text in Options.";

export const SAMPLE_ENTRIES = [
  { id: "sample-2-152", surah: 2, surahName: "Al-Baqarah", ayah: 152, theme: "Remembrance and gratitude", reflection: "Pause for one quiet minute today and note one blessing you often overlook." },
  { id: "sample-2-286", surah: 2, surahName: "Al-Baqarah", ayah: 286, theme: "Capacity and mercy", reflection: "Name the heaviest task on your list, then break it into the smallest next step." },
  { id: "sample-3-139", surah: 3, surahName: "Aal-e-Imran", ayah: 139, theme: "Courage after setback", reflection: "Write down one setback from this week and one thing it taught you." },
  { id: "sample-13-28", surah: 13, surahName: "Ar-Ra'd", ayah: 28, theme: "Calm hearts", reflection: "Put the phone down, breathe slowly, and sit in quiet for two minutes." },
  { id: "sample-14-7", surah: 14, surahName: "Ibrahim", ayah: 7, theme: "Gratitude", reflection: "Thank one person today for something specific they did for you." },
  { id: "sample-40-60", surah: 40, surahName: "Ghafir", ayah: 60, theme: "Supplication", reflection: "Make one sincere dua today for someone other than yourself." },
  { id: "sample-55-13", surah: 55, surahName: "Ar-Rahman", ayah: 13, theme: "Blessings", reflection: "List three ordinary blessings you used before noon today." },
  { id: "sample-65-3", surah: 65, surahName: "At-Talaq", ayah: 3, theme: "Trust and provision", reflection: "Do your part on one worry today, then consciously leave the outcome alone." },
  { id: "sample-94-5", surah: 94, surahName: "Ash-Sharh", ayah: 5, theme: "Ease with hardship", reflection: "Look for one small ease that already sits inside a current difficulty." },
  { id: "sample-94-6", surah: 94, surahName: "Ash-Sharh", ayah: 6, theme: "Ease with hardship", reflection: "Encourage someone who is going through a hard week, briefly and kindly." },
  { id: "sample-2-45", surah: 2, surahName: "Al-Baqarah", ayah: 45, theme: "Patience and prayer", reflection: "Before reacting to something annoying today, take ten slow breaths first." },
  { id: "sample-3-160", surah: 3, surahName: "Aal-e-Imran", ayah: 160, theme: "Reliance", reflection: "Prepare well for one task today, then start it without overthinking." },
  { id: "sample-8-46", surah: 8, surahName: "Al-Anfal", ayah: 46, theme: "Unity and patience", reflection: "Repair one small friction with a family member, friend, or colleague." },
  { id: "sample-29-69", surah: 29, surahName: "Al-Ankabut", ayah: 69, theme: "Striving", reflection: "Spend twenty focused minutes on one good habit you want to build." }
];

export function referenceLabel(entry) {
  return `${entry.surahName} ${entry.surah}:${entry.ayah}`;
}

export function validateEntry(entry) {
  if (!entry || typeof entry !== "object") return ["entry must be an object"];
  const errors = [];
  if (!Number.isInteger(entry.surah) || entry.surah < 1 || entry.surah > 114) {
    errors.push("surah must be an integer between 1 and 114");
  }
  if (!Number.isInteger(entry.ayah) || entry.ayah < 1) {
    errors.push("ayah must be a positive integer");
  }
  if (!entry.surahName || typeof entry.surahName !== "string") {
    errors.push("surahName is required");
  }
  return errors;
}
