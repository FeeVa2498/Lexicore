# Lexicore – Changelog (design docs and data)

Newest first. Each entry lists what changed and which files a dev needs to re-read.
Files: **GDD** = Lexicore GDD · **Unlocks** = Lexicore Unlocks spreadsheet · **data/** = JSON exports · **words/** = dictionary export.
Shared copies live in the Google Drive folder *Lexicore / Doc / New Version* (updated together with the GitHub repo FeeVa2498/Lexicore).

---

## 2026-12-29 · Decision: normal-fight HP scaling
- The prototype table is the design: each enemy's HP ×1 / ×0.75 / ×0.62 / ×0.55 / ×0.5 for 1–5 enemies (total 1×, 1.5×, 1.86×, 2.2×, 2.5×). The GDD said 1–2 enemies ×1 (a pair would have 2× total HP and 2× damage, a big jump). No game change.
- GDD §12.4, `balance.json` groupHpScaling (was wrong), `encounters.json` note, Porting guide §9.1 closed.

## 2026-12-29 · Fight export for Unity
- New **`data/fights.json`**: all 103 fights (Acts 1–4: normal pools by size, elites, bosses), exported by starting each fight in the prototype. Per enemy: id, name, art, scaled max HP, base HP, damage scale, start Shield/layers/Force Field/form/Thorns, stage position, boss passive; per fight: background, music, XP/gold formulas, rewards; plus the selection rules.
- New C# `Core/Fights.cs` (`FightDef.FromJson`, `FightDef.PoolOf`) and a load test. Re-export with `node tools/export/export_fights.js`.
- GDD Appendix A, Porting guide §4.16.

## 2026-12-29 · v1.7.4 – Blood Ink: attack weapons only
- **Blood Ink** works only with attack weapons (Greatsword and any weapon that deals damage directly). With the Dumbbell, shields, poison, buff, draw or utility weapons the 🩸 button is greyed out, typing a missing letter does nothing, and switching to such a weapon removes Blood tiles from the bar.
- **Dumbbell** no longer gets +1 Might per Blood tile (it can't use them).
- GDD §6.1, §8.1. Data: `relics.json`, `weapons.json`, `heroes.json`. Porting guide §4.2. C#: `V17.CanUseBlood`, `V17.DumbbellMight(output)`.

## 2026-12-29 · v1.7.3 – Champion rework: no passive, Rage crit
- **Adrenaline removed**: no hero has a passive any more.
- **Greatsword** Critical is now **Rage**: + damage equal to the HP you are missing (88 HP → +0, 44 → +44, 22 → +66). Broken 3 and the Blood Ink refund were removed. Blood tiles still count double Spell Power.
- **Dumbbell** Critical heals **half the output**, at most 25% of Max HP. It is the Champion's only heal.
- Blood Ink HP is now paid when Cast is pressed, before the score sequence, so Rage on the board already counts it (the preview counts the pending cost too). The score sequence shows Rage as its own step.
- GDD §4.5, §5, §6.1, §8.1. Data: `weapons.json`, `heroes.json`, `relics.json`. Porting guide §4.1, §4.2. C#: `Scoring.cs` (Adrenaline removed, `Rage`), `V17Rules.cs`. Golden scoring 1,908/1,908, golden combat regenerated.

## 2026-12-29 · v1.7.2 – Fix: old Champion saves
- A Champion run saved before v1.7 had Berserker's Blood as its starter; on load it is now swapped for **Blood Ink** (saves carry `ver: 17` from now on). Champion select/help text updated for the new weapons.

## 2026-12-29 · v1.7.1 – Champion weapons fit Blood Ink
- **Greatsword**: Blood tiles in the word count **double Spell Power**. Critical: Broken 3 and **refunds the HP paid for Blood Ink** on that cast. The old self-damage (20% of output) is gone.
- **Dumbbell**: Might gained +1 per Blood tile in the word. Critical heal (2 × Might) is capped at **25% of Max HP**.
- GDD §5, §6.1. Data: `weapons.json`. Porting guide §4.2. C#: `Scoring.cs` (Blood edge), `V17Rules.cs`, `Tiles.Blood` in the tests; golden scoring **1,908 / 1,908** (21 new Blood tile cases), golden combat regenerated.

## 2026-12-29 · v1.7 – Paint rework, Blood Ink, Hone, Act events, single-letter build, score sequence
- **Paints**: **Red** now adds **Arcana** by the number of red tiles in the cast (Fibonacci × 0.5: 1 → +0.5, 2 → +1, 3 → +1.5, 4 → +2.5, 5 → +4, 6+ → +6.5 cap), any weapon, not on single tiles. **Blue removed** (merged into red; old blue tiles load as red). **Gold** gives gold by count (Fibonacci × 2: +2, +4, +6, +10, +16, +26). Green unchanged. **Painter**: up to **3** tiles (was 5).
- **The Champion's new starter relic: Blood Ink**: type letters you don't have; each becomes a one-use Blood tile; the cast costs 2 / 3 / 5 / 8 / 13 / 21 HP by the number of Blood tiles; can't cost your last HP. 🩸 picker button next to Cast. **Berserker's Blood** is now a common relic.
- **Rest Site: Hone** (3rd option): one weapon's Arcana +0.5, max 2 per weapon. The only permanent Arcana source.
- **Act events** on "?" nodes: 55% an unseen event of the current Act, else a mini-game. 5 per Act (Act 1: Carving Tree, Slime Nest, Lost Scribe, Wildflower Meadow, Abandoned Camp; Act 2: Scrap Dealer, Old Printer, Broken Vending Machine, Graffiti Wall, Back-Alley Casino; Act 3: Interrogation Room, Alien Lab, The Escapee, Echo Chamber, Old Armory), The Living Fossil (Acts 1–2), Act 4: Memory Core, Backup Station. New tile **Level 3** (+6 Spell Power, events only).
- **Single-letter build**: **Twin Moons** asks Odd or Even on pickup (Odd Fang folded into it; a single tile counts as odd). New common relic **Hermit's Candle** (single tile +8 Arcana). **Living Fossil** event makes a tile **Evolving** (+5 Spell Power forever per kill). **Long Scroll** now scales with length (3: +0.5 … 8+: +6.5, was +3 at 7+).
- **Score sequence**: on Cast the board counts Spell Power tile by tile, then adds each Arcana source one at a time (relic flash + tag), with flames that grow and a tone that rises at every step, then the total slams in (bigger sound and shake when hot). A click speeds it up.
- Save migration: v1.6 saves keep working (blue → red, Odd Fang → Twin Moons on Odd).
- GDD v1.7: §4.5 (formula, score sequence), §5, §7.3, §8, §8.1, §8.2, §8.4, §11.3, §11.6, new §11.7 (Act events) and §11.8 (single-letter build), §15.2, §20. Data: `tiles.json`, `relics.json` (− r2, + bloodink, + hermit, blood → common), `heroes.json`, `balance.json`, new **`events.json`**. Unlocks sheet (Heroes, Always Available). Porting guide §4.1, §4.2, §4.11, §4.16, §5.3, §7.1. C#: `Tiles.cs`, `MultRelics.cs`, `Scoring.cs` (+ `ArcanaSteps` / `SpellSteps` for the score sequence), new `V17Rules.cs`; golden scoring regenerated (**1,887 cases, C# 1,887/1,887**), golden combat regenerated (paint scenario updated; reward rolls after a win shifted because the score sequence's screen shake uses randomness).

## 2026-10-17 · v1.6 – Scholar crit 5, Woodpecker Beak, relics +1, centre score board
- **Spellbook** (Scholar): Critical length 2 → **5**. Tutorial Critical lesson is now MAGIC (5 letters). Journal unchanged (already ignores single-tile casts).
- **Journal**: click it to open a log of this combat's words, grouped Cast once / Cast twice / 3+ times.
- **New common relic: Woodpecker Beak**: an attack with even damage becomes (damage ÷ 2) pecks of 2, with an accelerating peck animation. Thorns, Rusty Nail and Chalk Tally count it as one attack.
- **All Mult relics +1** (counting relics +1 per unit): e.g. Twin Moons 0.7 → 1.7, Vowel Prism 0.45 → 1.45 per vowel, Long Scroll 2 → 3; Monocle +3 → +4, Parrot +2 → +3.
- **Scrapipede**: a fallen segment reassembles after **2 turns** (was next turn); a gold link aura joins the segments.
- **The Gatekeeper**: Force Field 12 → **6** cells, Recharge Field +8 → **+2**.
- **Map**: more "?" event nodes (floors 2–3 event 30 → 45%, floor 5 24 → 33%, floor 7 16 → 26%).
- **Score board**: `Spell Power × Arcana = output` moved from the pedestal to a big board in the middle of the screen, 3 size tiers with crayon starbursts and sparks. Pedestal slimmer (≈400 px). Fixed: the pedestal was stretched over the hero in the Gemini fight.
- GDD v1.6: §4.1, §4.5 (score board tiers), §4.8, §4.10, §6.1, §8.1, §8.2, §8.4, §10.1, §13, §13.4, §14.1, §15.3, §20. Data: `weapons.json`, `relics.json` (+ woodpecker), `enemies.json`, `balance.json`, `story.json`, `heroes.json`, `statuses.json`. Unlocks sheet (always-available list). Porting guide §4.1, §4.4, §4.8, §4.9, §4.11, §4.13, §5.3. C# `MultRelics.cs` / `Scoring.cs` updated; both golden files regenerated (C# scoring 1,816/1,816).

## 2026-10-15 · Encounter pacing, Act 1 boss nerf, tile motion, compact sigil box
- **Encounter pacing** is now configurable per Act and per normal-fight number (`encounterRules` in `encounters.json`). Act 1: 1st fight always one enemy, then mostly pairs, **never 3 enemies**. Acts 2–3: trios only from the 4th (Act 2) / 3rd (Act 3) normal fight. Quads are no longer used by normal fights. Replaces the old floor-based pools.
- **HP nerfs**: Mother Mycelia 165 → **140**, Sporeling 18 → **14** (full-HP burst 6 → 5 Poison), The Titan 180 → **155**.
- **Tile motion**: cast tiles and End-Turn discards fly into the Discard pile; drawn tiles fly from the Draw pile into the hand.
- **Sigil box** redesigned: smaller, two rows (tiles / weapon + score + buttons), no rune strip; it no longer covers the front enemy's intent in 3–5 enemy fights.
- GDD v1.5: §4.1, §10.1 (pacing table), §13 (HP), §13.4 (Regrowth text). Data: `encounters.json`, `enemies.json`. Porting guide §4.16. Golden combat tests regenerated.

## 2026-10-13 · Unity port kit (Unity 6.3 LTS · UI Toolkit)
- New **Unity porting guide** (`docs/UNITY_PORTING.md`, Drive: *Lexicore Unity Porting Guide*): architecture (pure C# Core + UI Toolkit), data loading, the exact rules the prototype runs (cast order, weapon effects, damage pipeline, end/start of turn, enemy phase, relic hooks, consumables, boss gimmicks, rewards), UI Toolkit screen plan, art, tests, dead code to skip.
- New **C# Core** in `unity/Assets/Lexicore/Core/`: scoring (`Scoring.Evaluate`), the 25 Mult relics, word list loader, tiles, weapons, MiniJson. Copy `unity/Assets/Lexicore` into the Unity project.
- New **golden tests** recorded from the prototype: `golden_scoring.json` (1,816 cases, the C# scoring passes all of them) and `golden_combat.json` (103 combat scenarios for the combat port). Generators in `tools/golden/`.
- Found while testing: normal-fight **HP scaling** in the prototype is `[1,1,.75,.62,.55,.5][group size]` (2 enemies ×0.75, 3 ×0.62…) while the GDD says 1–2 ×1, 3 ×0.75. Design decision pending; the golden tests follow the prototype.

## 2026-10-13 · Word validity: swears always valid, easter eggs invalid
- **Swear words** (`SWEARS`, 64) are now always valid words; Swear Jar no longer unlocks them and only gives +2 Arcana per swear word. 3 of them (e.g. DUMBASS) are not in the base dictionary and were added to the valid list.
- **Easter-egg spellings** (FVCK, SH!T, NIGERIA…) are **not** valid casts any more: the bar shakes, nothing is spent, and the attempt unlocks the secret achievement (That Was Close / Close Enough).
- New `words/valid_words.txt`: all 193,091 valid words, one per line. `lexicon.tsv`: column `inDictionary` replaced by `source` (dictionary / swearList); every row is valid.
- GDD: §4.4, §8.2 (Swear Jar), §14.2, Appendix A. Data: `relics.json` (Swear Jar text), `achievements.json` (descriptions + note), `words/tags.json` (notes).

## 2026-10-13 · Champion: Undying removed
- The Champion's **Undying** passive (once per Act, survive a killing blow at 16 HP) is removed from the game: it was never an approved design. Only the Phoenix Feather consumable can revive the hero now. Adrenaline stays.
- GDD: §4.7, §5, §20 (open issue about the Undying/Phoenix order deleted). Data: `heroes.json` (passive and playstyle text).

## 2026-10-13 · Docs v1.4 – Dev handoff pack

**New**
- Google Drive mirror of all docs and data (folder *Lexicore / Doc / New Version*, see `docs/DRIVE.md`).
- **Lexicore Unlocks** spreadsheet: unlock levels 1–10 (XP needed, cumulative XP, relic + consumable per level), XP per fight by Act, run XP estimate, hero unlocks, the list of always-available relics/consumables. Inputs on the *Settings* block; everything else is formulas. Drive: one-tab Google Sheet; GitHub: `docs/Lexicore_Unlocks.xlsx` (6 tabs).
- **words/lexicon.tsv**: the full playable dictionary (193,088 words, 2–10 letters) with length, base Spell Power, noun/verb/adjective flags, animal/job/color/swear tags, inDictionary. Large file (5.8 MB): kept in the GitHub repo only, https://github.com/FeeVa2498/Lexicore/blob/main/data/words/lexicon.tsv (raw: https://raw.githubusercontent.com/FeeVa2498/Lexicore/main/data/words/lexicon.tsv).
- **words/tags.json**: theme word lists (animals 273, jobs 216, colors 79, swears 64), easter-egg spellings, counts, and the tag-matching rules.
- **words/pos.js**: build-time script that turns WordNet into the noun/verb/adjective mask.
- **data/progression.json**: XP thresholds `[80 … 215]` added.

**Changed**
- `enemies.json`: move names in every move cycle; `bossGimmick` is now an object `{id, name, description}`; Mother Mycelia `startingStatus.regrowth = 5`; Sporeling cycle and lore updated (bursts by HP left); stale Rival's Banner note removed.
- `statuses.json`: keywords 27 → 37 (icons for every keyword, boss mechanics tagged "(boss)"); new `bossPassives` block (7 boss gimmicks).
- `potions.json` / `relics.json`: `unlockLevel` on every locked item; UI wording "potion" → "consumable"; Cracked Lens text; Cracked Flask note fixed.
- `balance.json`: Journal per combat; events pool adds Painter (+ Arcade Token note); consumable wording.
- `tiles.json`: reward tiles are unpainted, 10% Fortified, always Level 2 with Laminator.
- `story.json`: tutorial Critical steps now teach GO (2-letter Spellbook crit).
- `heroes.json`: Champion playstyle text (Berserker's Blood, Greatsword crit).
- **GDD**: version 1.4; "potion" → "consumable" everywhere in the text; tutorial Critical is now GO (2 letters); relic category counts (Mult 25, Common 34); locked heroes on character select; §8.1 starter relic table fixed (Hero column); save keys in §14.4; §9 Consumables table rebuilt with an *Unlock level* column; Journal = per combat (formula block); Cracked Flask / Bottle Rack wording; Glossary tab names; §14.6 points to the Unlocks spreadsheet; Appendix A lists every data file with up-to-date counts (21 weapons, 43 enemies, 71 relics, 29 consumables).

## 2026-10-13 · Game build – Hero rework and unlock progression
- Journal doubles the 2nd cast of a word **per combat** (was per run).
- Berserker's Blood: +1 damage per 4 missing HP (no more end-of-fight heal). New relic **Thermos**: heal 8 at end of combat.
- Greatsword: crit at 3 letters → Broken 3, you lose max(2, 20% of output) HP; no per-swing HP cost, no Rage.
- Dumbbell: crit 5, Might = output ÷ 5. Spellbook: crit 2 letters → +1 Energy next turn.
- Unlocks: Scholar at start, Champion = reach Act 1 boss, Mercenary = reach Act 2 boss; 10 levels × (1 relic + 1 consumable), Swear Jar last; Unlocks bar on the death/victory screen.
- Glossary: "???" until seen; starter relics first; *Cheat: unlock all* and *Reset progress* buttons (**testing only, remove before release**).
- "Potion" renamed **Consumable** in all UI text.
- GDD: §14.6, §15.3. Data: `progression.json` (new), `heroes.json`, `weapons.json`, `relics.json`.

## 2026-10-13 · Game build – Boss gimmicks
- Mother Mycelia: Regrowth 5 per living Sporeling. Sporeling 18 HP, bursts for 1 Poison per 3 HP left.
- The Titan: words under 5 letters deal half damage; debuffs on it are halved.
- Ancient Stone Gargoyle: Living Statue (Petrify → +30 Shield, 8 Thorns; Awaken → 14 + 2 per Thorn, Thorns cleared).
- Gemini: Twin Bond (+6 Might when the other twin dies).
- Prisoner Zero: Time Haste ×2 / Time Slow loop (Slow takes ×2 damage). Replaced Time Prison.
- The Gatekeeper: Force Field 12 cells, Recharge +8.
- LEXICORE: Syntax Filter + Firewall (max 70 damage per player turn, reaching it ends the turn).
- Retired keywords removed: Layered Armor, Time Prison, Two Forms, Stone Skin.
- GDD: §13.4. Data: `enemies.json`, `statuses.json`.

## 2026-10-13 · Game build – Batch 5 and UI
- Consumable Use/Discard menu at the cursor; hand sort button; rune pedestal sigil UI; triggered relics glow with Arcana badges.
- Multi-hit attacks (bat 5×2, crow 5×3, mantis 7×3, drone 9×3, jar 6×3); Thornbloom Thorns; Spike Shield (was Mirror Ward); Shield Slam = 50% Shield + output, crit Stun.
- Boss relic reworks (Insomnia Lamp, Cracked Flask, Rival's Banner); Umbrella 8, Sandbag 10 Shield; Arcana relics under 1 get +0.2.
- New consumable Panacea; every consumable redrawn with its own silhouette.
- GDD: §4.10, §6, §8, §9, §15.3. Data: `weapons.json`, `relics.json`, `potions.json`, `enemies.json`.

## 2026-10-12 · Game build – Content packs
- New enemies: Needle Hog, Boombox Baboon, Riot Turtle, Tesla Jelly, Patch Bot; elites Scrapipede (Reassemble) and Hive Mind.
- Relics check each comma word separately; word-type relics (WordNet), Swear Jar, theme relics (animal/job/color), Paper Cut, Laminator, Arcade Token and more; weapon Midas Touch.
- Victory popup with 3 tiles; Painter moved to ? events; NPCs on every event.
- Ending rewrite; Endings tab in the Glossary (all endings unlocked for testing).
- GDD: §8, §11, §13, §16. Data: all.

## 2026-10-10 · Docs v1.0
- First GDD and data export (`data/*.json`).
