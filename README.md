# YearSay

A bullet-journal inspired full-year planner for quarterly goals, daily focus tasks, and AI Quick-Sketch scheduling.

## Stack

- **Frontend (`client/`):** React 18, TypeScript, Vite, Tailwind CSS v4, Framer Motion, Clerk (`@clerk/react`), Vitest + Testing Library
- **Backend (`server/`):** Express, TypeScript (`tsx`), PostgreSQL (`pg`), Clerk (`@clerk/express`), JWT auth

## Running Locally

### 1. Backend (`server/`)

```bash
cd server
npm install
npm run dev
```

### 2. Frontend (`client/`)

```bash
cd client
npm install
npm run dev
```

### Tests & Build (`client/`)

```bash
cd client
npm test
npm run build
```

> **Clerk Dev vs. Prod keys:** Keep Clerk **Development** keys (`pk_test_...` / `sk_test_...`) in your local `.env.local` for `localhost`, and set **Production** keys (`pk_live_...` / `sk_live_...`) only in your production environment.

## Seasonal Doomsday Skin

The project includes a modular, toggleable **Avengers: Doomsday (Doctor Doom)** seasonal skin designed to be turned off or removed cleanly after the season:

- **Theme Tokens & Art Watermarks:** `client/src/skins/doomsday.css` (scoped under `html.skin-doomsday` with both Light Green and Dark Green variants, plus feathered background art in `client/public/skins/doomsday/`).
- **Toggle & Expiry Config:** `client/src/skins/skinConfig.ts` and `client/src/hooks/useSeasonalSkin.ts` (supports `ACTIVE_SEASONAL_SKIN = null`, optional `startDate`/`endDate`, `VITE_SEASONAL_SKIN`, and user opt-out in `localStorage`).
- **Atmosphere & Custom Icon:** `client/src/components/DoomsdayAtmosphere.tsx` (mystic emerald mist and floating motes, respecting `prefers-reduced-motion`) and `client/public/doomsday-logo.svg`.
- **Two-Level Controls & Web Audio:** `client/src/components/BottomCapsule.tsx` provides a collapsible bottom capsule for Light/Dark mode, Doomsday skin, Sound, Tour, and Why YearSay?. `client/src/utils/doomsdayAudio.ts` synthesizes zero-dependency Web Audio cues (muted by default, with Doctor Doom gauntlet/arcane cues when the skin is active).
