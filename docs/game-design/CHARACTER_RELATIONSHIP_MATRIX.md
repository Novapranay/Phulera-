# Character Relationship Matrix

> **Cast note:** this document was written for an earlier original cast. The villagers are now the Panchayat-named twelve in [CAST.md](CAST.md), which also maps the old names to the new ones. The systems described here still apply.

Structured seed values for all 12 villagers on Day 1. The reasons are in [RELATIONSHIPS.md](RELATIONSHIPS.md). Each directed table is read **row feels about column**.

**Columns and rows are in this order:**
`Ra` Raghav · `Ka` Kamla · `Bh` Bhola · `Rm` Ramesh · `Ma` Mahesh · `Su` Sunita · `Ch` Chhotelal · `Go` Gopal · `Me` Meena · `Ha` Harish · `Pi` Pintu · `Sa` Savitri

Scales: affinity −1 (hates) to 1 (adores); trust 0 to 1; respect 0 to 1; familiarity 0 to 1 and symmetric. These map directly to the `Relationship` contract (`affinity`, `trust`, `respect`). Familiarity does not exist in the contract yet; adding it is listed in [EMERGENT_SIMULATION.md](EMERGENT_SIMULATION.md).

## 1. Affinity (how much A likes B)

| | Ra | Ka | Bh | Rm | Ma | Su | Ch | Go | Me | Ha | Pi | Sa |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| **Ra** | — | 0.3 | -0.4 | 0.6 | -0.1 | 0.7 | 0.1 | 0.1 | 0.4 | 0.5 | 0.6 | 0.2 |
| **Ka** | 0.5 | — | -0.5 | 0.4 | 0.2 | 0.1 | 0.0 | 0.2 | 0.8 | 0.6 | 0.3 | 0.1 |
| **Bh** | -0.3 | -0.6 | — | 0.3 | 0.2 | -0.4 | 0.0 | 0.3 | 0.1 | -0.2 | 0.1 | -0.1 |
| **Rm** | 0.6 | 0.4 | 0.3 | — | 0.5 | 0.4 | -0.2 | 0.6 | 0.5 | 0.6 | 0.8 | 0.4 |
| **Ma** | -0.3 | -0.2 | 0.0 | 0.4 | — | 0.3 | -0.5 | -0.2 | 0.2 | 0.4 | 0.2 | 0.6 |
| **Su** | 0.5 | 0.1 | -0.5 | 0.3 | 0.3 | — | -0.1 | 0.0 | 0.7 | 0.6 | 0.7 | 0.4 |
| **Ch** | 0.2 | 0.3 | 0.0 | 0.1 | 0.1 | -0.1 | — | 0.0 | 0.3 | 0.2 | 0.3 | -0.4 |
| **Go** | 0.2 | 0.3 | 0.3 | 0.7 | 0.3 | 0.2 | -0.3 | — | 0.8 | 0.5 | 0.5 | -0.1 |
| **Me** | 0.4 | 0.8 | -0.1 | 0.4 | 0.3 | 0.8 | 0.0 | 0.5 | — | 0.6 | 0.5 | 0.5 |
| **Ha** | 0.5 | 0.5 | -0.5 | 0.5 | 0.5 | 0.7 | 0.0 | 0.3 | 0.5 | — | 0.6 | 0.4 |
| **Pi** | 0.6 | 0.2 | 0.0 | 0.8 | 0.3 | 0.8 | 0.0 | 0.5 | 0.5 | 0.6 | — | 0.4 |
| **Sa** | 0.3 | 0.1 | -0.2 | 0.3 | 0.5 | 0.4 | -0.5 | -0.5 | 0.5 | 0.4 | 0.4 | — |

## 2. Trust (how much A trusts B)

| | Ra | Ka | Bh | Rm | Ma | Su | Ch | Go | Me | Ha | Pi | Sa |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| **Ra** | — | 0.5 | 0.2 | 0.4 | 0.4 | 0.8 | 0.4 | 0.3 | 0.6 | 0.7 | 0.5 | 0.5 |
| **Ka** | 0.6 | — | 0.1 | 0.5 | 0.4 | 0.5 | 0.5 | 0.4 | 0.9 | 0.7 | 0.4 | 0.4 |
| **Bh** | 0.3 | 0.1 | — | 0.4 | 0.4 | 0.2 | 0.3 | 0.5 | 0.4 | 0.3 | 0.3 | 0.3 |
| **Rm** | 0.6 | 0.5 | 0.4 | — | 0.6 | 0.6 | 0.3 | 0.6 | 0.7 | 0.8 | 0.8 | 0.5 |
| **Ma** | 0.3 | 0.3 | 0.3 | 0.5 | — | 0.6 | 0.2 | 0.3 | 0.5 | 0.7 | 0.4 | 0.8 |
| **Su** | 0.7 | 0.4 | 0.2 | 0.4 | 0.6 | — | 0.4 | 0.3 | 0.9 | 0.8 | 0.7 | 0.6 |
| **Ch** | 0.5 | 0.5 | 0.3 | 0.3 | 0.4 | 0.3 | — | 0.2 | 0.5 | 0.6 | 0.4 | 0.2 |
| **Go** | 0.4 | 0.5 | 0.5 | 0.7 | 0.5 | 0.4 | 0.3 | — | 0.8 | 0.6 | 0.6 | 0.3 |
| **Me** | 0.6 | 0.9 | 0.3 | 0.5 | 0.5 | 0.9 | 0.4 | 0.7 | — | 0.7 | 0.6 | 0.7 |
| **Ha** | 0.6 | 0.6 | 0.1 | 0.6 | 0.7 | 0.8 | 0.4 | 0.4 | 0.7 | — | 0.6 | 0.6 |
| **Pi** | 0.7 | 0.4 | 0.3 | 0.9 | 0.5 | 0.9 | 0.4 | 0.6 | 0.6 | 0.7 | — | 0.5 |
| **Sa** | 0.5 | 0.4 | 0.3 | 0.5 | 0.8 | 0.6 | 0.2 | 0.2 | 0.7 | 0.6 | 0.5 | — |

## 3. Respect (how much A respects B)

| | Ra | Ka | Bh | Rm | Ma | Su | Ch | Go | Me | Ha | Pi | Sa |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| **Ra** | — | 0.6 | 0.3 | 0.4 | 0.5 | 0.9 | 0.5 | 0.4 | 0.6 | 0.7 | 0.5 | 0.7 |
| **Ka** | 0.6 | — | 0.5 | 0.3 | 0.5 | 0.6 | 0.5 | 0.3 | 0.7 | 0.8 | 0.3 | 0.7 |
| **Bh** | 0.4 | 0.6 | — | 0.3 | 0.5 | 0.4 | 0.5 | 0.3 | 0.4 | 0.5 | 0.2 | 0.5 |
| **Rm** | 0.6 | 0.7 | 0.5 | — | 0.6 | 0.6 | 0.5 | 0.5 | 0.6 | 0.8 | 0.5 | 0.6 |
| **Ma** | 0.4 | 0.4 | 0.3 | 0.5 | — | 0.7 | 0.4 | 0.3 | 0.5 | 0.8 | 0.4 | 0.8 |
| **Su** | 0.6 | 0.5 | 0.3 | 0.4 | 0.7 | — | 0.4 | 0.4 | 0.8 | 0.8 | 0.6 | 0.7 |
| **Ch** | 0.6 | 0.6 | 0.5 | 0.3 | 0.5 | 0.4 | — | 0.2 | 0.5 | 0.7 | 0.3 | 0.5 |
| **Go** | 0.6 | 0.6 | 0.5 | 0.6 | 0.6 | 0.6 | 0.5 | — | 0.7 | 0.7 | 0.4 | 0.6 |
| **Me** | 0.6 | 0.8 | 0.4 | 0.5 | 0.6 | 0.9 | 0.5 | 0.5 | — | 0.8 | 0.5 | 0.8 |
| **Ha** | 0.6 | 0.6 | 0.3 | 0.5 | 0.7 | 0.8 | 0.5 | 0.4 | 0.7 | — | 0.6 | 0.7 |
| **Pi** | 0.8 | 0.6 | 0.4 | 0.8 | 0.6 | 0.9 | 0.4 | 0.5 | 0.7 | 0.8 | — | 0.6 |
| **Sa** | 0.5 | 0.5 | 0.4 | 0.5 | 0.8 | 0.6 | 0.5 | 0.3 | 0.7 | 0.7 | 0.5 | — |

## 4. Familiarity (symmetric)

Below 0.5 means a formal acquaintance only.

| | Ra | Ka | Bh | Rm | Ma | Su | Ch | Go | Me | Ha | Pi | Sa |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| **Ra** | — | 0.90 | 0.70 | 0.90 | 0.50 | 0.85 | 0.60 | 0.60 | 0.60 | 0.70 | 0.80 | 0.50 |
| **Ka** | 0.90 | — | 0.95 | 0.80 | 0.70 | 0.60 | 0.80 | 0.60 | 0.95 | 0.90 | 0.50 | 0.70 |
| **Bh** | 0.70 | 0.95 | — | 0.85 | 0.70 | 0.40 | 0.90 | 0.70 | 0.50 | 0.80 | 0.40 | 0.60 |
| **Rm** | 0.90 | 0.80 | 0.85 | — | 0.80 | 0.70 | 0.85 | 0.85 | 0.80 | 0.90 | 1.00 | 0.85 |
| **Ma** | 0.50 | 0.70 | 0.70 | 0.80 | — | 0.60 | 0.85 | 0.70 | 0.60 | 0.80 | 0.50 | 0.90 |
| **Su** | 0.85 | 0.60 | 0.40 | 0.70 | 0.60 | — | 0.50 | 0.40 | 0.90 | 0.80 | 0.90 | 0.60 |
| **Ch** | 0.60 | 0.80 | 0.90 | 0.85 | 0.85 | 0.50 | — | 0.80 | 0.60 | 0.80 | 0.60 | 0.85 |
| **Go** | 0.60 | 0.60 | 0.70 | 0.85 | 0.70 | 0.40 | 0.80 | — | 0.85 | 0.60 | 0.60 | 0.70 |
| **Me** | 0.60 | 0.95 | 0.50 | 0.80 | 0.60 | 0.90 | 0.60 | 0.85 | — | 0.70 | 0.60 | 0.75 |
| **Ha** | 0.70 | 0.90 | 0.80 | 0.90 | 0.80 | 0.80 | 0.80 | 0.60 | 0.70 | — | 0.70 | 0.70 |
| **Pi** | 0.80 | 0.50 | 0.40 | 1.00 | 0.50 | 0.90 | 0.60 | 0.60 | 0.60 | 0.70 | — | 0.60 |
| **Sa** | 0.50 | 0.70 | 0.60 | 0.85 | 0.90 | 0.60 | 0.85 | 0.70 | 0.75 | 0.70 | 0.60 | — |

## 5. Money between villagers (debts at the start)

| Debtor | Creditor | Amount | Terms |
|--------|----------|--------|-------|
| Bhola | Chhotelal | ₹2,00,000 | Tractor top-up, 2% a month, interest paid late |
| Mahesh | Chhotelal | ₹30,000 | Seed and fertiliser, 3% a month |
| Ramesh | Chhotelal | ₹14,000 | Wholesale tea, sugar, cylinders, weekly settlement |
| Gopal | Chhotelal | ₹8,000 | Tools, informal |
| Meena | Chhotelal | ₹3,000 | Thread and fabric, monthly |
| Raghav | Chhotelal | ₹1,500 | Groceries, monthly |
| Mahesh | Savitri | ₹20,000 | Interest-free, no paperwork (secret kindness) |
| Gopal | Savitri | 1 repair | Not money: he owes her the cooler fix he promised by Day -10 (she already paid the ₹6,000 wiring bill on time) |
| Kamla | Panchayat water fund | ₹35,000 | Informal "borrowing" (the central secret) |
| Panchayat | Chhotelal | ₹0 | Cement and steel (₹22,000) paid in cash from the withdrawal |

## 6. Seed opinions for the UI

Short, in-world one-liners that the relationship panel can show on Day 1, before the simulation has produced its own. These are authored from the history in [WORLD_BIBLE.md](WORLD_BIBLE.md). The simulation replaces them with generated opinions as events happen.

| From → To | Opinion (in their voice, third person) |
|-----------|----------------------------------------|
| Kamla → Bhola | "Loud when the room is full, quiet when the bill arrives." |
| Bhola → Kamla | "She got the chair because of a funeral and a reservation." |
| Raghav → Kamla | "She signs everything and explains nothing. I like her anyway." |
| Raghav → Sunita | "The only person here who finishes my sentences." |
| Sunita → Raghav | "Competent and lonely. Needs fewer files and more sunlight." |
| Mahesh → Raghav | "Hides behind forms." |
| Mahesh → Savitri | "Never asked for a receipt. Never will." |
| Savitri → Gopal | "Tomorrow is his favourite day." |
| Savitri → Chhotelal | "Sells packets. Talks like a bank." |
| Harish → Bhola | "Promised a roof once. Still waiting for the roof." |
| Harish → Kamla | "Shiv Prasad's best decision was not the one he thought." |
| Gopal → Meena | "Somebody who never makes me feel stupid." |
| Meena → Gopal | "Dependable. Doesn't know it." |
| Pintu → Sunita | "She believes I can leave." |
| Ramesh → Pintu | "My boy. My responsibility. My best worker." |
| Chhotelal → Bhola | "A good customer, so long as the interest comes." |
| Bhola → Chhotelal | "A man who counts friendship by the month." |
| Ramesh → Chhotelal | "Sweet as sugar until Friday." |
| Kamla → Meena | "The only person who tells me the truth without making it a speech." |
| Meena → Kamla | "Brave and cornered. Both at once." |

## 7. Circles and group attitudes

Relationships also run through loose **circles**. A villager may belong to several and may disagree with their own. Attitudes are on a small −2 to +2 scale (−2 hostile, −1 wary, 0 neutral, +1 friendly, +2 close) and are broad tendencies, never rules. (This layer was adopted from the project's context pack.)

| Circle | Who | Typical dynamic |
|--------|-----|-----------------|
| **Bhavan circle** | Kamla, Raghav, Lakhan and the ward loyalists; Meena and Harish as close adjuncts | Paperwork, authority, loyalty, reputation |
| **East-side circle** | Bhola, Dhaniram and allied wards; Gopal and Chhotelal on the edges | Ambition, grievance, favours, the road and the bus stop |
| **Tapri commons** | Ramesh, Pintu, Gopal, Mahesh, Harish, Raghav (daily) | News, banter, neutral ground |
| **Women's circle** | Meena, Sunita, Savitri, Kamla (Mahila Mandal), Geeta, Rekha | Mutual aid, work, confidences |
| **Outside power** | The Block office, the MLA's representative | Money, approval, pressure, favours |

| Villager | Bhavan | East-side | Tapri | Women's | Outside |
|----------|:------:|:---------:|:-----:|:-------:|:-------:|
| Raghav | +1 | -1 | +2 | +1 | 0 |
| Kamla | +2 | -1 | +1 | +2 | +1 |
| Bhola | -1 | +2 | +1 | 0 | +1 |
| Ramesh | +1 | +1 | +2 | +1 | 0 |
| Mahesh | -1 | 0 | +1 | +1 | -1 |
| Sunita | 0 | -1 | +1 | +2 | 0 |
| Chhotelal | +1 | +1 | 0 | 0 | 0 |
| Gopal | +1 | +1 | +2 | 0 | 0 |
| Meena | +1 | 0 | +1 | +2 | 0 |
| Harish | +1 | -1 | +1 | +1 | -1 |
| Pintu | 0 | 0 | +2 | +1 | 0 |
| Savitri | 0 | -1 | +1 | +2 | 0 |

**Display bands.** The continuous affinity values map to the five levels: Hostile ≤ -0.6, Cold -0.6 to -0.2, Neutral -0.2 to 0.2, Warm 0.2 to 0.6, Close ≥ 0.6. They line up with the −2 to +2 scale used for circles.
