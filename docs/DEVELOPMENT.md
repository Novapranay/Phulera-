# Development workflow

## Setup

```
npm install
npm run dev
```

Needs Node 22.18+ (tests run `.ts` files directly). Before opening a PR: `npm run typecheck && npm test && npm run build`.

## Two developers

| | Developer 1: World and interface | Developer 2: Simulation and intelligence |
|---|---|---|
| Owns | `src/app`, `src/features`, `src/styles`, renderer | `src/simulation` |
| Builds | layout, canvas village, character visuals, movement drawing, day/night, profile, diary and relationship UI, gossip feed | agents, needs, decisions, routines, conversations, relationships, memory, rumors, diary generation, Panchayat incidents |
| Reads | `WorldSnapshot` | `contracts` and `data` |

**Shared, change together:** `src/contracts/index.ts`, `src/data/*`.

## Rules of the road

1. Commit contracts and docs first. Both developers branch from the same contracts.
2. A contract change is its own small PR, reviewed by both, with `docs/ARCHITECTURE.md` updated.
3. Do not edit the other developer's folder without telling them.
4. Developer 2 can build and test the whole simulation without a browser. Developer 1 can build UI against the current snapshot, which already has villagers, relationships and a clock.
5. Keep the app runnable on every commit.

## Where things stand

The whole loop works end to end: twelve villagers from the lore docs follow weekday schedules, walk the roads, talk, trade, argue, make up, spread mutating rumours, write diaries from real memories, and face the Day 20 Gram Sabha. The UI matches the mockup (roster, map, profile with Overview / Relationships / Diary / Memories, event feed, issue card).

## Next steps

- Tune pacing and conversation variety by watching a few full runs at 4x.
- Add more rumour seeds and authored backstory memories from `docs/game-design/`.
- Mobile layout (the roster currently hides under 1040px with no replacement).
- Optional: sound-free polish such as more weather moods and ambient animals.
