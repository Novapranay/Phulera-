# Design system

Phulera should feel like a hand-painted village notice board: warm, cozy, a little cheeky.

## Look

- **Palette** (see `src/styles/tokens.css`): paper cream, terracotta, marigold, neem green, chai brown, night indigo. Use the CSS variables, never raw hex in components.
- **Type:** system fonts only. Palatino-style serif for titles and diary text (it also covers Devanagari through system fallbacks), Trebuchet/Segoe for UI.
- **Shape:** rounded corners (`--radius-*`), flat 2px borders, a hard bottom shadow instead of blur. Buttons press down 3px when clicked.
- **Spacing:** 4px scale (`--space-1` to `--space-6`).

## Village canvas

- Top-down, warm greens with a subtle checker pattern. Dusty roads, terracotta roofs.
- Landmarks: Gram Panchayat Bhavan (yellow wall, red roof, Devanagari sign, flag), chai tapri with red awning, village square with a banyan, water tank on stilts, school with tricolour flag, kirana store, fields, eleven houses.
- Villagers are small rounded bodies in their own colour with a head and a soft shadow. The selected villager gets a ring and a name tag.
- **Day and night** (`daylight.ts`): dawn 5 to 7, dusk 17:30 to 20:00. Warm orange wash at the golden hours, indigo wash at night, house windows glow when it is dark.

## Voice

Sarcastic, affectionate, Hindi-English flavour (Hinglish). Empty states joke gently ("No complaints filed. This will not last."). Never mean, never about real people.

## Rules

1. Reuse tokens and existing classes before adding CSS.
2. Every control must do something real.
3. No image files, external fonts or icon libraries. Emoji are fine.
4. Keep text readable at the 1000px breakpoint (left sidebar hides below it).
