# Vocab Trainer · لغت‌یار

Offline Persian-first vocabulary trainer. Open `index.html` in a browser. Keep the deck and image folders next to it.

The starter deck contains 600 words from Book 3, Units 1–30. Units 1–16 include Persian meanings; Units 17–30 are imported from the supplied word-list PDF with English definitions and example sentences. Unit 1 includes 20 original English example sentences and three original SVG illustrations.

## Add a deck
Create a file in `decks/` that calls `window.VOCAB_DECKS.push({id, title, words, plan})`, following the existing deck. Add a script tag next to the starter deck in `index.html`. Use a unique deck ID and stable, unique card IDs made of letters, digits, underscores or hyphens. Each card has `id, unit, word, fa, en`; optional fields are `example, image, imageAlt`. Store images in `images/`. For a timed sequence, `plan` is an array of unit-number arrays, one per day; omit it to unlock all units on day one.

Progress is separate for each deck and stored in the browser. Moving to a different file or URL may change the storage location. Export the backup from the old version and import it with the original Book 3 deck selected.


Progress is stored locally in the browser. Use Settings → Download backup and Upload backup to move progress between devices or browsers. No account or server is required.
