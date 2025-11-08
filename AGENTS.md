# Repository Guidelines

## Project Structure & Module Organization
- `src/components/` UI: `Board.tsx`, `Piece.tsx`, `Timer.tsx`, `Controls.tsx`, `Settings.tsx`, `MoveList.tsx`, `ReplayControls.tsx`, `ResultOverlay.tsx`
- `src/logic/` Core: `game.ts` (rules/moves), `ai.ts` (Minimax + alpha-beta), `aiClient.ts` (Worker wrapper), `aiWorker.ts` (Web Worker), `notation.ts` (中国象棋记谱), `sound.ts`
- `src/store/` Zustand store: `gameStore.ts` (state, timers, AI flow, replay)
- `src/styles/` Global CSS: `index.css`
- `index.html`, `vite.config.ts` (base: `./` for file://), `tsconfig.json`

## Build, Test, and Development Commands
- Install: `npm install`
- Dev server: `npm run dev` (Vite at http://localhost:5173)
- Build (production, static): `npm run build` → outputs `dist/`
- Preview: `npm run preview` (serves `dist/`)
- Offline run (no server): open `dist/index.html` directly (AI worker auto‑degrades on file://)

## Coding Style & Naming Conventions
- TypeScript strict mode; React 18 function components + hooks.
- State via Zustand; avoid prop drilling when store fits.
- Indentation: 2 spaces; semicolons optional (project omits); single quotes preferred.
- Naming: `PascalCase` for components/files, `camelCase` for functions/variables, constants in `UPPER_SNAKE_CASE` when global.
- Imports: relative paths (keep simple for static builds). Keep UI in `components/`, logic in `logic/`, state in `store/`.

## Testing Guidelines
- No formal tests yet. If adding, prefer Vitest:
  - Install: `npm i -D vitest @testing-library/react @testing-library/jest-dom`
  - File names: `*.test.ts` / `*.test.tsx` co-located under `src/`
  - Focused tests: move generation (`logic/game.ts`), evaluation/AI (`logic/ai.ts`).

## Commit & Pull Request Guidelines
- Commits: concise, imperative; prefer Conventional Commits: `feat:`, `fix:`, `perf:`, `refactor:`, `docs:`, `chore:`
- PRs must include:
  - Summary of change, rationale, and screenshots/GIFs for UI changes
  - Any performance impact (e.g., AI depth/timing) and manual test notes
  - Scope small and focused; avoid drive‑by refactors

## Agent-Specific Notes
- Do not introduce backend or network dependencies; app must run via `dist/index.html`.
- Preserve performance: heavy work in `aiWorker.ts` (with file:// fallback). Avoid blocking the main thread.
- When editing chess rules/notation, keep invariants and unit boundaries (`logic/*`) isolated from UI.
