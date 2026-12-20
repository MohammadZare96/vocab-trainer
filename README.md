# Vocab Trainer · لغت‌یار

Offline Persian-first vocabulary trainer. Open `index.html` in a browser. Keep the deck and image folders next to it.

The starter deck contains 600 words from Book 3, Units 1–30. Units 1–16 include Persian meanings; Units 17–30 are imported from the supplied word-list PDF with English definitions and example sentences. Unit 1 includes 20 original English example sentences and three original SVG illustrations.

## Add a deck
Create a file in `decks/` that calls `window.VOCAB_DECKS.push({id, title, words, plan})`, following the existing deck. Add a script tag next to the starter deck in `index.html`. Use a unique deck ID and stable, unique card IDs made of letters, digits, underscores or hyphens. Each card has `id, unit, word, fa, en`; optional fields are `example, image, imageAlt`. Store images in `images/`. For a timed sequence, `plan` is an array of unit-number arrays, one per day; omit it to unlock all units on day one.

Progress is separate for each deck and stored in the browser. Moving to a different file or URL may change the storage location. Export the backup from the old version and import it with the original Book 3 deck selected.

## Optional Google Sheets sync

The app works offline by default. To sync progress between devices without storing a service credential in the browser:

1. Create a Google Sheet.
2. Open **Extensions → Apps Script**, paste `google-apps-script/Code.gs`, then set a Script Property named `SHEET_ID` to the Sheet ID.
3. Deploy the script as a **Web app**, execute as **User accessing the web app**, and restrict access to users in your Google account/domain as appropriate. Copy the deployed `https://script.google.com/macros/s/.../exec` URL into `sheets-config.js`.
4. Open Settings in the app and use the Google Sheets buttons. The Apps Script uses the signed-in Google email as the row owner and stores only the deck state in the Sheet.

Important: Google Apps Script Web Apps can have browser CORS/redirect limitations when called from a GitHub Pages origin. If fetch is blocked, use the built-in JSON backup, or move the backend to Firebase/Supabase/Cloud Run with proper CORS and OAuth. Do not put a service-account key or OAuth client secret in this public repository.
