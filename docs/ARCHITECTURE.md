# Architecture

## Layers

```
data (villagers, places, relationships, rumours, seed memories, debts)
  └─ contracts (all shared types, version 2)
       ├─ simulation  ── produces WorldSnapshot and SimEvents
       └─ features    ── read WorldSnapshot, never mutate it
            └─ app    ── wires engine + ui store + layout
```

- `src/contracts/index.ts` is the single source of truth for shared types: `VillagerProfile`, `VillagerState`, `Relationship`, `SimEvent`, `Memory`, `Rumor`, `DiaryEntry`, `OpenIssue`, `VillagePulse`, `Weather`, `WorldSnapshot`, `SimulationEngine`, `VillageRenderer`.
- `src/simulation` owns time, agents and events. It has no DOM and no UI imports, so it runs in Node tests.
- `src/features/village/renderer` draws a `WorldSnapshot` onto one Canvas. It does not know how the simulation works.
- `src/app/App.ts` is the only place that connects the engine to the UI store.
- The canonical lore is in `docs/game-design/`. `src/data/*` is generated from it by hand and must not contradict it.

## Simulation modules (`src/simulation`)

| Module | Job |
|---|---|
| `engine.ts` | Fixed-timestep loop, event bus, `serialize` / `restore` (version 2). |
| `world.ts` | Mutable world, `SimContext`, `remember`, `nudge`, relationship helpers, the calendar, the initial world. |
| `schedule.ts` | Weekday-aware schedule blocks (later blocks win) and today's plan. |
| `behaviour.ts` | Chooses what each villager wants now: routine, a need, or an errand (confront, issue, repair, visit, meeting). |
| `movement.ts` | Walks villagers along the road graph from `src/data/places.ts`. |
| `needs.ts` | Hunger, energy, social, happiness and their effect on mood and feeling. |
| `conversation.ts` | Meets, talks, trades, argues, reconciles. Every outcome writes a memory for each side and moves relationships and opinions. |
| `opinions.ts` | One-line opinions in the villager's own words, rebuilt from what happened. |
| `rumors.ts` | Wording ladders (V1..Vn), mutation (inflate, soften, correct), belief, hop trail, rumours born from witnessed scenes. |
| `issues.ts`, `meetings.ts` | The four open issues, the water-fund exposure meter, Saturday open meetings, the Day 20 Gram Sabha. |
| `weather.ts` | Weather derived from the seed. The first monsoon shower comes at the start of Day 12. |
| `diary.ts` | Composes a diary page at bedtime from that day's memories and cites their event ids. |

## Time

One tick is one game minute. The engine runs a fixed timestep: 1 tick per 50 real ms at 1x (a game day is about 72 seconds). Speeds are 1x, 2x, 4x. `advance(realDeltaMs)` runs whole ticks and caps catch-up at 400 ticks so a background tab cannot freeze on return. The game starts at 6:00 AM, Monday 9 June, Day 1.

## Events, memories, diaries

Everything that happens is a `SimEvent` with an id and an importance. Memories point at an `eventId`, carry a kind (E, W, T, R, I, M), the day and, for gossip, the `rumorId` and `sourceId`. Diary entries list `sourceEventIds`, and every cited id is one of that villager's own memories from that day. A quiet day produces an honest "nothing happened" page with no sources, never an invented story. Rumours keep the whole ladder and a `trail` of hops, so each version in circulation is traceable to who said it to whom.

## Randomness, determinism and saves

All simulation randomness uses the seeded `Rng` (mulberry32). There is no module-level mutable state in the simulation: even the memory id sequence lives in `world.internal`, so two simulations in one process with the same seed are identical (tested). `serialize()` stores the seed, RNG state, event counter and the whole world as plain JSON. `restore()` resumes identically (tested). The app autosaves to `localStorage` every 5 seconds and on page exit under `phulera:save:v2`. Bump the key and `version` when contracts change shape.

## Rendering

`VillageViewport` owns a `requestAnimationFrame` loop. Each frame: `engine.advance(dt)` then `renderer.render()`. The static scene (ground, roads, buildings, trees) is drawn once to an offscreen canvas at 2.6x and blitted every frame. Villagers, bubbles, weather, the day/night multiply tint and light glows are drawn live. The camera supports drag-pan, wheel zoom (1x to 3x) and a fit button. DOM panels refresh at 4 Hz from `App.ts`. Click selection goes through `renderer.hitTest()`.

## Testing

`npm test` runs `tests/*.test.ts` with Node's runner. Covered: data integrity, determinism, save/restore round trip, diary grounding, rumour traceability, conversations changing relationships, the Gram Sabha ending more than one way across seeds, and pure helpers. Canvas drawing is checked by eye.
