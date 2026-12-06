# Architecture

## Layers

```
data (villagers, places, seed relationships)
  └─ contracts (all shared types)
       ├─ simulation  ── produces WorldSnapshot and SimEvents
       └─ features    ── read WorldSnapshot, never mutate it
            └─ app    ── wires engine + ui store + layout
```

- `src/contracts/index.ts` is the single source of truth for shared types: `VillagerProfile`, `VillagerState`, `Relationship`, `SimEvent`, `Memory`, `Rumor`, `DiaryEntry`, `WorldSnapshot`, `SimulationEngine`, `VillageRenderer`.
- `src/simulation` owns time, agents and events. It has no DOM and no UI imports, so it can run in Node tests.
- `src/features/village/renderer` draws a `WorldSnapshot` onto one Canvas. It does not know how the simulation works.
- `src/app/App.ts` is the only place that connects the engine to the UI store.

## Time

One tick is one game minute. The engine runs a fixed timestep: 1 tick per 50 real ms at 1x (a game day is about 72 seconds). Speeds are 1x, 2x, 4x. `advance(realDeltaMs)` runs whole ticks and caps catch-up at 400 ticks so a background tab cannot freeze on return. The game starts at 6:00 AM on day 1.

## Events, memories, diaries

Everything that happens is a `SimEvent` with an id. Memories point at an `eventId`. Diary entries list `sourceEventIds`. Rumors point at a `sourceEventId` and carry a `truthfulness` that drops as they mutate while spreading. This chain is what makes a diary "grounded in what really happened".

## Randomness and saves

All randomness uses the seeded `Rng` (mulberry32). `serialize()` stores the seed, RNG state, event counter and the whole world as JSON. `restore()` resumes identically (tested). The app autosaves to `localStorage` every 5 seconds and on page exit, under the key `phulera:save:v1`. Bump the key and `version` when contracts change shape.

## Rendering

`VillageViewport` owns a `requestAnimationFrame` loop. Each frame: `engine.advance(dt)` then `renderer.render()`. DOM panels refresh at 4 Hz from `App.ts` and skip work when nothing changed. Click selection goes through `renderer.hitTest()`.

## Current status

The foundation is built: engine clock, events, saves, UI, canvas village, day/night, selection. **Villager behaviour is not implemented yet.** Villagers stand at home, and memories, diaries, rumors and relationship opinions are empty. Developer 2 builds that next, against the existing contracts.

## Testing

`npm test` runs `tests/*.test.ts` with Node's runner. Cover simulation behaviour, determinism, save/restore and pure helpers. Canvas drawing is checked by eye.
