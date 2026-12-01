# Dash

A minimal, mobile-first finish-line race timer built with React, Vite, Tailwind CSS, daisyUI, and Hugeicons.

## Features

- **Mobile-first runner registration**: full-width 48px stacked fields on mobile (single row from `sm` up), numeric-only bib input with duplicate validation, Enter-to-advance/submit, and auto-refocus on the bib field for fast entry. Registration locks automatically once the race starts.
- **Sticky clock bar & Stop Race**: shared race start (`idle -> running -> stopped`) with a 100ms live display clock (`MM:SS.s` or `HH:MM:SS.s` past an hour) and a confirmed **Stop Race** button pinned at the top while scrolling. Stopping freezes the clock and marks unfinished runners as **DNF** while disabling finish/undo actions.
- **Bib-sorted runner list & pagination**: 25 runners per page with large 48px+ finish tap targets, real-time search by bib or name, a sticky mobile bottom pagination bar (`Prev`, native page picker `<select>`, `Next`) with safe-area support, and daisyUI `join` pagination on tablet/desktop.
- **Live ranked results**: 1st-to-last standings (to `0.01s`) with continuous ranks across pages, unfinished/DNF runners at the bottom, search, and **Copy** / **Export CSV** (including DNF).
- **Persistence & controls**: state (`runners`, `startTime`, `stopTime`, `finishedAt`) is stored in `localStorage` under `dash:state` using absolute timestamps so mid-race and post-stop reloads stay accurate. Includes confirmed **Reset Race** (keeps runners) and **Clear All** modals.

## Running Locally

```bash
npm install
npm run dev
```

*(Or with pnpm: `pnpm install` and `pnpm dev`.)*

To lint and build for production:

```bash
npm run lint
npm run build
```

## Font Setup

- **Display font (`Craze`)**: Loaded from `public/Craze.otf` for the app title, live race clock, bib numbers, and rank numbers.
- **Body font (`Cera Round Pro`)**: Loaded from `public/Cera_Round_Regular.woff2` with `font-display: swap`, falling back to **Nunito** (Google Fonts), `Quicksand`, and system sans-serif.
