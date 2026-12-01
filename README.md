# Dash

A minimal, mobile-friendly finish-line race timer built with React, Vite, Tailwind CSS, daisyUI, and Hugeicons.

## Features

- **Runner registration** with bib number + name validation (required fields, unique numeric bibs) and removal before start. Registration automatically locks once the race starts.
- **Shared race start & live clock** (`MM:SS.s`, or `HH:MM:SS.s` past an hour) updated every 100ms using an absolute start timestamp.
- **Bib-sorted runner list** with large finish-line tap targets (checkbox + Finish button) and confirmation modal for undoing an accidental finish.
- **Live ranked results** (1st to last, formatted to `0.01s`) with unfinished runners shown as Racing at the bottom, plus Copy and Export CSV actions.
- **Persistence & controls**: state is saved in `localStorage` under `dash:state` using absolute timestamps so mid-race reloads keep the exact clock and finish times. Includes confirmed **Reset Race** and **Clear All** actions.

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
- **Body font (`Cera Round Pro`)**: Cera Round Pro is a commercial font. `@font-face` rules in `src/index.css` use `font-display: swap` and point to `public/CeraRoundProRegular.woff` / `public/CeraRoundProBold.woff` as well as optional `public/fonts/CeraRoundPro-Regular.woff2`, `CeraRoundPro-Medium.woff2`, and `CeraRoundPro-Bold.woff2`. If those files are not present, the app falls back cleanly to **Nunito** (loaded via Google Fonts), `Quicksand`, and system sans-serif.
