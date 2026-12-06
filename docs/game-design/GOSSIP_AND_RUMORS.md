# Gossip and Rumors

> **Cast note:** this document was written for an earlier original cast. The villagers are now the Panchayat-named twelve in [CAST.md](CAST.md), which also maps the old names to the new ones. The systems described here still apply.

Gossip is a core mechanic. This document defines the 18 rumours already alive on Day 1 (with their truth, sources and believers) and the rules by which rumours travel and change.

Fact ids (F01 to F20) are defined in [INITIAL_WORLD_STATE.md](INITIAL_WORLD_STATE.md). Rumour ids R01 to R18 are used by the data seed. Technical mapping to the `Rumor` contract is at the end.

## 1. Rules of rumour (non-negotiable)

1. **A rumour is not automatically true.** It starts from something that happened, but each retelling can change it.
2. **Nobody knows what they were not told or did not see.** Information moves only through a witnessed event or a conversation. The engine has no "reveal" button. Every transfer is recorded as *who told whom, where, when, which version*.
3. **Truth is tracked separately from belief.** Every rumour keeps a link to the real event and a `truthfulness` score. A villager's belief is their own.
4. **People can:** believe a false rumour; reject a true one; distort it by accident; exaggerate on purpose; refuse to share it; correct it; forget parts of it.
5. **Consequences are mandatory.** Believing a rumour shifts opinion of its subject, can create a memory, and can trigger an action (avoid, confront, warn, pass it on, ask someone).
6. **A rumour has a life cycle:** `spreading`, `contested`, `confirmed`, `debunked`, `dormant`.

## 2. Who spreads, who stops, who corrects

| Villager | Role in gossip | Tendency |
|----------|----------------|----------|
| Ramesh | Hub | Hears everything; repeats within a day; embellishes. |
| Pintu | Carrier | Overhears; repeats without understanding. |
| Geeta (crowd) | Women's network | Moves news between Pani Chowk and the tapri. |
| Bhola | Amplifier | Spreads what hurts rivals. |
| Chhotelal | Collector | Keeps information as an asset; shares only when it helps business. |
| Kamla | Collector and denier | Wants all of it, confirms nothing. |
| Meena | Vault | Hears everything, repeats almost nothing; breaks silence to prevent harm. |
| Harish | Corrector | Refuses to repeat; corrects with dates. |
| Sunita | Corrector | Argues the facts; sometimes makes it louder. |
| Savitri | Defender | Ignores until it touches her milk. |
| Gopal | Joker | Repeats as a joke without checking. |
| Mahesh | Believer of bad news | Believes quickly; spreads anger, not detail. |
| Raghav | Verifier | Checks records; leaks when anxious. |

## 3. The eighteen opening rumours

Notation: **V1** is the original wording, **V2**, **V3** are later versions. "Believe" means *currently holds the rumour as true in the stated version*.

### Political

**R01 "The pump money came, but the parts never did."**
- *Incident:* Day -9, Gopal inspects the pipeline with Mahesh. He has seen the sanction copy at the Bhavan (Day -11) and finds no parts ordered.
- *Truth (F01-F03):* ₹60,000 was sanctioned; ₹35,000 was used for the school wall; ₹25,000 remains; Kamla took none for herself.
- *Source / first heard:* Gopal → Mahesh (Day -9, at the pump); Gopal → Ramesh (Day -9, tapri).
- *Versions:* V1 Gopal's remark → V2 "The Sarpanch held back the money" (Mahesh, Ramesh) → V3 "The Sarpanch is building her own wall" (Pintu, Day -1).
- *Believe:* Mahesh (V2), Ramesh (V3), Bhola (V2, wants V3), Pintu (V3). *Reject or unaware:* Meena and Raghav and Kamla know the truth; Harish suspects a pattern; Chhotelal guesses; Sunita and Savitri unaware.
- *Why spread:* small talk, anger, drama, opportunity.
- *Consequences:* Mahesh's trust in Kamla falls; Bhola prepares a public question; Ramesh later feels guilty.

**R02 "Sachiv ji has applied for a transfer and will leave before the audit."**
- *Incident:* Day -20, Pintu sees an application acknowledgement on Raghav's phone while it charges at the tapri.
- *Truth (F08):* True. Raghav applied two months ago.
- *Source / first heard:* Pintu → Ramesh (Day -20); Ramesh → Chhotelal (Day -12); Ramesh → Bhola (Day -6).
- *Versions:* V1 "Sachiv ji applied for a transfer" → V2 "He is leaving before the audit" (Bhola).
- *Believe:* Ramesh (V1), Chhotelal (V1), Bhola (V2). *Reject:* Kamla ("he would tell me"), Harish waits. *Unaware:* Sunita, Savitri, Mahesh.
- *Why spread:* news; Bhola wants a political weapon.
- *Consequences:* Kamla's anxiety when she hears; Raghav's shame; Sunita's reaction when she learns.

**R17 "Bhola will move a no-confidence motion against Kamla."**
- *Incident:* Day -5, Dhaniram brags at the tapri that "Bhola Bhaiya has the letter ready".
- *Truth (F14):* Bhola has drafted a letter and has 4 of 11 ward members; he needs 8 (two-thirds, simplified).
- *Source / first heard:* Dhaniram → Chhotelal (Day -5) → Kamla (Day -3, through Meena's shop).
- *Versions:* V1 "drafting a letter" → V2 "motion at the next meeting" → V3 "Bhola has the numbers".
- *Believe:* Kamla's circle at V2; Ramesh at V3. *Reject:* Harish (knows the arithmetic).
- *Why spread:* Dhaniram's pride; Chhotelal hedges his bets.
- *Consequences:* Kamla hardens and checks the rule-book with Raghav; Bhola feels watched.

### Financial

**R03 "Chhotelal keeps farmers' land papers as security."**
- *Incident:* Day -15, Rekha complains at Pani Chowk about the 3% a month.
- *Truth:* He charges 3% a month; he holds a photocopy of Mahesh's land record as "security"; he has never kept originals or seized land.
- *Source / first heard:* Rekha → Geeta (Pani Chowk) → Ramesh.
- *Versions:* V1 photocopy → V2 "papers" → V3 "he is going to take Mahesh's field".
- *Believe:* Geeta, many women (crowd), Ramesh (V2). *Reject:* Chhotelal; Bhola (owes him); Savitri ("stingy, not a thief").
- *Why spread:* Rekha's frustration; solidarity.
- *Consequences:* Mahesh feels shamed; Chhotelal tightens credit; Ramesh worries about his own tab.

**R04 "The Panchayat will bulldoze Ramesh's tapri."**
- *Incident:* Day -4, Bhola says at the open-meeting prep that "encroachment is everywhere, even next to the Bhavan." Gopal, fixing a tubelight, hears.
- *Truth (F17):* No order exists. Bhola was pressuring Kamla, whom Ramesh quietly supports.
- *Source / first heard:* Gopal → Ramesh (Day -3, as a joke).
- *Versions:* V1 "Bhola mentioned encroachment" → V2 "Upsarpanch will remove the stall" → V3 "bulldozer next week" (Ramesh to Pintu and Geeta).
- *Believe:* Ramesh (V3), Pintu, Geeta. *Reject:* Kamla (unaware of the remark), Raghav ("no such order exists").
- *Why spread:* Gopal's joke; Ramesh's panic.
- *Consequences:* Ramesh lobbies Kamla; stops giving Bhola free tea; Pintu is anxious.

### Family

**R05 "Sunita is getting married in Lucknow and leaving."**
- *Incident:* Day -6, Pintu overhears her mother's voice on speaker during tuition.
- *Truth (F13):* Her father is arranging a meeting; she refused. Separately, she applied for a school transfer to Lucknow.
- *Source / first heard:* Pintu → Geeta (at dinner).
- *Versions:* V1 "marriage talks" → V2 "marriage fixed" → V3 "marriage and transfer, leaving before the school reopens".
- *Believe:* Geeta, Ramesh, Savitri (practical), Kamla (worried; plans to block). *Reject:* Meena, Harish. *Partly believes:* Raghav (hurt).
- *Why spread:* a good story; concern for the school.
- *Consequences:* Raghav's distress; Kamla offers incentives; Sunita is irritated; parents worry about the school.

**R06 "Harish's son is selling his house."**
- *Incident:* Day -5, a Kheripur property dealer asks Chhotelal for directions to Harish's house.
- *Truth (F12):* Vikas hired a dealer for an estimate; Harish refused and is furious.
- *Source / first heard:* Chhotelal → Ramesh (Day -4).
- *Versions:* V1 "a dealer asked for the house" → V2 "Vikas is selling" → V3 "Harish is moving to Pune".
- *Believe:* Ramesh, Chhotelal, Bhola ("the building would make a fine complex"). *Unaware:* Harish himself, Kamla.
- *Why spread:* concern, curiosity.
- *Consequences:* strange kindness toward Harish; Bhola's complex idea gains steam; Harish learns the village knew first.

**R16 "Rekha has left Mahesh and gone to her mother's."**
- *Incident:* Day -2, a neighbour sees Rekha leave with a bag while Mahesh, worried and busy, is silent.
- *Truth:* She went for her mother's cataract surgery; back on Day 11. Rekha told Savitri and Meena.
- *Source / first heard:* Neighbour → Geeta (Day -1) → Ramesh.
- *Versions:* V1 "Rekha went to her mother's" → V2 "left in anger" → V3 "debts broke the family".
- *Believe:* Chhotelal (tightens credit), Ramesh (concerned), Bhola. *Reject:* Savitri, Meena.
- *Why spread:* concern disguised as curiosity.
- *Consequences:* Mahesh humiliated and more irritable at the meeting; the credit squeeze.

### Romantic speculation

**R07 "Gopal and Meena."**
- *Incident:* Day -8, Shanti Devi says to Birju: "Gopal ka toh humare ghar roz aana-jaana hai."
- *Truth:* Gopal fixes Meena's machines for free and has a shy crush. Meena sees a dependable friend. Nothing has happened.
- *Source / first heard:* Birju → Ramesh (Day -7).
- *Versions:* V1 "Gopal's always at Meena's" → V2 "they are close" → V3 "that's why Suresh won't come back".
- *Believe:* Ramesh, Pintu (teasing), Geeta. *Reject:* Savitri, Sunita. *Unaware:* Meena, Gopal.
- *Why spread:* entertainment.
- *Consequences:* a danger to Meena's standing; Meena may withdraw from Gopal and hurt him, or it may deepen. Handle with care (see [NARRATIVE_GUIDELINES.md](NARRATIVE_GUIDELINES.md)).

**R08 "Sachiv ji and Sunita Madam."**
- *Incident:* Day -10, Aarti (Savitri's daughter) sees them on the school verandah with books.
- *Truth:* They talk about books; Raghav's feelings are one-sided.
- *Source / first heard:* Aarti → Pintu (Sunday delivery).
- *Versions:* V1 "they read together" → V2 "they are close" → V3 "Sachiv ji comes for her".
- *Believe:* Ramesh, Geeta, Pintu (enjoys it), Kamla (via Geeta; strategic). *Reject:* Meena ("colleagues"). Harish smiles.
- *Unaware:* Raghav, Sunita.
- *Why spread:* a sweet story.
- *Consequences:* If Sunita hears, she is irritated; if Raghav hears, embarrassed and hopeful; Kamla may use it as leverage.

### Business

**R09 "Savitri's milk is watered, her ghee impure."**
- *Incident:* Day -2, one delivery of slightly sour milk reaches Bhola's house (Birju's mix-up after the cooler failure).
- *Truth (F11):* Not adulterated. The cooler failed on Day -3; 80 litres were discarded; one sour pack slipped through.
- *Source / first heard:* Sumitra → Geeta (Day -1); Munna adds "packet milk is safer".
- *Versions:* V1 "sour milk once" → V2 "watered" → V3 "chemicals in the ghee".
- *Believe:* Chhotelal (convenient), Bhola, some households. *Reject:* Savitri, Mahesh, Meena, Harish ("twenty years of her milk"). Ramesh is quiet (his tea depends on her milk).
- *Why spread:* a competitor's advantage; embarrassment.
- *Consequences:* Savitri loses six households; confronts Chhotelal; the cooler failure surfaces and points to Gopal.

**R10 "Gopal has no licence and is dangerous."**
- *Incident:* Day -11, Raghav tells Kamla that no wireman licence is on record for the Bhavan wiring quotation; Dhaniram overhears.
- *Truth (F16):* No formal licence; he is nonetheless skilled.
- *Source / first heard:* Dhaniram → Bhola (Day -10) → Chhotelal and Savitri (Day -2).
- *Versions:* V1 "no licence on the quotation" → V2 "unlicensed" → V3 "dangerous, will get someone killed" (a painful echo of his father's death).
- *Believe:* Savitri (angry; "explains the cooler"), Chhotelal. *Reject:* Ramesh ("fixed my fan"), Meena, Pintu.
- *Why spread:* Bhola wants to punish Gopal and clear the way for his own contractor.
- *Consequences:* Gopal's shame; Bhola's betrayal if it comes out; Savitri may hire from Kheripur.

### Personal reputation

**R11 "Mahesh is taking the village's water."**
- *Incident:* Day -20, Geeta notices pressure drops at Pani Chowk at dawn when Mahesh's side line is running.
- *Truth (F07):* True. A 1-inch T-joint (fitted by Gopal) feeds Mahesh's nursery; about 15% of the flow.
- *Source / first heard:* Geeta → Ramesh.
- *Versions:* V1 "pressure drops at dawn" → V2 "Mahesh is taking water" → V3 "Mahesh is why the tank is dry".
- *Believe:* Bhola (will use it), Raghav (suspects), Ramesh (half; has not told Mahesh). *Reject:* Mahesh, Savitri, Meena. *Unaware:* Kamla.
- *Why spread:* observation turned into blame.
- *Consequences:* if proven, Mahesh's moral standing collapses and Gopal is implicated; Savitri's fodder supply is at risk.

**R18 "Pintu failed Class 12."**
- *Incident:* Day -30, Ramesh jokes at the tapri that Pintu's marks "are like the Sachiv's salary: low". A customer from another tola takes it seriously.
- *Truth:* Pintu passed with 62%.
- *Source / first heard:* Ramesh (joke) → customer → Birju.
- *Versions:* V1 joke → V2 "Pintu's marks were poor" → V3 "he failed".
- *Believe:* a few crowd members; Bhola (dismissive). *Reject:* Sunita (has the marksheet), Raghav.
- *Why spread:* a joke becomes news.
- *Consequences:* Pintu's shame; Ramesh learns how jokes turn into rumours.

### Village development

**R12 "Solar pumps are coming, only for people the Sarpanch likes."**
- *Incident:* Day -6, Anil Pandey (Block clerk) tells Bhola that a subsidy scheme will open soon.
- *Truth:* A state solar-pump scheme (60% subsidy) opens applications on Day 30. Raghav has the circular. Kamla intends to tell "her people" first.
- *Source / first heard:* Anil Pandey → Bhola.
- *Versions:* V1 "solar pump scheme coming" → V2 "only for those close to the Sarpanch" → V3 "she has already picked names".
- *Believe:* Mahesh (hopeful; courts Kamla), Bhola. *Reject:* Harish ("schemes come and go").
- *Why spread:* hope; Bhola's grievance.
- *Consequences:* Mahesh's anger at the pump collides with his need for her goodwill; Raghav is pressured to run a fair process.

**R13 "The old post office will be demolished or sold."**
- *Incident:* Day -22, Bhola proposes a "Panchayat complex" in the open meeting. Harish is present.
- *Truth:* Only an idea. Kamla and Sunita prefer a library. Nothing sanctioned.
- *Source / first heard:* Bhola → the meeting; Harish hears it first.
- *Versions:* V1 "Bhola wants a complex" → V2 "post office to be demolished" → V3 "sold to a Kheripur builder" (Pintu's garble).
- *Believe:* Harish (anxious), Chhotelal (wants a shop). *Reject:* Kamla; Sunita (will fight it).
- *Why spread:* alarm; opportunity.
- *Consequences:* Harish and Bhola clash; Sunita champions the library; interplay with R06.

### Everyday funny

**R14 "The Panchayat Bhavan is haunted at night."**
- *Incident:* Day -7, customers leaving the tapri at 9:30 pm hear a voice from the Bhavan.
- *Truth:* Raghav is reading Polity notes aloud; loose wiring makes the light flicker.
- *Source / first heard:* tapri customers → Ramesh.
- *Versions:* V1 "someone is chanting in the Bhavan" → V2 "it's Shiv Prasad's spirit" (Ramesh, lovingly) → V3 "he's angry about the water".
- *Believe:* children, Geeta, Ramesh (half, for the story). *Reject:* Sunita (laughs); Harish (touched).
- *Why spread:* fun and fear.
- *Consequences:* Kamla is touchy about Shiv Prasad; Raghav's secret exam prep gets exposed.

**R15 "The Sarpanch will ban WhatsApp."**
- *Incident:* Day -1, Pintu overhears Kamla asking Raghav to stop the "Phulera Samachar" group from using the Panchayat's name and emblem.
- *Truth:* No ban. Only a request about the emblem.
- *Source / first heard:* Pintu → his friends (crowd) → Ramesh.
- *Versions:* V1 "Sarpanch is angry at the group" → V2 "group banned" → V3 "the mobile tower will be switched off".
- *Believe:* youth (crowd), Pintu (alarmed). *Reject:* Raghav, Kamla ("who said that?").
- *Why spread:* panic is entertaining.
- *Consequences:* Bhola's "Sarpanch is silencing voices" line; a comedic overreaction.

## 4. How rumours spread (engine rules)

**Atoms.** A rumour is a bundle of *claims* with slots: `subject`, `action`, `amount`, `place`, `time`, `motive`. Each slot has a fidelity. Mutation edits a slot, never the whole rumour.

**Telling.** When two villagers talk, each decides *whether to share* and *what to share*:
`share = gossip × relevance × need_for_company × listener_affinity − loyalty_to_subject − fear_of_consequence`
They share their own current version, not the truth.

**Believing.** The listener decides whether to believe from: trust in the teller, the teller's reputation for accuracy, plausibility against what they already know, their opinion of the subject, whether it matches their interests, and their own witnessed evidence. Evidence the listener saw outranks any rumour.

**Mutation operators** (applied at each retelling; chance rises with the teller's gossip and sarcasm, with emotion, and with time since they heard it):

| Operator | Effect | Typical teller |
|----------|--------|----------------|
| Drop detail | Forgets amount, place, or qualifier | Everyone, over time |
| Inflate | Increases a number or severity | Ramesh, Bhola |
| Add motive | Invents a reason | Bhola, Kamla |
| Swap subject | Puts the wrong person in | Pintu |
| Compress | "Maybe" becomes "yes" | Mahesh |
| Moralise | Adds a lesson | Harish (rarely), Sunita |
| Correct | Moves it closer to the source | Harish, Meena, Sunita |

**Truthfulness.** Each version records `truthfulness` against the source event; correcting raises it, inflating lowers it.

**Withholding.** A villager may refuse to tell because of loyalty (Meena), self-interest (Chhotelal), fear (Raghav), or caution (Kamla).

**Correction.** Someone who holds better evidence and trusts or likes the listener, or is honest, will correct.

**Confirmation and death.** A rumour becomes `confirmed` when its source event becomes public; `debunked` when someone credible publicly contradicts it; `dormant` when its salience falls below a threshold.

## 5. Linked rumours (cross-effects)

- R01 → R15: Bhola uses Kamla's emblem request to claim she silences criticism.
- R06 ↔ R13: both concern Harish's building; each feeds the other.
- R09 ↔ R10: Savitri's anger at Gopal and her fear for her milk reinforce each other.
- R03 ↔ R16: Rekha's absence and the credit rumour together squeeze Mahesh.
- R02 ↔ R05 ↔ R08: three rumours about leaving and love orbit Raghav and Sunita.
- R11 ↔ R01: the secret tap and the pump money make a toxic pair for Mahesh and Kamla.

## 6. Seed data mapping

Each opening rumour becomes a `Rumor` record with `subjectId`, `originId`, `sourceEventId`, `holderIds`, `hops`, `text` (the current V) and `truthfulness`. The transmission log (who told whom, in which version) requires a contract extension (`RumorTransmission`); see [EMERGENT_SIMULATION.md](EMERGENT_SIMULATION.md).
