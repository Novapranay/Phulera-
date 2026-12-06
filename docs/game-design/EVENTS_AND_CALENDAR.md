# Events and Calendar

> **Cast note:** this document was written for an earlier original cast. The villagers are now the Panchayat-named twelve in [CAST.md](CAST.md), which also maps the old names to the new ones. The systems described here still apply.

The rhythm of Phulera: what repeats, what is seasonal, what is rare, and the conditions and consequences of each event. Day 1 is Monday, 9 June. Festival dates are approximate and moveable; the simulation should treat them as configurable, not as a religious reference.

## 1. The weekly and monthly rhythm

| Rhythm | Event | When | Where |
|--------|-------|------|-------|
| Weekly | Haat (market) | Thursday 07:00-14:00 | Square |
| Weekly | Sunday kirtan | Sunday 19:00 | Chabutra |
| Weekly | Sunday phone calls (Vikas; Pintu's parents; Raghav's sister) | Sunday morning | Homes |
| Fortnightly | Open Panchayat meeting | Saturday 16:00 (Days 6, 20, 34, 48) | Bhavan |
| Monthly | Block review for secretaries | Tuesday (Day 9, then ~Day 37) | Kheripur |
| Monthly | Credit settlement day | Last Monday of the month (Day 22) | Kirana |
| Quarterly | **Gram Sabha** (accounts read) | Saturday 10:00 (Day 20) | Square |
| Yearly | Pehli Barish ki Khichdi | First heavy rain | Square |
| Yearly | Annual day and Independence Day programme | Mid-August | School |

## 2. The first eight weeks (Days 1 to 56)

| Days | Date | Fixed or likely |
|------|------|-----------------|
| 1-5 | 9-13 Jun | Heat wave; the dry tank; Rekha away; summer break; haat Day 4 |
| 6 | Sat 14 Jun | **Open meeting** |
| 7 | Sun 15 Jun | Kirtan; calls |
| 9 | Tue 17 Jun | **Block review**; Raghav away all day |
| 11 | Thu 19 Jun | Haat (haat days are 4, 11, 18, 25, 32, 39, 46, 53); Rekha returns |
| 14-28 | 22 Jun-6 Jul | **Monsoon onset window**; first heavy rain triggers Khichdi |
| ~15 | Mon 23 Jun | School grant may be released |
| 19-21 | late June | Rath Yatra procession passes the bus road (approximate) |
| 20 | Sat 28 Jun | **Gram Sabha** + open meeting day |
| 22 | Mon 30 Jun | **UC deadline**; month-end credit day |
| 23 | Tue 1 Jul | **School reopens** |
| 24 | Wed 2 Jul | **Pintu's form closes** |
| ~28 | Sun 6 Jul | End of the wedding season (approximate) |
| 30 | Tue 8 Jul | **Solar pump scheme opens** |
| 32 | Thu 10 Jul | Guru Purnima (approx.); haat; kirtan special |
| 33+ | from 11 Jul | Sawan month (approx.): Monday fasts; Kanwar groups pass on the road |
| ~45-60 | late Jul-Aug | **Seat reservation notification** |
| 55-60 | early Aug | Nag Panchami, Raksha Bandhan (approx.) |

## 3. Seasons and agriculture

- **Pre-monsoon (Days 1-20):** dry heat; wheat is in storage; fields are fallow or lightly irrigated; nursery work; Mahesh's marigolds and vegetables need water.
- **Monsoon onset (Days 14-28):** paddy transplanting begins after the first good rain; fields turn to mud; lanes flood; power fails.
- **Early monsoon (Days 28-56):** weeding, fertiliser (credit demand rises at the kirana), fodder abundance, mosquitoes, fever.
- **Fodder cycle:** Mahesh's green fodder to Savitri's dairy; supply rises after the first rain.

## 4. Weather model (simple)

| Condition | Rule |
|-----------|------|
| Heat | Days 1-13: 40-43°C; comfort drops at midday; outdoor work moves to dawn and dusk |
| Monsoon onset | A day drawn in 14-28 weighted toward the later half; heavy rain on that day |
| Thunderstorm | After onset, 25% of evenings |
| Power trip | Base 15% per day; +20% on hot evenings; ×3 in storms |
| Flood at the south crossing | After 2 consecutive heavy-rain days |

## 5. Event concepts (26)

Each event lists its **trigger**, **who is drawn in** and **consequences**. None adds drama on its own: they only create circumstances in which characters decide.

| # | Event | Trigger / conditions | Who | Consequences | Frequency |
|---|-------|----------------------|-----|--------------|-----------|
| E01 | **Haat day** | Every Thursday | Everyone | Crowds, trade, rumours ×3, Chhotelal restocks, Savitri sells, small thefts or disputes | Weekly |
| E02 | **Open Panchayat meeting** | Alternate Saturdays | Kamla, Bhola, Raghav, complainants | Decisions, deferrals, public rows, new gossip | Fortnightly |
| E03 | **Gram Sabha** | Quarterly | Whole village | Accounts questioned; trust shifts; S02, S03, S06, S09 can crack | Quarterly |
| E04 | **Block review day** | Monthly | Raghav | He is away; Kamla has to act alone; he may hear news about grants and his transfer | Monthly |
| E05 | **Pehli Barish ki Khichdi** | First rain ≥ 20 mm | Everyone | The village cooks and eats together; rivalries pause; Harmony rises; roofs leak; a chance for reconciliations; Bhola and Kamla must share a platform | Yearly |
| E06 | **Power cut** | Heat, storms, load shedding | Savitri, Gopal, Raghav, everyone | Chiller risk, study interrupted, tapri dark, tempers short | Frequent |
| E07 | **Pump failure** | Hand pump overused or failing | Pani Chowk crowd, Gopal, Mahesh | Water crisis grows; blame; improvised fixes | Occasional |
| E08 | **School reopening** | Day 23 | Sunita, parents, children | Parents see the wall and the roof; Sunita's mood tied to S06 | Yearly |
| E09 | **Admission drive and parent meeting** | After reopening | Sunita, Meena, Mahesh, Kamla | Enrolment pressure; discussions about the headmaster post | Yearly |
| E10 | **Wedding procession** | June to early July; a family event | Relatives, Meena (stitching), Ramesh (sales), Gopal (lights), Savitri (milk) | Roads blocked; a rush at the tailor; a big tapri day; people meet who do not usually meet | Seasonal |
| E11 | **Illness or death of an elder** | Rare; age and heat | Harish's circle, the whole village | The village gathers; feuds soften; old stories surface; a time for apologies | Rare |
| E12 | **Kirtan night** | Sundays; special on Guru Purnima | Ramesh (leads), Harish, Pintu, neighbours | Harmony up; friendship and gentle reconciliation | Weekly |
| E13 | **Late or broken-down bus** | Random with a bias for rain | Raghav, Pintu, Suresh (if travelling) | Delays; forced waiting conversations; missed deadlines | Occasional |
| E14 | **Stray cattle in the fields** | Broken fence, dry season | Mahesh, neighbours, Savitri | A fury; compensation haggling; fence repair | Occasional |
| E15 | **Voter list verification** | Pre-election year | Raghav, Kamla, Bhola, Harish | Door-to-door visits; who is on the list matters; mobilisation | Rare |
| E16 | **Block inspection or engineer's visit** | UC reminders; complaints | Raghav, Kamla | Sudden cleaning; stress; the unplanned truth can come out | Occasional |
| E17 | **The MLA's representative visits** | Election approach; reservation news | Kamla, Bhola, Ramesh | Both leaders seek attention; promises made; a rumour about favours | Rare |
| E18 | **Letter or parcel arrives** | Story-driven (Suresh, Vikas, university) | Rajan, the recipient, Harish | A decision point; news travels via the postman | Occasional |
| E19 | **Phone call from away** | Sundays; stress at home | Harish, Pintu, Raghav, Kamla (Anil) | Mood shifts; decisions (house sale, going home) | Weekly |
| E20 | **Heat stroke or fever** | Heat plus low comfort; monsoon fevers | Any villager | Others help; bonds form; work stops | Occasional |
| E21 | **Cricket night at the tapri** | A major match | Ramesh, Gopal, Pintu, Raghav, Bhola | Harmony and teasing; loud stories | Occasional |
| E22 | **Lost or found item** | Random | Any | An honesty test; trust moves | Occasional |
| E23 | **Credit settlement day** | Month end | Chhotelal and debtors | Stress; reminders; a kindness or a public embarrassment | Monthly |
| E24 | **Reservation notification** | Days 45-60 | Kamla, Bhola | A pivot in S03: if the seat opens, Bhola's candidacy; if reserved, new names | Once |
| E25 | **Solar pump scheme opens** | Day 30 | Raghav, Mahesh, Kamla, Bhola | Application list; fairness test; R12 consequences | Once |
| E26 | **South crossing floods** | Two heavy-rain days in a row | Savitri, Mahesh, Dakshin Khet | Deliveries blocked; the village helps or does not; a bridge request | Seasonal |

## 6. Special event: Pehli Barish ki Khichdi

The village's one shared ritual, invented by Shiv Prasad (Y-12).

- **Trigger:** the first heavy rain after Day 14.
- **Setting:** the square, under the banyan; huge pots; everyone brings a handful of rice or dal.
- **Roles:** Ramesh and Geeta cook; Savitri brings ghee; Chhotelal donates lentils (and will remind people later); Kamla serves first; Bhola must stand beside her; Meena organises the women; Harish tells the story of the first year; Pintu carries; Raghav, a stranger to the tradition, is "initiated".
- **Effects:** Harmony rises; open feuds pause for the evening; secrets are more likely to be told (confession effect); a perfect moment for reconciliation. If S02 is already public, the meal is awkward.
- **Failure mode:** if the water supply is still broken and S01 is hot, tempers may spoil it. The ritual does not auto-succeed.

## 7. Random event rules

- Random events may be **scheduled by the calendar** or **drawn by condition** from weather, season and state. They never choose a villager to wrong or to punish.
- A drawn event needs a plausible location and participants.
- Example: a **stray cattle** event requires a broken fence or dry grazing; it affects Mahesh because his farm is nearest, not because the script wants him angry.
- Frequency is capped: no more than two disruptive events (power cut, flood, cattle, fever) per day.

## 8. Festivals (approximate, moveable)

| Festival | Approx. Day | Game effect |
|----------|-------------|-------------|
| Rath Yatra (procession on the road) | 19-21 | Road activity; Ramesh sells more |
| Guru Purnima | 32 | Special kirtan; Sunita, Harish honoured |
| Sawan begins | 33 | Monday fasts; Kanwar groups on the road; meat sales dip |
| Nag Panchami | ~55 | Children's games |
| Raksha Bandhan | ~60 | Meena's busy time; family visits; sweets at Chhotelal's |

Other community events: wedding season (to about Day 28), the school's Independence Day programme (mid-August, beyond the first eight weeks).
