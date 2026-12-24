# Quran Daily Reference

A small Chrome extension, built on Manifest V3, that shows one Quran
reference each day with a short original reflection prompt. It works fully
offline, asks for only three permissions, and stores everything on your own
device.

![Preview render of the popup](preview-popup.png)

The image above is a preview render drawn with Pillow to show the layout. It
is labelled as a preview inside the image and it is not a screenshot captured
from Chrome. The same applies to the options preview below.

## An honest note about the content

This project does not bundle Quranic Arabic text, and it does not bundle any
translation or paraphrase of a verse. Bundling text from memory would risk
presenting wording that is not exact, and that risk is not acceptable for
scripture.

Instead, the extension ships with a small sample dataset of 14 entries. Each
entry holds only three things:

1. A reference, meaning a surah name, surah number, and ayah number.
2. A short editorial theme label written for this project.
3. An original reflection prompt written for this project.

The theme labels and prompts are the author's own words. They are not
translations, they are not summaries of the verses, and the popup labels the
data as sample data on screen so there is no confusion.

To read the verse itself, open your trusted mushaf or app at the reference
shown. If you want text inside the extension, the options page lets you add
your own entries: you paste text you have verified yourself and record where
you took it from. The form refuses pasted text without a source note. Text
you add is stored only in your browser and is shown with the source note you
recorded.

## Features

- Deterministic daily rotation. The same calendar date always selects the
  same entry, on every device, with no network call and no stored state.
- Popup showing the date, the reference, the theme label, and the reflection
  prompt, with previous day and next day previews that never change the
  daily pick.
- Copy button for the reference, and a favourite toggle saved on device.
- Options page for the daily notification time, hiding the reflection
  prompt, and managing your own verified entries.
- Optional daily notification through the alarms and notifications APIs.
  The notification contains only the reference and theme, never verse text.
- Offline by design. There are no host permissions, no content scripts, no
  analytics, and no network requests at all.
- Accessible markup with labelled controls, visible focus rings, and live
  status messages for copy and save actions.

## How the daily rotation works

The rotation converts the local calendar date into a whole day count since
the Unix epoch, using UTC arithmetic so daylight saving changes can never
skip or repeat a day. The entry index is that day count modulo the number of
entries in the pool. Consecutive days therefore walk through the whole pool
in order and then wrap around, and every entry appears exactly once per
cycle.

One consequence is worth knowing: adding or removing your own entries
changes the pool size, so it can change which entry a given date selects.
That is expected behaviour for a modulo rotation and it is covered by tests.

## Install it locally

1. Clone or download this repository.
2. Open Chrome and go to the extensions page.
3. Turn on Developer mode.
4. Choose Load unpacked and select this project folder, the one containing
   the manifest file.
5. Pin the extension and click its icon to see today's reference.

The same steps work in other Chromium based browsers that support Manifest
V3 extensions.

## Run the tests

The test suite uses the built in Node test runner, so there is nothing to
install. You need Node 18 or newer.

```bash
npm test
npm run check
```

The tests cover three areas:

- Rotation logic: the same date always gives the same entry, consecutive
  days advance and wrap, a full cycle visits every entry once, dates before
  the epoch stay in range, and invalid inputs throw instead of guessing.
- Sample data integrity: references are valid and unique, and no sample
  entry carries verse text. A test fails if anyone adds bundled text to the
  sample dataset by accident.
- Manifest validity: Manifest V3 shape, honest description wording, every
  referenced file exists on disk, and the permission list stays limited to
  storage, alarms, and notifications with no host access.

## Project structure

```text
manifest.json            Extension manifest, Manifest V3
icons/                   Generated icons at 16, 48, and 128 pixels
assets/                  Preview renders, labelled as previews
scripts/                 Pillow script that generates icons and previews
src/data.js              Sample references, theme labels, reflection prompts
src/rotation.js          Deterministic daily rotation and time helpers
src/storage.js           Settings storage with a plain page fallback
src/popup.html           Popup markup
src/popup.js             Popup behaviour
src/options.html         Options page markup
src/options.js           Options page behaviour
src/background.js        Service worker for the daily notification
src/styles.css           Shared styles for popup and options
tests/                   Node test suite
```

## Permissions and privacy

The manifest requests exactly three permissions:

- Storage, to save your settings, favourites, and your own entries on your
  device.
- Alarms, to schedule the optional daily reminder.
- Notifications, to show that reminder.

There is no host permission, so the extension cannot read or modify any web
page. Nothing is sent anywhere. Removing the extension removes its stored
data through the normal Chrome mechanism.

## Regenerating the images

Icons and preview images are generated with Pillow so they can be rebuilt
from source:

```bash
python3 scripts/generate-assets.py
```

## Roadmap ideas

- Import a verified dataset file that the user supplies, with its source and
  licence recorded alongside it.
- A weekly view showing the next seven references.
- Optional Arabic interface labels, reviewed by a native speaker before
  release.
- A share card export for the daily reference, clearly labelled as a
  reference rather than verse text.

## Licence

MIT. See the LICENSE file for the full text. The MIT licence covers the code
and the original theme labels and reflection prompts in this repository. It
does not grant any rights over text you add yourself, which remains subject
to whatever terms apply at its source.

## Portfolio

Project page: [Quran Daily Chrome Extension by Abdalmahmoud Adil Alnoor Suliman](https://abdalmahmoud-adil.pages.dev/en/projects/quran-daily-extension/) · [Arabic project page](https://abdalmahmoud-adil.pages.dev/ar/projects/quran-daily-extension/) · [Portfolio](https://abdalmahmoud-adil.pages.dev/en/)
