# FileSure chat

## You: build request

Build a company search app for FileSure's take-home (about 3 hours) over 600 fictional companies in `companies.csv`.
- Inspect the data first. Use React, TypeScript, Vite, Tailwind, Fuse.js if appropriate and Lucide, all client-side.
- Search by exact, partial or misspelled name, old name and company number, handling case, punctuation and suffixes, with sensible ranking.
- State and status filters, sorting, detail expansion, empty states, responsive and accessible design.
- Test against real records, run a production build, write a README with GitHub and Vercel steps.
- Explain decisions, limitations and what changed after testing. Don't claim untested things.

## Claude: build report

I built the search app and packaged it as `filesure-search.zip`. All 11 search checks pass and the production build succeeds. I haven't pushed it to GitHub or deployed it; the steps are in the README.

**What's in the data**
- There are 600 rows with 7 columns, and every company number is unique. Only `old_name` has blanks (510 rows).
- 132 names are shared by 308 records, so each result shows number, state, status and incorporation date.
- 65 old names resemble some company's current name, so current-name matches rank first.

**How search works, using `Quilon Agro Indai`**
1. It doesn't look like a company number, so it's treated as a name and split into `quilon`, `agro`, `indai`.
2. Against `Quillon Agro India`, `quilon` is one missing letter, `agro` is exact and `indai` is one letter swap.
3. Both typos are within the limit, so it lands in the typo tier with score 4 + 2/10 = 4.2. Lower scores rank higher.

The full order is: company number, exact current name, exact old name, prefix, typo, partial.

**Decisions I made**
- **No Fuse.js:** a small matcher of my own makes ranking predictable and keeps random input from returning loose matches.
- **No fuzzy matching on company numbers:** a number that's nearly right belongs to a different record.
- **Live search:** results update as you type, and `/` focuses the search box.

Your brief set the stack, page structure, copy and filters. The matcher, tier scores, typo limits and visual styling were my choices, so read `src/lib/search.ts` until you can defend them.

**Testing**
- The script covers exact, partial, misspelled, suffix variants, old name, right and wrong company numbers, random, one-character and very long input, and shared names.
- In a browser I checked the status, state and combined filters, clearing the search, and horizontal overflow at 375px (results) and 768, 1280 and 1440px (long query).
- The one console error was a failed resource load, most likely Google Fonts being blocked in my sandbox. Check the fonts and console on your machine.
- Tablet and desktop layouts weren't visually reviewed, and keyboard navigation wasn't tested.

No test failed on the first run, so I changed nothing in the search after testing. Don't invent a bug story for the "what you got wrong" question; try your own queries and report what you find.

**Left out to keep the build lean:** match highlighting, shareable search URLs and the separate component files you suggested (most of the UI is in `main.tsx`). I'd split that file first, since reviewers will look at code structure.

## You

I want to understand this project properly so I can explain it confidently in an interview or project walkthrough. Explain it in simple, natural language, as if to another developer. Keep it concise and cover only: what it does; how it works; tech stack; search logic; project structure; key technical decisions; limitations; and a 5–7 question understanding checklist. First inspect the actual codebase and dataset. Explain only what exists, don't modify code, and keep it readable in about 5 minutes. Also give me a .md file of this whole chat.

## Claude: explanation

### 1. What it does
It searches 600 fictional Indian companies for people such as CAs, lawyers and business owners who may not know a company's exact name. They can search by current name, old name or company number (CIN), even with some spelling mistakes.

### 2. User flow
1. The page loads, and Papa Parse turns the CSV (bundled into the app) into 600 objects.
2. You see the search box and three example searches taken from the data.
3. You type. Results update as you go, with no server call.
4. You can filter by state or status, or sort by best match, name or newest.
5. Results show 25 at a time. Clicking one reveals its paid-up capital.
6. Clearing the search also clears the filters and returns to the start.

### 3. Tech stack
- **React and TypeScript:** React updates the screen; TypeScript describes a `Company` and catches type mistakes at build time.
- **Vite:** runs and builds the app.
- **Tailwind:** styling in class names.
- **Papa Parse:** reads the CSV safely.
- **Lucide:** icons.

There's **no backend and no Fuse.js**.

### 4. Search logic
**CIN:** input is uppercased and stripped of punctuation. If it starts with 5 digits, optionally after `U` or `L`, it's matched only against the **start** of company numbers, with no typo tolerance.

**Names:** lowercase, remove punctuation, drop words like `Pvt` and `Ltd`, then compare with both `name` and `old_name`.

| Match | Score (lower is better) |
|---|---|
| Exact current name | 1 |
| Exact old name | 2 |
| Name starts with the query | 3 |
| Words match with typos | 4 + typos/10 |
| Words or fragment found inside | 5 |

Old-name prefix, typo and partial matches get an extra 0.05.

**Typo dry run:** `Quilon Agro Indai` against `Quillon Agro India`

| Query word | Closest word | Edits | Allowed |
|---|---|---|---|
| quilon | quillon | 1 (missing `l`) | 1 |
| agro | agro | 0 | 1 |
| indai | india | 1 (letter swap) | 1 |

Every word passes, so the score is 4.2. Words of 1–3 letters allow no typos, 4–7 allow one, and 8 or more allow two.

**Old name:** `Everline Foods` finds *Quillon Agro India Private Limited* with score 2, labelled "Matched via previous name".

### 5. Project structure
- `src/lib/search.ts`: all the search logic. **Learn this first.**
- `src/main.tsx`: the whole UI, including state, filters, sorting and result cards.
- `src/data/companies.csv`: the dataset.
- `src/index.css`: global styles.
- `scripts/test.ts`: 11 search checks, run with `npm test`.
- `index.html`, `vite.config.ts`, `tsconfig.json`, `package.json`: setup.

### 6. Key decisions
- **Search in the browser:** 600 records are small enough.
- **Custom matcher:** the ranking rules are explicit and easy to explain.
- **Strict CINs:** a nearly correct number could be a different company.
- **Lots of detail per result:** 132 names are shared by more than one record.
- **`useMemo`:** searching reruns only when the query changes, not when you tick a filter.
- **`useDeferredValue`:** lets typing take priority over updating results.

### 7. Limitations
- The last digits of a CIN, such as `100411`, return nothing.
- Because suffixes are ignored, `X Limited` and `X Private Limited` rank as the same name.
- Abbreviations and similar-sounding spellings aren't specifically handled.
- Filter counts ignore your other filter selections.
- Searches and filters aren't saved in the URL.
- The UI is crowded into one file, and the tests don't cover it.

### 8. Can you answer these?
1. Why does `Quilon` match but a 3-letter typo doesn't?
2. Why does an exact old name rank above a current-name prefix?
3. What happens when you enter a CIN with one wrong digit at the end?
4. What is the difference between `hits` and `shown`?
5. Why is `company_number`, not `name`, the React `key`?
6. What would you change for 6 lakh companies?
7. Where would you add searching by the last digits of a CIN?
