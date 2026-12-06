# Cast: the twelve villagers of Phulera

**This file is canonical for who the villagers are.** At the project owner's request the cast uses the character names of the *Panchayat* web series. Every line of dialogue, storyline detail, schedule and piece of art in this project is our own; no scenes are reproduced and no actor likenesses are drawn. The game snapshot is the early-series setup: Manju Devi is the elected Pradhan, Brij Bhushan Dubey is the Pradhan-pati who still runs things from the veranda.

Code source of truth: `src/data/villagers.ts` (profiles and schedules), `src/data/relationships.ts` (starting feelings), `src/data/rumors.ts`, `src/data/seedMemories.ts`, `src/data/debts.ts`, and `src/data/roles.ts` (which villager plays which part in the stories).

## Who is who

| id | Name | Called | Role | Story role (`roles.ts`) |
|---|---|---|---|---|
| `abhishek` | Abhishek Tripathi | Sachiv Ji | Panchayat Secretary, studying for an exam that could take him away | `SECRETARY` |
| `brij_bhushan` | Brij Bhushan Dubey | Pradhan Ji | Pradhan-pati | `PRADHAN_PATI`, secret keeper |
| `manju_devi` | Manju Devi | Manju Devi | Elected Pradhan; took ₹35,000 from the water fund for the school wall | `HEAD`, secret keeper |
| `vikas` | Vikas | Vikas | Office assistant; gets the hand pump mended, forgets the tap at home | `FIXER` |
| `prahlad` | Prahlad Pandey | Prahlad Chacha | Respected elder; lent Vikas ₹5,000 | `WALL_THANKER` |
| `rinki` | Rinki | Rinki | The Dubeys' daughter, deciding her own next step | |
| `bhushan` | Bhushan | Banrakas | Challenger, counting votes against the Dubeys | `CHALLENGER` |
| `kranti_devi` | Kranti Devi | Kranti Devi | Bhushan's wife, with her own ambitions | |
| `binod` | Binod | Binod | Banrakas's man; repeats what he hears | `CREDULOUS` |
| `mla_chandrakishore` | Chandrakishore Singh | Vidhayak Ji | Regional MLA, at odds with Pradhan Ji | `MLA` |
| `madhav` | Madhav | Madhav | Sees who went where and writes it down | `WATCHER` |
| `khushboo` | Khushboo | Khushboo | Vikas's wife; wants water and a working tap | `HOME_FIX_ASKER` |

Surnames we could not verify were left off rather than invented.

## Reading the older lore docs

The other files in `docs/game-design/` were written for an earlier, fully original cast. Their **systems** (needs, memory, gossip ladders, Panchayat meetings, calendar, the water-fund secret) still apply. Their **names** map onto this cast as follows, by story role:

| Earlier name | Now |
|---|---|
| Raghav Mishra (Secretary) | Abhishek Tripathi |
| Kamla Devi (Sarpanch) | Manju Devi (Pradhan), with Brij Bhushan Dubey as Pradhan-pati |
| Bhola Yadav (challenger) | Bhushan, "Banrakas" |
| Gopal Tiwari (repairs) | Vikas |
| Savitri Pal (the broken cooler) | Khushboo (the leaking tap at home) |
| Sunita Sharma (thanks everyone for the wall) | Prahlad Pandey |
| Harish Shukla (long memory) | Prahlad Pandey |
| Ramesh Kushwaha (village radio) | Madhav, with Binod |
| Pintu Verma (overhears, half understands) | Binod |
| Chhotelal Gupta, Meena Chauhan, Mahesh Patel | No direct counterpart; their threads were dropped or folded in above |

Where an older doc and this file disagree about a person, this file wins.
