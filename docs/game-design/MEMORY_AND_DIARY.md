# Memory and Diary

> **Cast note:** this document was written for an earlier original cast. The villagers are now the Panchayat-named twelve in [CAST.md](CAST.md), which also maps the old names to the new ones. The systems described here still apply.

Memory is what makes twelve agents into twelve people. This document defines what a memory is, how it forms, fades and bends, how it changes relationships, and how a diary is generated from it. The golden rule: **a villager can only remember or write what they actually saw, did or were told.**

Related: [EMERGENT_SIMULATION.md](EMERGENT_SIMULATION.md) (the causality loop), [GOSSIP_AND_RUMORS.md](GOSSIP_AND_RUMORS.md) (how told information moves).

## 1. Six kinds of memory

| Kind | Code | Meaning | Example |
|------|------|---------|---------|
| Experienced | `E` | Something that happened to them or that they did | Mahesh shouting at the meeting |
| Witnessed | `W` | They saw or heard it directly | Ramesh watching the argument from the back |
| Told | `T` | Another person described it to them | Harish hearing Ramesh's version |
| Rumour | `R` | Information with a shaky source or version | "The Sarpanch kept the pump money" |
| Inferred | `I` | Their own conclusion from clues | Bhola working out the wall cost |
| Mistaken | `M` | A belief that differs from the source event (the engine knows; the villager does not) | Pintu's "Sarpanch's own wall" |

Mistaken memories are not an error state. They are how misunderstandings work. The engine always keeps the link to the real event so it can later reveal the difference.

## 2. From event to memory

```
EVENT (has slots: who, what, amount, place, time, motive, outcome)
  → OBSERVATION   who could perceive it, with what fidelity per slot
  → INTERPRETATION  what it means to this person, given traits and beliefs
  → MEMORY        stored if salience ≥ 0.15
```

**Who observes.** Anyone in the same place with line of sight (witnessed); anyone within earshot who is not part of the conversation (overheard, with lower fidelity); anyone told later by a participant (told). Anyone else gets nothing.

**Fidelity.** Each slot has fidelity 0 to 1. Direct participants: 0.9 to 1. Witnesses: 0.7 to 0.9. Overhearers: 0.3 to 0.6 and may swap or drop slots (Pintu hears "wall" and not "school"). Told information inherits the teller's fidelity minus a mutation.

**Interpretation.** A function of the observation, prior beliefs about the people involved, the observer's traits, and their current mood. It produces an `explanation` ("she is hiding something", "he is just tired") and an `emotion`. Two observers of the same event interpret it differently.

## 3. A memory record

| Field | Meaning |
|-------|---------|
| `id`, `villagerId`, `tick` | Identity and when it formed |
| `eventId` | The real event it comes from (or `null` for pure inference) |
| `kind` | E, W, T, R, I or M |
| `provenance` | Chain of `{from, tick, placeId, version}` for T and R |
| `slots` | What they actually hold, with fidelity per slot |
| `interpretation` | Their explanation in plain terms |
| `emotion` | Valence (-1 to 1), arousal (0 to 1), tag (anger, fear, shame, joy, pride, worry, relief, amusement) |
| `salience` | 0 to 1, how likely to be recalled |
| `confidence` | 0 to 1, how sure they are |
| `subjectIds` | Who it is about |
| `storylineIds` | Which storylines it touches |
| `lastRecalledTick` | For rehearsal |

## 4. Importance (salience)

`salience = type_weight × relevance × emotional_intensity × novelty`

- **Type weight:** E 1.0, W 0.8, T 0.6, R 0.45, I 0.7.
- **Relevance:** doubles if it involves themselves, a loved one, their money, their job or an active goal.
- **Emotional intensity:** arousal-driven; shame and fear stick hardest.
- **Novelty:** repeated routine events (the same tea every day) fall to near zero unless something is different.

Below 0.15 the event is forgotten at once. Above 0.7 it is "core" and can change opinions.

## 5. Decay and rehearsal

- **Half-life of salience:** E 20 days, W 12, T 6, R 4. High-arousal memories decay three times slower.
- **Slots fade before the gist:** numbers and names fade first; the feeling of "I was insulted" remains after the words are gone.
- **Rehearsal:** every recollection (telling someone, writing a diary entry) restores some salience and may distort a slot.
- **Trait multipliers:** Harish and Chhotelal remember numbers longer; Gopal and Pintu forget details faster; Mahesh holds grudges (grievance memories decay half as fast); Ramesh remembers conversations but not their sources.
- **Forgetting is an event:** a villager can forget something important and the story changes.

## 6. Recollection (what comes to mind)

When a villager needs a memory (to chat, decide, write), candidates are scored:
`recall = salience × recency_boost × relevance_to_now × mood_congruence`
Angry people recall slights; anxious people recall risks; happy people recall kindness. Recall can be wrong (see misinterpretation).

## 7. Misinterpretation

A villager misreads an event when their prior beliefs, a missing slot, or an emotion tips the explanation. Examples that must be possible:

- **Pintu:** hears "wall" and "money" in the Bhavan and decides it is the Sarpanch's own house.
- **Bhola:** reads Raghav's careful silence as a conspiracy.
- **Mahesh:** hears "pending" as "refusing".
- **Raghav:** reads Sunita's friendliness as only friendship (correctly) and then doubts it.
- **Ramesh:** hears a joke as an order.

## 8. Beliefs (separate from memories)

A belief is a proposition with a confidence ("Kamla took the pump money", 0.6). Beliefs are built from memories weighted by source trust. When memories conflict, trust decides. Beliefs drive decisions; memories feed beliefs.

## 9. Memories change relationships

For each new memory about person X:
`Δaffinity = valence × salience × kind_weight × sensitivity`
`Δtrust` and `Δrespect` use their own event-type table. Rules:

- **Small steps.** Typical Δ is 0.02 to 0.08. A betrayal might be -0.3.
- **Meaningful interactions only.** Small talk changes nothing.
- **Clamp** to -1..1 for affinity and 0..1 for trust and respect.
- **Display bands** (for the UI): Close ≥ 0.6, Warm 0.2 to 0.6, Neutral -0.2 to 0.2, Cold -0.6 to -0.2, Hostile ≤ -0.6.
- **Rumour-induced change** is weaker than witnessed change and corrected when disproved.
- **Asymmetry.** If A betrays B, only B changes (unless A witnesses their own guilt).

## 10. Diary

### When and how

Each villager writes at the end of the day (after dinner, 20:30 to 23:00), in their own medium and voice: Harish in a cloth-bound notebook, Raghav in a phone note, Savitri in an account book margin, Pintu as voice notes transcribed, Sunita in a school register at the back, Kamla in Shiv Prasad's old diary, and so on. Missing a day is allowed (exhausted, angry, or nothing to say).

### Generation algorithm

1. **Select.** Take memories formed that day plus up to one older memory that was triggered. Rank by salience × mood-congruence. Keep 3 to 5.
2. **Order.** By emotional weight, not clock time, for characters who vent; by clock time for orderly ones (Raghav, Harish).
3. **Compose each paragraph** from six moves, each using real data from the memory:
   - **What happened:** the slots they hold (and only those).
   - **Who:** the people, in the villager's own names for them.
   - **Interpretation:** their `interpretation` field.
   - **Feeling:** their `emotion` tag, filtered through their vocabulary.
   - **Belief now:** the belief the memory moved.
   - **Intention:** the top goal or decision they will act on.
4. **Voice.** Apply the character's voice fingerprint (section 11): sentence length, language mix, address terms, humour.
5. **Cite.** Store `sourceEventIds` for every paragraph.
6. **Quiet days.** If nothing scored high, write a short entry from real state (needs, weather, schedule, a small observation). Still no invention.

### Hard rules

- Every entry has at least one `sourceEventId`, or it is marked as a state-only entry.
- No sentence may refer to a fact the writer does not hold.
- Two witnesses of one event must be able to write **different** accounts.
- No fixed lines reused for different events. Phrases come from a grammar with slots, not from a catalogue of prewritten diary sentences.
- A diary may be wrong (mistaken memory) but must never be random.

### Quality test (automated)

For a sample of 200 generated entries: 100% cite events; 0 mention unknown facts; at least 70% of event-pair entries about the same event differ in interpretation; no sentence repeats more than twice across a villager's diary.

## 11. Voice fingerprints

| Villager | Voice |
|----------|-------|
| Raghav | Orderly. English office words ("file", "pending", "audit"), dry asides, numbered thoughts. |
| Kamla | Warm, careful, "hum" and "dekhte hain", names favours, never states the secret directly. |
| Bhola | Dramatic, rhetorical questions, claims credit, flashes of shayari. |
| Ramesh | Chatty, nicknames, exclamations, forgets sources. |
| Mahesh | Short, blunt sentences about weather, water and money. |
| Sunita | Precise, ironic, quotes books, ends with a resolution. |
| Chhotelal | Numbers first, then a one-line moral. |
| Gopal | Jokes, excuses, promises to "do it tomorrow", genuine regret in the last line. |
| Meena | Observational, gentle, detail from fittings, leaves things unsaid. |
| Harish | Dated entries, long sentences, historical comparisons, kind but unforgiving. |
| Pintu | Short, fast, slang, questions to himself, exaggerates. |
| Savitri | Accounts and verdicts: "Milk 62 L. Gopal: no." |

## 12. Illustration (not templates)

One real incident, two honest accounts, to show the range the generator must support. These are illustrations of *what the system should be able to say*, not strings to store.

**Incident.** At the Day 6 meeting, Mahesh demands to know where the pump money went, and Raghav says the sanction exists but "formalities are pending".

*Mahesh (E, anger, belief: they are hiding it).* "Told them again about the pump. Raghav said pending. Pending since when? My nursery is drying. Kamla ji nodded like she was at a wedding. Tomorrow I'll go to the Block myself."

*Raghav (E, shame and dread, belief: it will come out).* "Meeting. Mahesh asked about the sanction. I said 'pending'. Technically correct, but I felt the word go off in my mouth like a bad egg. Kamla ji did not look at me. 16 days to the UC. Tell her tonight or Monday."

Two memories, one event, different interpretations, different intentions. That is what "diary written from what really happened" means.
