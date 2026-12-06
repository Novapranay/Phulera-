# World Bible: Phulera

> **Cast note:** this document was written for an earlier original cast. The villagers are now the Panchayat-named twelve in [CAST.md](CAST.md), which also maps the old names to the new ones. The systems described here still apply.

How Phulera is built, where it sits, what it lives on, and what happened here before Day 1. Places are detailed in [VILLAGE_LOCATIONS.md](VILLAGE_LOCATIONS.md). People are in [CHARACTERS.md](CHARACTERS.md).

## 1. The village in one page

- **Where.** Contemporary rural north India (a flavour of eastern Uttar Pradesh). Fictional Kheripur block. **Kheripur**, the block town, is 14 km away: bus 40 minutes, market, bank branch, block office (BDO), community health centre.
- **Size.** About 1,100 people in 220 households, 11 wards. Roughly 148 children at the primary school.
- **Name.** "Phulera" comes from *phulwari*, the flower garden. A century ago a marigold grove supplied the Kheripur temple. Today only token rows of marigold remain (Mahesh's nursery, Savitri's fence line). The name is now a joke people make about the lack of flowers and the abundance of thorns.
- **Language.** Hindi with a local Awadhi flavour, mixed with English office words (form, file, sanction, audit). Dialogue style is in [NARRATIVE_GUIDELINES.md](NARRATIVE_GUIDELINES.md).
- **Living cast vs crowd.** Twelve people are simulated. The other ~1,090 are the **crowd**: customers, voters, children, relatives. They are never simulated, but the story refers to them ("six households stopped taking Savitri's milk"). Named crowd members who matter are listed in section 7.
- **Mood.** Warm, noisy, underfunded, funny. Everyone knows everyone's business and pretends not to.

## 2. Map (north at top, not to scale)

```
                      UTTAR TOLA (north: power)
   Harish's    Pani Chowk      PANCHAYAT BHAVAN      Kamla's      SCHOOL
   house       tank + pump     (+ Raghav's room)     house        (+ Sunita's quarter)
      .            .                 |                  .             .
      .            .                 |                  .             .
 Gopal's     Meena's       KIRANA  [ SQUARE ]  CHAI TAPRI                  BUS STOP
 workshop    tailor shop            + banyan    (+ Ramesh, Pintu)       Bhola's house
 ============ west lane =========== | ============= east lane ========= Kheripur Road
                                    |
 Savitri's dairy            main E-W road (y 410)
 ==============================================================================
  West fields           MAHESH'S FARM (middle fields)             East fields
                     DAKSHIN KHET (south: fields)
```

**Neighbourhoods ("tolas").**

| Tola | Where | Feel |
|------|-------|------|
| Uttar Tola | North | Official: Bhavan, Kamla's house, school. Quiet in the morning, busy on meeting days. |
| Pani Tola | North-west | Harish's lane, the water tank and hand pump, queues and arguments at dawn and dusk. |
| Bazaar Tola | Centre | Square, kirana, tailor, tapri. Where everything is heard. |
| Sadak Tola | East | The bus stop, Bhola's yard and house. Noisy and a little proud. |
| Dakshin Khet | South | Fields, Mahesh's farmhouse, Savitri's dairy and cattle sheds. Early risers. |

**Suggested world coordinates** (the renderer's 960 x 600 space; top-left corner, width, height). These are the targets for the next version of `src/data/places.ts`.

| Place id | x, y, w, h |
|----------|-----------|
| `panchayat-bhavan` | 390, 90, 180, 110 |
| `kamla-house` | 600, 95, 70, 55 |
| `school` | 700, 100, 170, 100 |
| `pani-chowk` | 200, 125, 120, 100 |
| `harish-house` | 80, 150, 70, 55 |
| `square` | 400, 250, 160, 120 |
| `kirana` | 300, 265, 80, 55 |
| `chai-tapri` | 610, 270, 70, 50 |
| `tailor-shop` | 190, 300, 70, 50 |
| `workshop` | 70, 300, 80, 50 |
| `bus-stop` | 860, 330, 70, 40 |
| `bhola-house` | 800, 380, 70, 55 |
| `dairy` | 100, 430, 130, 70 |
| `mahesh-farm` | 330, 450, 330, 130 |

## 3. Economy

- **Farming (about 70% of income):** wheat in winter, paddy in monsoon, sugarcane on a few plots, green fodder. Small holdings (2 to 8 acres), shared tubewells, dependence on rain and on the canal minor.
- **Remittances:** many men work in Lucknow, Delhi, Gurugram, Surat, Ludhiana. Money arrives by phone transfer; absence shapes families (Meena's husband, Pintu's parents, Kamla's son).
- **Dairy:** around 60 households keep one or two animals. Savitri collects and sells for most of them.
- **Trade and credit:** the kirana runs on weekly credit. Chhotelal's red ledger is the village's second bank. Interest of 2 to 3% a month is normal and resented.
- **Services:** tailor, electrician, tea, tractor hire.
- **Government money:** Finance Commission grants, state schemes, MGNREGA wages, school grants. Always late, often partial, always requiring a form.
- **Cash feel:** a cup of tea costs ₹10; a tiffin ₹60; a day's wage ₹300; a school uniform ₹700. Typical Panchayat project: ₹25,000 to ₹1.5 lakh.

## 4. Culture and customs

- **Chabutra assemblies.** Elders sit on the banyan platform in the square. Decisions are nudged here before they reach the Bhavan.
- **Haat (market) every Thursday** in the square: vendors from other villages, fresh vegetables, gossip at triple speed.
- **Pehli Barish ki Khichdi.** Invented by Shiv Prasad (Y-12): on the first heavy rain, the whole village cooks khichdi in the square and eats together. Rivalries are supposed to pause. They usually do not.
- **Janta darbar.** Kamla receives petitions on her veranda every morning.
- **Sunday kirtan** at the chabutra, led by Ramesh.
- **Phrases people use:** "dekhte hain" (we'll see; usually no), "kal aana" (come tomorrow), "sanction aaya?" (did the approval come?), "hisaab ka pakka" (settled to the paisa).
- **Old and young.** Elders trust the chabutra; the young trust the WhatsApp group "Phulera Samachar" (run by Bhola's supporters). Both spread rumours; they disagree on who started them.
- **Sensitive topics** (caste, religion, alcohol, domestic violence) exist in the real world; Phulera touches them only lightly and never as a joke at anyone's expense. See [NARRATIVE_GUIDELINES.md](NARRATIVE_GUIDELINES.md).

## 5. Infrastructure state on Day 1

| System | State |
|--------|-------|
| Water | Overhead tank (10,000 L) dry for 19 days after its pump motor burned out (Day -19). The Pani Chowk hand pump is old, slow, and yields sandy water. Two other pumps (Ward 6, Ward 9) are working but far. Queues at Pani Chowk at 5-7 am and 5-6 pm. |
| Power | One 63 kVA transformer. Frequent trips; 4-hour evening load-shedding in summer. Gopal is the on-call fixer. |
| Roads | Kheripur Road is metalled. Village lanes are brick and mud; flood in monsoon at the south crossing. |
| Transport | Four buses a day: 7:10, 11:30, 15:40, 18:15 from the bus stop. |
| School | Roof of the toilet block leaks; boundary wall begun (3 feet high) with funds from the wrong account (see [STORYLINES.md](STORYLINES.md)). Summer break until Day 22. |
| Network | One mobile tower; patchy near the dairy. WhatsApp rules. |

## 6. Ten-year timeline

"Y-n" = n years before the present; "Day -n" = n days before Day 1 (Monday 9 June). Fractions are approximate.

| When | What happened | Why it matters now |
|------|---------------|--------------------|
| Y-14 | Shiv Prasad Singh first elected Sarpanch. | Sets the era Kamla is measured against. |
| Y-12 | Bargad Chabutra built around the banyan; first *Pehli Barish ki Khichdi*. | The village's shared ritual and gathering place. |
| Y-11 | Jal Nigam installs the Pani Chowk hand pump and the overhead tank. | The water system that is now failing. |
| Y-10 | Kheripur Road metalled; bus service starts. Bhola leads the road sit-in; Harish writes the petitions; Ramesh starts selling tea at the bus stop. | The one time Bhola and Harish worked well together. Bhola's proudest achievement. |
| Y-9 | Election: Shiv Prasad re-elected, Bhola elected Upsarpanch. **The temple-platform diversion:** ₹70,000 meant for the hand-pump overhaul and drain repair is spent on the Hanuman temple platform. Shiv Prasad orders it, Bhola co-signs, Harish (then postmaster, custodian of the Panchayat's small-savings account) issues the receipts and keeps copies. | Harish's secret leverage; Bhola's hidden hypocrisy; the pump's long neglect. |
| Y-8 | Gopal's father Mohan Tiwari (who patched the pump) dies in a transformer accident. Gopal takes over the workshop at 21. | Gopal's fear of failure; why he cannot say no. |
| Y-7 | Harish retires. Savitri's husband Ram Autar dies; she scales the dairy. | |
| Y-6 | The sub-post office is merged into Kheripur. Bhola **promises** to turn the old building into a reading room; never does. Kamla and Meena found the Jyoti Mahila Mandal (SHG). | Harish's grudge; Meena and Kamla's bond. |
| Y-5 | First mobile tower; patchy signal begins. | Rumours go digital. |
| Y-4.8 | Shiv Prasad dies after a long illness. Bhola becomes acting head for about seven months. | Bhola tasted the chair. |
| Y-4.2 | Election; seat reserved for women. Kamla wins over Phoolmati (Bhola's sister-in-law) by 41 votes with the SHG vote and a nod from Harish. Bhola is elected Upsarpanch 6-5 by the ward members. | The root of the Kamla-Bhola feud. |
| Y-3 | Drought year. Chhotelal's credit boom. Savita (Harish's wife) dies. Suresh leaves Meena for Ludhiana. | Debts; Harish's loneliness; Meena's silence. |
| Y-2.5 | Sunita joins as a teacher. | |
| Y-2 | Mahesh buys two more acres on a loan. Ramesh's tapri moves to the square corner with Kamla's verbal permission. | Mahesh's debt; Ramesh's encroachment. |
| Y-1.5 | Pintu's parents move to Surat; Pintu moves in with Ramesh. Gopal fits Mahesh's unauthorised T-joint for ₹500. Savitri installs a chiller on a ₹95,000 loan, wired by Gopal. | Four storylines are seeded in one year. |
| Y-1.2 | Raghav arrives, replacing the old, easy-going Secretary. | The first Secretary who reads the files. |
| Y-0.9 | The Pani Chowk hand pump fails for the third time. | |
| Y-0.67 | The headmaster retires and is not replaced; Sunita becomes teacher-in-charge. | |
| Y-0.6 | Mahesh files a written complaint about water. Kamla sends a ₹86,000 repair estimate to the Block office. | |
| Day -90 | Block sanctions ₹60,000 (partial) for water repair. | |
| Day -42 | Money credited to the Panchayat account. | |
| Day -30 | **Kamla and Raghav withdraw ₹35,000** (joint signatures) to start the school boundary wall; the school grant of ₹1.5 lakh is approved but not released and rain is coming. Kamla tells Meena. | The central secret. |
| Day -28 | Wall foundation begins (contractor Sawan Lal; cement and steel ₹22,000 from Chhotelal). | |
| Day -19 | The tank pump motor burns out. | The crisis becomes visible. |
| Day -14 | The wall stops at 3 feet pending money. | |
| Day -12 | Bhola notices the wall and does the arithmetic. | |
| Day -9 | Gopal inspects the pump line, tells Mahesh and Ramesh: "paise aaye, par parts nahi aaye." | The first rumour. |
| Day -5 | A Kheripur property dealer asks for Harish's house. | |
| Day -3 | Savitri's cooler fails; 80 litres wasted; Gopal had promised the fix by Day -10. | |
| Day -2 | Pintu overhears Kamla and Raghav discuss "the wall money" and mishears it. A registered letter from Suresh reaches Meena. | |
| Day -1 | Bhola posts a veiled question on "Phulera Samachar". | |
| Day 0 (Sun) | Vikas calls Harish to push the house sale again. | |

## 7. Background crowd (named, never simulated)

| Name | Who | Used for |
|------|-----|----------|
| Rekha | Mahesh's wife | Pani Chowk talk; away at her mother's village from Day -2 to Day 11 (cataract surgery). |
| Geeta | Ramesh's wife | Tiffins; carries news among the women. |
| Chinku | Meena's son, 9 | Sunita's pupil. |
| Shanti Devi | Meena's mother-in-law | Sharp ears; drops hints. |
| Birju | Savitri's worker | Source of the "sour milk" mishap. |
| Munna | Chhotelal's assistant | Loose talk about packet milk. |
| Sawan Lal | Contractor | The wall; waits for money. |
| Sumitra | Bhola's wife | Complained about sour milk. |
| Anil Pandey | Block clerk | Source of block-office news. |
| Mr Srivastava | BDO (offstage) | The authority that sanctions and audits. |
| Lakhan | Ward 3 member, Kamla's loyalist | A vote Kamla counts on. |
| Dhaniram | Ward 5 member, Bhola's ally | A vote Bhola counts on. |
| Phoolmati | Bhola's sister-in-law, lost the election | Still bitter. |
| Vikas | Harish's son (Pune) | The phone calls. |
| Suresh | Meena's husband (Ludhiana) | The letter. |
| Dr. Rana | Doctor at the Kheripur CHC | Offstage health events. |
| Rajan | The postman | Brings and carries news. |

## 8. How the past stays alive

Every row in the timeline is a **cause** that can be re-activated in the present. The Y-9 diversion makes the water story rhyme. The Y-4.2 election makes Bhola's accusation personal. The Y-6 broken promise colours Harish's reaction to Bhola. The Y-1.5 T-joint and the chiller make Gopal the knot in two separate problems. When the simulation emits an event, it should be able to point at one of these causes, or a more recent one (see [EMERGENT_SIMULATION.md](EMERGENT_SIMULATION.md)).
