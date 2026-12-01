# Dash

A minimal, mobile-first finish-line race timer with real-time multi-device sync, built with React, Vite, Tailwind CSS, daisyUI, Hugeicons, and Firebase Firestore.

## Features

- **Real-time multi-phone sync (Firebase Firestore)**: organizers create a shared race with a short 6-character code and simple PIN; recorders join with the race code and their name (no accounts required).
- **Offline persistence & queued writes**: Firestore IndexedDB persistence keeps the app working when finish-line cell signal drops, shows a live **Online / Syncing / Offline** badge, queues finish taps offline, and merges automatically on reconnect.
- **Per-bib document model & first-write-wins**: each runner is stored at `races/{code}/runners/{bib}` so recorders marking different bibs never overwrite each other. Simultaneous finishes on the same bib use a Firestore transaction (first write wins) and display who recorded it and when.
- **Server-time offset**: calibrates each device against Firestore server timestamps so finish times stay consistent across phones with drifting clocks.
- **Roles & My bib range**: organizers (PIN-protected) register runners, start, stop, and reset races; recorders mark/undo finishes and can filter by **My bib range** (e.g. `1-30`) while still searching any bib.
- **Stop Race, DNF & Mobile Pagination**: sticky clock header with **Stop Race** (freezes clock, marks unfinished runners **DNF**, disables edits), 25-per-page pagination with a mobile sticky bottom bar and native `<select>` page jump, live ranked results (with Copy & Export CSV).

## Firebase Setup

1. Create a free **Spark** project at https://console.firebase.google.com/.
2. Enable **Build → Firestore Database** (choose a nearby region).
3. Register a **Web (`</>`)** app under **Project settings → Your apps**.
4. Copy `.env.example` to `.env` and fill in your Firebase web config:

```env
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

5. *(Recommended before race day)* Paste the rules from [firestore.rules](firestore.rules) into **Firestore Database → Rules** and click **Publish**. They enforce first-write-wins at the database level even when an offline phone reconnects later.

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

- **Display font (`Craze`)**: Loaded from `public/Craze.otf` for the app title, live race clock, race code, bib numbers, and rank numbers.
- **Body font (`Cera Round Pro`)**: Loaded from `public/Cera_Round_Regular.woff2` with `font-display: swap`, falling back to **Nunito** (Google Fonts), `Quicksand`, and system sans-serif.
