# LorePrep

A franchise watchlist and timeline tracker. Pick a universe (Marvel, DC, Star Wars, Assassin's Creed, Metal Gear Solid), choose release or chronological order, filter to the essential titles, and tick off what you've finished. Progress is saved in your browser.

Plain HTML, CSS and beginner-level JavaScript (no modules, no build step, no backend) with Bootstrap 5.3.

## Features

- **6 universes**, 153 entries — each universe has its own colour theme
- **Order:** release or chronological
- **Filters:** search, path (full / essential / essential + recommended), format (movie / series / game)
- **Progress:** checkbox per entry, progress bar and hours remaining, saved in `localStorage`
- **Spoiler shield** that blurs plot summaries
- **Details page** with a skip guide and previous / next navigation
- **Doomsday Speedrun** banner with a live countdown
- **Login / Sign up pages** — form validation only (email format, password length, password match); no authentication

## Run

Open `index.html` in a browser (Bootstrap loads from a CDN, so an internet connection is needed). Any static server also works.

## Structure

```
Canon-Cut/
├── index.html  tracker.html  details.html  login.html  signup.html
├── css/    style.css · auth.css
├── js/
│   ├── common.js      getParam, findFranchise, applyTheme
│   ├── state.js       progress in localStorage
│   ├── render.js      cards + progress bar
│   ├── tracker.js     filters, sort, events
│   ├── details.js     single entry page
│   ├── home.js        universe cards + countdown
│   └── validation.js · login.js · signup.js
├── data/   registry.js · mcu.js · dcamu.js · dceu.js · sw.js · ac.js · mgs.js
├── photos/
└── docs/   team discussion notes (see below)
```

Scripts are classic `<script>` tags that share global scope, so **load order matters**: `registry.js` → `data/*.js` → `common.js` → `state.js` → `render.js` → page script.

## Data format

Each data file adds its entries to the global `DATA` object:

```js
DATA.mcu = [
  {
    id: "mcu-example",        // unique
    title: "Example", year: 2026,
    medium: "movie",          // movie | series | game
    releaseOrder: 1, chronoOrder: 1, hours: 2.0,
    tier: "essential",        // essential | recommended | deep-lore
    arc: "Example Saga",
    recommendedCut: null,     // or a tip string
    whyItMatters: "…", skipNote: "…"
  }
];
```

**New franchise:** create `data/<id>.js` with `DATA.<id> = [...]`, add an object to `FRANCHISES` in `data/registry.js`, and add the `<script>` tag to `tracker.html` and `details.html`.

## Docs

Team-discussion notes (Arabic with English terms), one file per presenter — each is self-contained:

| Part | File | Topic |
|---|---|---|
| 1 | [`part-1-architecture-and-data.md`](docs/part-1-architecture-and-data.md) | Architecture, script loading, data layer |
| 2 | [`part-2-ui-structure.md`](docs/part-2-ui-structure.md) | Page structure, Bootstrap, CSS-variable theming |
| 3 | [`part-3-core-logic.md`](docs/part-3-core-logic.md) | State, filter/sort pipeline, rendering |
| 4 | [`part-4-pages-and-forms.md`](docs/part-4-pages-and-forms.md) | Home, details, form validation |
