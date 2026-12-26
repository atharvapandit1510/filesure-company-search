# FileSure company search (take-home)
Client-side search over 600 **fictional** Indian companies.

## Run
`npm install`, then `npm run dev`. `npm test` runs search checks; `npm run build` builds to `dist/`.

## Data
600 rows, unique company numbers. `old_name` is empty in 510; no other empty values. 132 names are shared by 308 records, so cards show number, state, status and date. 65 old names resemble a current name, so current names rank first. Parsed with Papa Parse.

## Search (`src/lib/search.ts`)
1. Number-like input: exact/prefix company number only, never fuzzy.
2. Otherwise lowercase, strip punctuation and legal suffixes, need 2+ characters.
3. Rank: exact current, exact old, prefix, typo (swap/edit distance: 1 for 4–7 letters, 2 for 8+), partial.

A small custom matcher replaces Fuse.js so ranking and false positives are predictable.

## Limits
No match highlighting or shareable URLs. UI lives mostly in `main.tsx`. Fonts come from Google Fonts.

## Live page

https://filesure-company-search-pi-ruby.vercel.app/

## GitHub repository

Public repository: https://github.com/atharvapandit1510/filesure-company-search
