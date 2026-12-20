# Vocab Trainer · لغت‌یار

Offline Persian-first vocabulary trainer. Open `index.html` in a browser. Keep the deck and image folders next to it.

The starter deck contains 600 words from Book 3, Units 1–30. Units 1–16 include Persian meanings; Units 17–30 are imported from the supplied word-list PDF with English definitions and example sentences. Unit 1 includes 20 original English example sentences and three original SVG illustrations.

## Add a deck
Create a file in `decks/` that calls `window.VOCAB_DECKS.push({id, title, words, plan})`, following the existing deck. Add a script tag next to the starter deck in `index.html`. Use a unique deck ID and stable, unique card IDs made of letters, digits, underscores or hyphens. Each card has `id, unit, word, fa, en`; optional fields are `example, image, imageAlt`. Store images in `images/`. For a timed sequence, `plan` is an array of unit-number arrays, one per day; omit it to unlock all units on day one.

Progress is separate for each deck and stored in the browser. Moving to a different file or URL may change the storage location. Export the backup from the old version and import it with the original Book 3 deck selected.

## Optional cloud sync (Supabase + Google)

The app works offline by default. To enable Google login and sync progress between devices:

1. Create a free Supabase project and enable Google under **Authentication → Providers**.
2. In **SQL Editor**, create the table and Row Level Security policies:

```sql
create table public.vocab_states (
  user_id uuid references auth.users(id) on delete cascade not null,
  deck_id text not null,
  state jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, deck_id)
);
alter table public.vocab_states enable row level security;
create policy "own states select" on public.vocab_states for select using (auth.uid() = user_id);
create policy "own states insert" on public.vocab_states for insert with check (auth.uid() = user_id);
create policy "own states update" on public.vocab_states for update using (auth.uid() = user_id);
```

3. Edit `supabase-config.js` and fill in the project URL and the **anon** key (never a service-role key).
4. Add this GitHub Pages URL as an allowed redirect URL in Supabase Auth: `https://mohammadzare96.github.io/vocab-trainer/`.

When configured, the Settings page shows Google login, upload, download, and logout. Without configuration, localStorage and JSON backup continue to work unchanged.
