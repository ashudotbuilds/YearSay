# YearSay Calendar — Batched Issues

## Batch 0 (Foundation)
- [x] Initialize git repo, `.gitignore`, `shared/types.ts`, `client/` (Vite + React + TS + Tailwind + Vitest), `server/` (Express + TS + pg + Vitest).

## Batch 1 (Independent — Parallel)
- [ ] **Issue 1: Calendar Date Engine** (`client/src/utils/calendar.ts`, `client/src/utils/calendar.test.ts`)
- [ ] **Issue 2: Express Auth & Postgres Backend** (`server/src/db.ts`, `server/src/auth.ts`, `server/src/routes.ts`, `server/src/index.ts`, `server/src/routes.test.ts`)
- [ ] **Issue 3: Guest Storage & Sync Hook** (`client/src/hooks/useCalendarStore.ts`, `client/src/hooks/useCalendarStore.test.ts`)
- [ ] **Issue 4: Quarterly Goals Sidebar** (`client/src/components/QuarterlyGoals.tsx`, `client/src/components/QuarterlyGoals.test.tsx`)
- [ ] **Issue 5: Category Filter & Theme** (`client/src/components/CategoryFilter.tsx`, `client/src/utils/categories.ts`)

## Batch 2 (Dependent UI — Parallel)
- [ ] **Issue 6: Top Bar & Year Progress** (`client/src/components/TopBar.tsx`)
- [ ] **Issue 7: Quarterly Grid & Week/Day Cells** (`client/src/components/QuarterGrid.tsx`, `client/src/components/WeekCard.tsx`)
- [ ] **Issue 8: Day Task Modal & Auth Modal** (`client/src/components/DayTaskModal.tsx`, `client/src/components/AuthModal.tsx`)

## Batch 3 (Integration & Prove It)
- [ ] **Issue 9: Wire App.tsx, merge to `test` branch, verify build/tests, and run Prove It.**
