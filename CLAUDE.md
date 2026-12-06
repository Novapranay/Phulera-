# Phulera

A cozy, autonomous village simulation set in the fictional Gram Panchayat of Phulera. Twelve villagers with needs, jobs, memories and opinions meet, trade, fall out and spread rumors. Stories must emerge from real simulation events, never from canned lines. Tone: warm, sarcastic, Panchayat-style comedy-drama. The cast uses the character names of the *Panchayat* web series (the owner's decision); all dialogue, storylines and art are our own.

Read `docs/ARCHITECTURE.md`, `docs/DESIGN.md` and `docs/DEVELOPMENT.md` before working.

**Canonical lore lives in `docs/game-design/`.** Start with `CAST.md`: it is the source of truth for who the twelve villagers are and maps the older docs' names onto them. Then `GAME_BIBLE.md`, `INITIAL_WORLD_STATE.md` and the rest, which describe the systems and storylines (written for an earlier original cast; read their names through `CAST.md`). Code and copy must not contradict `CAST.md`. The simulation reads story roles from `src/data/roles.ts`, never hard-coded villager ids.

## Stack (decided, do not change silently)

- Vite + TypeScript (strict) + HTML5 Canvas 2D + plain CSS + `localStorage`.
- **No UI framework and no runtime dependencies.** The project brief says "no libraries and no image files", so there is no React, Zustand, Tailwind or game engine. Dev dependencies are only `vite`, `typescript` and `@types/node`.
- Tests use Node's built-in runner (`npm test`). Test files import `.ts` directly, so only erasable TypeScript syntax is allowed (no `enum`, no constructor parameter properties, no `namespace`).
- All graphics are drawn with Canvas primitives. No image files, external fonts, icon libraries or network calls.

## Commands

```
npm run dev        # dev server
npm run typecheck  # tsc --noEmit
npm test           # node --test
npm run build      # tsc + vite build
```

Run typecheck, tests and build before reporting work as done.

## Architecture rules

1. Feature-based folders under `src/features/`. Named exports only.
2. The simulation (`src/simulation`) never imports the DOM, the renderer or anything in `src/features`.
3. The renderer never imports simulation internals. It only reads a `WorldSnapshot`.
4. Shared data shapes live only in `src/contracts/index.ts`. Never redefine them.
5. Business logic stays out of UI components. Components build DOM, call actions and read snapshots.
6. `src/store/uiStore.ts` holds shared UI state only (selection, pause, speed, tab, intro). Simulation data never goes in it.
7. The canvas runs on its own `requestAnimationFrame` loop. Never refresh DOM panels every frame (they refresh at 4 Hz).
8. No nonfunctional buttons or fake interactions.
9. Randomness comes only from the seeded `Rng`. Never call `Math.random()` in simulation code.
10. Avoid circular dependencies and needless abstractions.

## Component hierarchy

```
App (src/app/App.ts)
└─ GameLayout
   ├─ TopBar
   ├─ LeftSidebar            (villager roster)
   ├─ VillageViewport        (canvas, renderer, interaction overlay)
   ├─ RightSidebar
   │  ├─ VillagerProfile
   │  ├─ RelationshipPanel
   │  ├─ DiaryPanel
   │  └─ MemoryTimeline
   ├─ BottomActivityPanel    (village events, gossip feed, panchayat)
   └─ IntroOverlay
```

Parents create and update children. Children own their presentation and local interactions.

## Ownership

- **Developer 1, world and interface:** `src/app`, `src/features/*`, `src/styles`, the renderer, villager visuals, day/night, selection, profile, diary and relationship UI, gossip feed UI.
- **Developer 2, simulation and intelligence:** `src/simulation`, villager behaviour, needs, routines, conversations, relationships, memory, rumors, diary generation, Panchayat incidents.
- **Shared:** `src/contracts`, `src/data`. Changes need both developers.

## Design and architecture enforcement

Before any UI feature:
1. Read `docs/DESIGN.md`.
2. Use the tokens in `src/styles/tokens.css`. Do not add new colours, type sizes or spacing without a reason.
3. Reuse existing components and CSS classes.
4. Follow the component hierarchy above.

Before any simulation feature:
1. Read `docs/ARCHITECTURE.md`.
2. Follow the contracts and keep the simulation independent of the DOM.
3. Write tests for important behaviour.

Before changing project structure: inspect existing modules, check ownership, avoid breaking the other developer's modules, update the docs.

Diary entries must be built from real events (`sourceEventIds`), not canned lines. Catchphrases are flavour for the profile only.

Do not silently change the stack or architecture. All new work must keep Phulera's identity and visual consistency.

## Content rules

- Keep the humour affectionate and sarcastic, never cruel or aimed at real people or groups.
- Character names follow the *Panchayat* web series (see `docs/game-design/CAST.md`). Do not copy the show's dialogue or scenes, use its logos, or draw actor likenesses. No logos or likenesses of real organisations.
