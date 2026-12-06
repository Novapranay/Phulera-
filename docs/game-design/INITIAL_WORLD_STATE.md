# Initial World State

> **Cast note:** this document was written for an earlier original cast. The villagers are now the Panchayat-named twelve in [CAST.md](CAST.md), which also maps the old names to the new ones. The systems described here still apply.

The exact state of Phulera at **Day 1, Monday 9 June, 06:00**. This is the data seed for the simulation. Everything here agrees with [CHARACTERS.md](CHARACTERS.md), [WORLD_BIBLE.md](WORLD_BIBLE.md), [GOSSIP_AND_RUMORS.md](GOSSIP_AND_RUMORS.md) and [STORYLINES.md](STORYLINES.md).

**Snapshot rule (borrowed from the context pack):** the game starts from one declared snapshot and never mixes events from other moments. The past is only the timeline in the World Bible.

## 1. Conditions

- **Weather:** clear, 29°C at 06:00, forecast 42°C. No rain for 23 days.
- **Water:** overhead tank dry for 19 days; Pani Chowk hand pump slow and sandy.
- **Power:** on; trips likely in the evening.
- **School:** closed (summer break to Day 22).
- **Day type:** Monday, no haat, no meeting.
- **Village mood:** tense but ordinary; everyone is waiting for something (water, a grant, a result).

## 2. The twelve at 06:00

| Villager | Place id | Doing | Mood (-1..1) | Cash ₹ | Top worry | Active goal |
|----------|----------|-------|-------------:|-------:|-----------|-------------|
| Raghav | `panchayat-bhavan` | Asleep (wakes 06:30) | -0.1 | 3,400 | UC and the signature he gave | Get the UC filed |
| Kamla | `kamla-house` | Feeding the cow | 0.0 | 18,000 | The grant has not come | Replace the ₹35,000 quietly |
| Bhola | `bhola-house` | Waking | 0.2 | 25,000 | His debt, the old papers | Make the water money a public question |
| Ramesh | `chai-tapri` | Lighting the stove (open 06:00) | 0.3 | 1,100 | The bulldozer rumour | Keep the stall safe |
| Mahesh | `mahesh-farm` | Checking the nursery | -0.4 | 2,300 | No water; Rekha away | Get water; hide the tap |
| Sunita | `school` (quarter) | Reading | 0.1 | 7,000 | The wall and the roof | Get ready for reopening |
| Chhotelal | `kirana` (upstairs) | Counting the ledger | 0.0 | 60,000 | Month-end collections | Collect before the monsoon |
| Gopal | `workshop` (behind) | Asleep | -0.1 | 400 | Savitri's cooler, the licence rumour | Avoid Savitri until it is fixed |
| Meena | `tailor-shop` (upstairs) | Getting Chinku ready | -0.1 | 2,800 | The unopened letter | Open the shop; avoid the letter |
| Harish | `square` | Returning from the banyan walk | 0.0 | 5,500 | The house and Vikas | Keep the house |
| Pintu | `chai-tapri` | Carrying kettles | 0.2 | 2,100 | The form; the "failed" joke | Collect the documents |
| Savitri | `dairy` | Milking | -0.3 | 30,000 | The milk rumour; the cooler | Fix the cooler; clear her name |

Needs at start: all between 0.55 and 0.85 except `energy` 0.5 for Ramesh, Savitri and Mahesh (up since 04:00) and `comfort` 0.45 for everyone (heat, water). Fine detail is set by the seeded RNG.

## 3. Facts ledger (single source of truth)

**Codes.** K = knows the truth. P = knows part of it. S = suspects. B = believes a wrong version. Blank = unaware.

| Id | Fact | K | P | S | B |
|----|------|---|---|---|---|
| F01 | ₹60,000 water sanction was credited on Day -42 | Kamla, Raghav | Gopal, Meena | Bhola, Chhotelal | Mahesh, Ramesh, Pintu (garbled) |
| F02 | ₹35,000 was withdrawn on Day -30 for the school wall | Kamla, Raghav, Meena | Chhotelal | Bhola, Gopal, Mahesh | Pintu, Ramesh (own wall) |
| F03 | No pump parts have been ordered; ₹25,000 remains | Kamla, Raghav | Gopal | Bhola, Mahesh | Ramesh (V2) |
| F04 | The UC for the water fund is due Day 22 | Raghav, Kamla | | Bhola | |
| F05 | The Gram Sabha on Day 20 will read the accounts | Everyone (public date) | | | |
| F06 | Kamla plans to repay from the school grant | Kamla | Raghav, Meena | | |
| F07 | Mahesh's T-joint steals about 15% of the village flow | Mahesh, Gopal | | Raghav, Ramesh, Bhola | |
| F08 | Raghav applied for a transfer two months ago | Raghav | Ramesh, Chhotelal, Bhola | | |
| F09 | The Y-9 temple-platform diversion and Harish's copies | Harish, Bhola | Kamla | Chhotelal | |
| F10 | Chhotelal's ledger balances (see matrix) | Chhotelal | Each debtor (their own) | Kamla | |
| F11 | The chiller failed on Day -3; 80 L wasted; Gopal promised the fix by Day -10 | Savitri, Gopal | Ramesh | | Others (R09) |
| F12 | Vikas hired a dealer to value Harish's house | Harish | Chhotelal, Ramesh, Bhola | | |
| F13 | Sunita applied for a transfer; her father is pressing marriage | Sunita | Pintu, Geeta | Raghav | R05 holders |
| F14 | Bhola has drafted a no-confidence letter (4 of 11) | Bhola, Dhaniram | Chhotelal, Kamla, Ramesh | Harish | |
| F15 | Pintu needs documents and ₹1,200 by Day 24 | Pintu, Sunita, Ramesh | Raghav | | |
| F16 | Gopal holds no formal wireman licence | Gopal, Raghav, Kamla, Bhola | Chhotelal, Savitri | | |
| F17 | Ramesh's stall is on Panchayat land; no removal order exists | Kamla, Raghav | Bhola | | Ramesh, Pintu, Geeta |
| F18 | A registered letter from Suresh reached Meena Day -2 | Meena | Rajan, Harish, Shanti Devi | | |
| F19 | Bhola posted "Where is the pump money?" on the group on Day -1 | Everyone in the group | Kamla, Raghav (screenshots) | | |
| F20 | Shiv Prasad's old register (with Y-9 entries) is in Kamla's almirah | Kamla | | Harish | |

## 4. Rumours at the start

Who holds which version (see [GOSSIP_AND_RUMORS.md](GOSSIP_AND_RUMORS.md) for text).

| Rumour | Holders and version |
|--------|--------------------|
| R01 | Gopal V1 (source), Mahesh V2, Bhola V2, Ramesh V3, Pintu V3 |
| R02 | Pintu V1 (source), Ramesh V1, Chhotelal V1, Bhola V2 |
| R03 | Rekha V1 (source, away), Geeta V2, Ramesh V2 |
| R04 | Gopal V1 (source), Ramesh V3, Pintu V3, Geeta V3 |
| R05 | Pintu V1 (source), Geeta V2, Ramesh V2, Savitri V2, Kamla V3 |
| R06 | Chhotelal V1 (source), Ramesh V2, Bhola V2 |
| R07 | Birju V1 (source), Ramesh V2, Pintu V2, Geeta V2 |
| R08 | Aarti V1 (source), Pintu V1, Ramesh V2, Geeta V2, Kamla V2 |
| R09 | Sumitra V1 (source), Geeta V2, Munna V2, Chhotelal V2, Bhola V2 |
| R10 | Dhaniram V1 (source), Bhola V2, Chhotelal V2, Savitri V3 |
| R11 | Geeta V1 (source), Ramesh V2, Bhola V2, Raghav V1 |
| R12 | Anil V1 (source), Bhola V2, Mahesh V1 |
| R13 | Bhola (author), Harish V2, Chhotelal V1, Pintu V3 |
| R14 | Tapri customers (source), Ramesh V2, Geeta V2, children |
| R15 | Pintu V2 (source), Ramesh V2, young villagers V2 |
| R16 | Neighbour (source), Geeta V2, Ramesh V2, Chhotelal V2, Bhola V2 |
| R17 | Dhaniram V1 (source), Chhotelal V2, Kamla V2, Ramesh V2 |
| R18 | Ramesh (joke), Birju V2, a few crowd members |

## 5. Money

| Account | Amount |
|---------|-------:|
| Panchayat untied balance | ₹92,400 |
| Water fund (earmarked) | ₹25,000 |
| Water fund shortfall (the diversion) | ₹35,000 |
| School grant (pending) | ₹1,50,000 |
| Wall spend so far | ₹35,000 |
| Chhotelal's receivables | ₹2,56,500 |
| Bhola's debt | ₹2,00,000 |

## 6. Open promises and obligations

| Who | Promised | To | Due | Status |
|-----|----------|----|-----|--------|
| Gopal | Fix the chiller | Savitri | Day -10 | Overdue |
| Gopal | Fix the Bhavan porch light | Raghav | Day -5 | Overdue |
| Gopal | Fix the school fan | Sunita | Day 20 | Pending |
| Gopal | Pump stopgap estimate | Mahesh | Day 5 | Pending |
| Raghav | Parivar register extract | Pintu | Day 15 | Not started |
| Kamla | A reply on the pump | Mahesh | Day 6 | Pending |
| Kamla | Roof repair before rain | Sunita | Day 22 | Pending |
| Bhola | Reading room | Harish | Y-6 | Broken |
| Ramesh | ₹3,000 on Fridays | Chhotelal | Weekly | Late by ₹3,000 |
| Chhotelal | New credit to farmers | Mahesh | Ongoing | Withheld (R03, R16) |

## 7. The first 72 hours: the pressure map

Not a script. These are the live pressures that the simulation will resolve differently on each seed.

- **Morning of Day 1.** Pani Chowk queue: Geeta, Rekha's neighbour and Shanti Devi talk about R03, R16 and R07. Mahesh's nursery is dry. Ramesh is serving tea and the R04 panic.
- **Raghav and Kamla** each want to talk to the other and each is afraid to.
- **Bhola** at the tapri at 09:00: he has the WhatsApp post and an audience.
- **Gopal** dodges Savitri; Savitri is on her delivery round at 06:00.
- **Meena** is carrying a secret and a letter.
- **Harish** is replaying Sunday's call.
- **Pintu** has not asked anyone for a document yet.
- **Sunita** is cleaning the school and notices the wall.
- **Chhotelal** has month-end in 3 weeks and a growing list.
- **Day 2-3:** Rekha's absence becomes visible; the first small compensation demand from Savitri; the Day 6 agenda forms itself.

## 8. Seed data mapping

| Seed | Where it goes |
|------|---------------|
| Villager profiles | `src/data/villagers.ts` (replacing the foundation placeholders) |
| Places | `src/data/places.ts` (14 places, coordinates in WORLD_BIBLE) |
| Relationships | `src/data/relationships.ts` from [CHARACTER_RELATIONSHIP_MATRIX.md](CHARACTER_RELATIONSHIP_MATRIX.md) |
| Facts and knowledge | New `src/data/facts.ts` with `Fact` and initial `Belief`s |
| Rumours | New `src/data/rumors.ts` with transmission logs |
| Obligations and promises | New `src/data/obligations.ts` |
| Calendar | New `src/data/calendar.ts` |
| Storylines | New `src/data/storylines.ts` |

Contract changes first: see [EMERGENT_SIMULATION.md](EMERGENT_SIMULATION.md) section 11.
