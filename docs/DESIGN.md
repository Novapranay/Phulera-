# Design system

Phulera should feel like a hand-painted village notice board: warm, cozy, a little cheeky. The layout follows the approved mockup: wooden title plaque with sky and hills behind it, parchment panels with thick tan borders, green pill tabs, one big village map in the middle.

## Layout

```
┌ plaque │ clock │ weather │ ............ │ pause │ 1x 2x 4x │ gear ┐
│ Villagers  │        village map (zoom, pan, fit)       │ profile  │
│ roster     ├───────────────────────────────────────────┤ tabs:    │
│            │ Village Events / Gossip / Panchayat / ... │ overview │
│            │ feed                  │ ongoing issue card│ ...      │
└────────────┴───────────────────────────────────────────┴──────────┘
```

Grid: 292px | 1fr | 372px, rows 92px | 1fr | 226px. Below 1280px the sidebars narrow, below 1040px the roster hides.

## Look

- **Palette** (`src/styles/tokens.css`): paper cream, mud, terracotta, marigold, neem green, wood brown, steel blue, night indigo, ink `#342b26`. Use the CSS variables, never raw hex in components.
- **Style:** flat shapes with a dark outline, no blur shadows (hard 3px bottom shadows instead), double-stroke dirt roads, small outlined villagers with a silhouette cue each (cap, glasses, mustache, bun, shawl, bindi, bald head).
- **Type:** system fonts only. Palatino-style serif for titles and diary text (it also covers Devanagari through system fallbacks), Trebuchet/Segoe for UI.
- **Shape:** rounded corners (`--radius-*`), 2 to 3px borders, buttons press down 3px when clicked.
- **Icons:** inline SVG built in `src/lib/icons.ts`. No icon library, no image files.
- **Portraits and mood faces:** drawn on small canvases in `src/features/portrait`.

## Village canvas

- Top-down with a slight oblique view on buildings (roof over front wall). Warm greens with soft tree clusters, dusty roads, terracotta and blue roofs.
- Landmarks: Panchayat Bhavan with a flag and Devanagari sign, chai tapri with a red awning and steam, the banyan with its chabutra in the square, the water tank on stilts, the school, kirana store, tailor shop, workshop, dairy, bus stop, Mahesh's fields, street lamps, and Thursday haat stalls.
- Selected villager gets a ring and a name tag. Speech bubbles show what people are saying or doing. Sleepers show as "Zz" at their door.
- **Day and night** (`daylight.ts`): a warm wash at the golden hours, an indigo multiply tint at night, lamp and window glows, and rain streaks and clouds when it rains.

## Voice

Sarcastic, affectionate, Hindi-English flavour. Empty states joke gently. Never mean, never about real people. All characters, names and art are original: the art direction notes were used for style only (flat outlined vectors, warm palette), not for characters or assets.

## Rules

1. Reuse tokens and existing classes before adding CSS.
2. Every control must do something real.
3. No image files, external fonts or icon libraries.
4. Keep text readable at the 1040px breakpoint.
5. Do not reuse a class name for two components. The profile's "doing" card and the bottom `.activity` panel once clashed.
