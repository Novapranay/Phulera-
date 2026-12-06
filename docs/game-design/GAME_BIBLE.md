# Phulera: Game Bible

> **Cast note:** this document was written for an earlier original cast. The villagers are now the Panchayat-named twelve in [CAST.md](CAST.md), which also maps the old names to the new ones. The systems described here still apply.

**A village full of stories.** Twelve residents. Fourteen places. Thirteen live storylines. One shared history. Nobody is scripted.

## 1. What Phulera is

Phulera is an autonomous village simulation set in a fictional gram panchayat in contemporary rural north India. You do not run the village. You **watch** twelve people live in it, and you discover the stories that grow from what they do, say, hear, remember and get wrong.

**Genre:** social-life simulation, autonomous characters, village comedy-drama, emergent storytelling.
**Atmosphere:** the warmth, bureaucracy, local politics and everyday humour of village life. The villagers carry the character names of the *Panchayat* web series (see [CAST.md](CAST.md)). Everything they say and do here is our own: we do not reuse the show's dialogue, plots or scenes.

## 2. Design pillars

1. **History before Day 1.** Phulera opens with relationships, debts, secrets and unfinished arguments already in place.
2. **People, not statistics.** Everyone has contradictions, bad days, private goals and a way of speaking.
3. **Stories must have causes.** Every important event can be explained by what someone saw, felt, believed and decided.
4. **Gossip is a mechanic.** Information moves only through witnesses and conversations, and changes as it moves.
5. **Memory is personal.** Two people at the same event remember and write different things.
6. **Small is interesting.** Two people not speaking can be more compelling than a big crisis.
7. **The village goes on without you.** It lives whether or not anyone is watching.
8. **Warm, never cruel.** Humour is affectionate and political satire is gentle.

## 3. The experience

### You can

- **Watch** the village from above in a cozy day-night cycle.
- **Select** any villager and read how they feel, what they want and what worries them.
- **Explore relationships:** who likes, trusts, respects or avoids whom, and why.
- **Read diaries,** written from what that villager actually saw and heard.
- **Follow conversations** as they happen, and read a feed of village events.
- **Follow rumours:** see who told whom, what changed, and what is true.
- **Inspect Panchayat incidents** and open village problems.
- **Track the village** through Progress, Trust and Harmony readouts.
- **Pause and change speed** (1x, 2x, 4x).

### Later, limited intervention

The player can nudge circumstances, never minds:

- Call a village gathering.
- Make a public announcement.
- Create an unexpected situation (a visit, a delivery, a power cut).
- Influence a community decision (for example, ask for a vote).

Rules: interventions create events, not feelings. Villagers decide how to react. They may ignore, misunderstand or resent them. A villager's private thoughts are never set by the player.

## 4. Core loop (one village day)

```
Wake → work → needs and obligations → encounters → conversations
   → opinions, memories, rumours → decisions → new events → diary at night
```

A day in Phulera is about 72 real seconds at 1x. Players should be able to watch one conversation, pause, inspect the participants, and read each person's different view.

## 5. The world in one paragraph

Phulera sits 14 km from the block town of Kheripur: about 1,100 people, five tolas, a banyan chabutra in the square, a tin-roofed chai tapri that is the real parliament, a Panchayat Bhavan with flickering lights, a school with a three-foot-high wall, a water tank that has been dry for 19 days, and a Sarpanch who has just taken ₹35,000 she did not have the right to take. It is the second week of June. The monsoon is late. Everyone is waiting for something.

## 6. Cast at a glance

| # | Villager | Role | One line |
|---|----------|------|----------|
| 1 | Raghav Mishra | Panchayat Secretary | Competent, lonely, signed something he should not have. |
| 2 | Kamla Devi | Sarpanch | A strategist with a secret and a ghost to live up to. |
| 3 | Bhola Yadav | Deputy Sarpanch | Loud, ambitious, hiding an old signature and a big debt. |
| 4 | Ramesh Kushwaha | Tea stall owner | Everyone's radio; cannot keep a secret for a day. |
| 5 | Mahesh Patel | Farmer | Honest, stubborn, half-guilty about a secret tap. |
| 6 | Sunita Sharma | Teacher | Brave, sharp, unaware her wall is built on borrowed money. |
| 7 | Chhotelal Gupta | Shopkeeper | Holds the red ledger and the village's secrets. |
| 8 | Gopal Tiwari | Electrician | Brilliant, late, afraid. |
| 9 | Meena Chauhan | Tailor | Hears everything; hasn't opened one letter. |
| 10 | Harish Shukla | Retired postmaster | A long memory and a bundle of old receipts. |
| 11 | Pintu Verma | Student | Hears everything, understands half, wants to leave. |
| 12 | Savitri Pal | Dairy owner | No time for nonsense; her name is her business. |

## 7. Design influences

The design draws structural ideas from a character-context pack the project owner supplied for a village-politics game. We used **structure**, not characters:

- Group circles and group attitudes alongside one-to-one relationships.
- Per-character guardrails ("don't make them only this") and gameplay hooks.
- A fixed order of inputs for decisions (situation, goal, relationship, group, personality, history).
- Small, bounded relationship changes after meaningful interactions only.
- A structured decision record for logs.
- Three read-out indicators (Progress, Trust, Harmony).
- "Declare one snapshot and stay consistent."
- An outside political actor that matters occasionally but never appears in every scene.

## 8. Document map

| Doc | Purpose |
|-----|---------|
| [WORLD_BIBLE.md](WORLD_BIBLE.md) | Place, economy, culture, history |
| [CHARACTERS.md](CHARACTERS.md) | Twelve biographies and guardrails |
| [RELATIONSHIPS.md](RELATIONSHIPS.md) | All 66 pairs and their reasons |
| [CHARACTER_RELATIONSHIP_MATRIX.md](CHARACTER_RELATIONSHIP_MATRIX.md) | Seed numbers and group attitudes |
| [GOSSIP_AND_RUMORS.md](GOSSIP_AND_RUMORS.md) | 18 opening rumours and rules |
| [STORYLINES.md](STORYLINES.md) | 13 interlocking storylines |
| [DAILY_LIFE.md](DAILY_LIFE.md) | Needs, jobs and schedules |
| [PANCHAYAT_SYSTEM.md](PANCHAYAT_SYSTEM.md) | Government, meetings, elections |
| [MEMORY_AND_DIARY.md](MEMORY_AND_DIARY.md) | How memory and diaries work |
| [EMERGENT_SIMULATION.md](EMERGENT_SIMULATION.md) | Decisions, conversations, causality |
| [VILLAGE_LOCATIONS.md](VILLAGE_LOCATIONS.md) | Fourteen places |
| [EVENTS_AND_CALENDAR.md](EVENTS_AND_CALENDAR.md) | Calendar and 26 events |
| [INITIAL_WORLD_STATE.md](INITIAL_WORLD_STATE.md) | Day 1 state: facts, rumours, money |
| [NARRATIVE_GUIDELINES.md](NARRATIVE_GUIDELINES.md) | Tone and writing rules |

## 9. Build roadmap (suggested)

1. **Contracts and data.** Update contracts; replace placeholder villagers and places with the canon here; seed facts, rumours, obligations.
2. **Living day.** Schedules, needs, movement along lanes, day-night, obligations.
3. **Encounters and talk.** Co-location, conversations, topics, relationship changes.
4. **Memory and rumour.** Observation, memory kinds, rumour spread and mutation.
5. **Diary.** Grammar-based generation with grounding tests.
6. **Panchayat and storylines.** Meetings, Gram Sabha, open issues and pressure.
7. **Polish and intervention.** Speech bubbles, hover cards, limited interventions, sound-free ambience.

**Done for a first playable:** twelve villagers keep their days; at least three meetings, two rumours with visible mutation, five relationship changes, and three diaries per day, all traceable to events; the Day 20 Gram Sabha can end in at least two different ways.

## 10. What this game is not

Not a city-builder. Not a morality scorecard. Not a scripted visual novel. Not a place where the player decides what people feel.
