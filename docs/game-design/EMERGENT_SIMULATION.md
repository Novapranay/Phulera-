# Emergent Simulation

> **Cast note:** this document was written for an earlier original cast. The villagers are now the Panchayat-named twelve in [CAST.md](CAST.md), which also maps the old names to the new ones. The systems described here still apply.

The rules that let stories emerge without being scripted. This is the design for Developer 2's work; it is deliberately concrete so it can be turned into code and tests. Nothing here is implemented yet.

Related: [MEMORY_AND_DIARY.md](MEMORY_AND_DIARY.md), [GOSSIP_AND_RUMORS.md](GOSSIP_AND_RUMORS.md), [DAILY_LIFE.md](DAILY_LIFE.md), [STORYLINES.md](STORYLINES.md).

## 1. The causality loop

```
EVENT → OBSERVATION → INTERPRETATION → MEMORY → EMOTION → DECISION → ACTION → NEW EVENT
```

Every important event stores `causes: EventId[]` and a one-line `reason`. Any event can answer "why did this happen?" by walking its causes back to a scheduled event, a need, a deadline or an arrival. **No event may exist without a traceable cause.**

| Stage | Data | Owner |
|-------|------|-------|
| Event | `SimEvent` with slots | World |
| Observation | Who perceived which slots, fidelity | Perception |
| Interpretation | explanation and emotion per observer | Mind |
| Memory | `Memory` (kind, provenance, salience) | Memory |
| Emotion | mood and short-term emotion | Mind |
| Decision | chosen `Intent` with reason | Agent |
| Action | movement, speech, work, avoidance | World |

## 2. What creates events

1. **Scheduled world events:** the calendar (haat, meetings, buses), weather and seasons.
2. **Encounters:** two or more people in the same place at the same time.
3. **Character actions:** decisions produce actions that become events.
4. **Pressure:** failing needs, deadlines, debts falling due, a promise being late.
5. **Arrivals:** letters, officials, relatives, packages, phone calls.

Randomness is allowed only to choose between plausible circumstances (which exact minute the power trips, which shoe the stray dog steals). It may never invent a feud, a secret or a motive. If a conflict happens, a decision caused it.

## 3. How a villager decides

Decisions happen at **decision points**: every 10 game minutes, or earlier when interrupted (someone arrives, a need turns urgent, something is heard). Inputs, in order (this order is borrowed from the context pack):

1. **Situation:** where am I, who is here, what is urgent, public or private?
2. **Goal:** what do I want right now?
3. **Relationship:** how do I feel about the people involved?
4. **Group:** does this touch my family, allies, position?
5. **Personality and style:** how would I act on this?
6. **Recent history:** what just happened to me?

### Candidate intents

`Work`, `Eat`, `Rest`, `GoTo(place)`, `Socialise(person)`, `Chat`, `Gossip(rumour)`, `Complain`, `Request`, `Negotiate`, `Confront`, `Avoid(person)`, `Apologise`, `Help`, `Confide`, `SeekInfo`, `PursueGoal(goal)`, `WriteDiary`.

### Utility

`U(intent) = duty_pressure + need_urgency + goal_progress + relationship_pull − relationship_push + emotional_drive + opportunity + schedule_prior − risk`

- **Duty pressure:** obligations at their hours (see [DAILY_LIFE.md](DAILY_LIFE.md)).
- **Need urgency:** a need below its threshold makes its fix dominant.
- **Goal progress:** how much this intent advances an active goal.
- **Relationship pull and push:** affection, debt, loyalty, dislike, fear.
- **Emotional drive:** anger raises `Confront`, shame raises `Avoid`, worry raises `SeekInfo`.
- **Opportunity:** who is nearby right now.
- **Schedule prior:** the time-of-day routine (a soft bias, not a rule).
- **Risk:** social cost, probability of embarrassment, power of the other party.

The agent samples among the top options with a small, seeded noise (it prefers the best but is not a robot). Trait modifiers scale each term: a high `temper` multiplies emotional drive; high `honesty` penalises lying; high `ambition` boosts goals; high `gossip` boosts `Gossip`.

### Decision record (logged)

Each decision stores a record for the UI and debugging:

```
{ villagerId, tick, intent, target, mood, stance, reason_summary,
  relationship_delta: { otherId: number }, causes: [eventId] }
```

`stance` is one of `agree`, `disagree`, `uncertain`, `negotiate`, `refuse`, `avoid`, `confront`. Relationship deltas are small and only after meaningful interactions.

## 4. Conversations

**Who talks to whom.** A free villager picks a partner by `pull = affinity + familiarity + need_for_company + shared_context − awkwardness`. Both must be free or interruptible. A busy villager can refuse.

**What they talk about.** Candidate topics are scored by `salience × relevance_to_listener × willingness − risk`:

| Topic | Source | Typical talkers |
|-------|--------|-----------------|
| Small talk | Weather, food, the bus | Everyone |
| News just heard | A recent `T` or `W` memory | Ramesh, Pintu |
| Gossip | A rumour they hold | Ramesh, Bhola, Kamla |
| Complaint | An unresolved issue | Mahesh, Savitri |
| Request | A need or goal | Pintu, Gopal |
| Debt and money | Ledger | Chhotelal, Bhola |
| Politics | S03 state | Bhola, Kamla |
| Confidence | A burden | Kamla to Meena |
| Teaching | Skills or history | Harish, Sunita |
| Tease | Warm friendship | Gopal, Ramesh |

**Types and outcomes.** Each conversation yields: information transferred (with fidelity), relationship deltas, memory for each participant (from their own viewpoint), mood changes and possibly a new open issue. Conversations in public are also *observed* by bystanders (witnessed or overheard).

## 5. Relationship rules

Defaults per event type (affinity / trust / respect; signs show direction, magnitudes are typical):

| Event | Affinity | Trust | Respect |
|-------|---------:|------:|--------:|
| Kept a promise | +0.05 | +0.08 | +0.04 |
| Broke a promise | -0.06 | -0.12 | -0.05 |
| Helped in need | +0.08 | +0.06 | +0.04 |
| Public humiliation | -0.15 | -0.10 | -0.05 |
| Told a secret that was shared in trust | -0.15 | -0.30 | -0.10 |
| Honest admission of fault | +0.03 | +0.10 | +0.08 |
| Shared meal or chai | +0.02 | +0.01 | 0 |
| Caught lying | -0.08 | -0.20 | -0.10 |
| Gift or favour | +0.05 | +0.03 | +0.01 |
| Rumour believed about X | -0.04 (max) | -0.03 | -0.02 |

- **Asymmetry:** feelings change only for the person affected, unless the actor also witnesses the harm.
- **Memory of relationship:** a new event is weighed against history. A friend's one lie costs less than a stranger's.
- **Bands for display:** Close, Warm, Neutral, Cold, Hostile (thresholds in [MEMORY_AND_DIARY.md](MEMORY_AND_DIARY.md)).

## 6. Conflict ladder and reconciliation

Levels:

| Level | State | Typical behaviour |
|-------|-------|-------------------|
| 0 | Mild tension | A short answer, a raised eyebrow |
| 1 | Cold shoulder | Avoiding eye contact and the person's tea stall |
| 2 | Sharp words | Sarcasm, pointed remarks |
| 3 | Public argument | A quarrel in front of others |
| 4 | Formal complaint | Takes it to the Panchayat |
| 5 | Lasting feud | Refuses to speak; recruits allies |

**Escalate when:** a new insult or betrayal occurs; a bystander takes sides; pride is on the line; temper is high; the issue has been deferred more than twice.
**De-escalate when:** an apology is credible (the apologiser pays a cost); a mediator (Meena, Harish) intervenes; shared hardship demands cooperation; a shared meal or the Khichdi reminds people of the village; time passes; the original cause is removed.
**Hard to reverse:** betrayal of a confidence, public shaming of someone in front of their children, and lying about someone's livelihood. Reconciliation after these needs a stronger gesture and more time.

## 7. How storylines evolve

A storyline is a set of **open issues** (what is unresolved), each with **parties**, **pressure** (deadline, severity, carry-overs) and **resolution conditions**. A storyline never scripts what happens. It does three things:

1. **Biases goals.** Parties of an open issue with high pressure get a goal ("get the pump fixed", "keep the secret") with a strong weight.
2. **Provides stages.** The state (for example, "secret known to 4 people") unlocks new decision options (confess, blackmail, warn).
3. **Checks resolution.** If the conditions hold, the issue closes and writes a lasting memory and consequences.

New storylines appear when events create new open issues: "Ramesh owes Meena an apology", "Savitri wants compensation", "Pintu told something he should not have".

## 8. Guard rails

- **No knowledge without a source.** `learn(villager, claim, source, tick)` is the only way a belief is created. A test enumerates every belief and verifies a source event exists.
- **No teleporting.** Movement takes time (walking times in [VILLAGE_LOCATIONS.md](VILLAGE_LOCATIONS.md)).
- **Money is conserved.** Every transfer is an event with a payer and payee.
- **No automatic agreement.** Characters may misunderstand, disagree, hesitate, negotiate, change the subject or refuse. A good relationship does not guarantee agreement; a bad one does not forbid cooperation.
- **Characters are not omniscient.** Each knows only what they plausibly know.
- **Do not turn people into plot devices.** Every person has their own goal, agency and bad days (see guardrails in [CHARACTERS.md](CHARACTERS.md)).

## 9. Determinism and tuning

- Fixed 1-minute tick (existing engine), seeded RNG (existing), decision points every 10 minutes.
- Every threshold above lives in one `tuning` table so it can be adjusted without touching code paths.
- The same seed and the same player input produce the same village.

## 10. Test plan

| Test | What it proves |
|------|----------------|
| Knowledge audit | Every belief has a source event; no belief appears from nowhere |
| Schedule adherence | On a calm day, at least 85% of obligations are met on time |
| Causality | Every non-scheduled event has at least one cause |
| Rumour fidelity | A rumour's truthfulness falls under inflation and rises under correction |
| Memory | Decay, rehearsal and slot fading behave as specified |
| Relationship bounds | Values stay in range; small steps; asymmetry |
| Reproducibility | Two runs with the same seed match exactly |
| Diary grounding | See [MEMORY_AND_DIARY.md](MEMORY_AND_DIARY.md) |
| Storyline reachability | Each storyline can reach at least two different endings in 200 seeded runs |

## 11. Contract changes needed (next phase)

The current `src/contracts/index.ts` is a foundation placeholder. To build this design:

| Area | Change |
|------|--------|
| `Occupation` | Replace with: `panchayat-secretary`, `sarpanch`, `deputy-sarpanch`, `tea-stall-owner`, `farmer`, `teacher`, `grocer`, `electrician`, `tailor`, `retired-postmaster`, `student`, `dairy-owner` |
| `VillagerProfile` | Add `nickname`, `gender`, `family`, `secrets`, `goals`, `voice` |
| `Personality` | Add `discretion`, `courage`, `patience` (Meena high discretion, Raghav low courage) |
| `Relationship` | Add `familiarity`; keep `opinion` |
| `Memory` | Add `kind`, `provenance`, `slots`, `interpretation`, `emotion`, `confidence`, `storylineIds` |
| New `Belief` | Proposition, confidence, source |
| New `Goal`, `Obligation` | Needed for the decision loop |
| `Rumor` | Add a transmission log: `{fromId, toId, tick, placeId, version}[]` and `version` history |
| `SimEvent` | Add `causes: string[]`, `reason`, new kinds (`conflict-escalated`, `confided`, `promise-kept`, `promise-broken`, `meeting-phase`, `arrival`) |
| New `Storyline` | Open issues, pressure, resolution conditions |
| `Place` | Replace the foundation places with the 14 in [VILLAGE_LOCATIONS.md](VILLAGE_LOCATIONS.md) |
| New `CausalLink` | Debug and UI explainer |

All contract changes go through one PR reviewed by both developers.
