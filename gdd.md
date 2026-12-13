# Graphite Bay — Game Design Document (GDD)

> **Status:** Working Vertical Slice / Issue #1 Prototype  
> **Genre:** 2D Side-Scrolling Comic-Book Action-Platformer / Beat-'Em-Up  
> **Platform:** Web (Desktop Keyboard & Mobile Touch) + Standalone Single-File HTML  
> **Visual Style:** Hand-drawn pencil & graphite art layered over Ben-Day halftone comic panels

---

## 1. Executive Summary & High Concept

### Elevator Pitch

**Graphite Bay** is a tactile, hand-drawn comic-book action-platformer where you play a stout, anchor-tattooed sailor punching and leaping across a living comic strip. Each level unfolds as a sequence of color-coded comic panels—complete with paper gutters, yellow narrative captions, speech bubbles, and explosive *POW!* onomatopoeia—as you brawl dockside bullies and topple pompous naval officers to keep the harbor safe.

### Design Pillars

1. **Living Sketchbook Aesthetic:** Every character, prop, and backdrop is hand-drawn in graphite pencil on paper, composited over vibrant halftone-tinted comic panels. Characters pop like crisp paper cutouts; backgrounds blend into the ink via multiply compositing.
2. **Punchy, Readable Arcade Feel:** Simple 3-action controls (Move, Jump, Punch) enhanced by responsive platforming (coyote time, jump buffering, variable jump height) and kinetic combat feedback (wind-up frames, speed lines, hit-flash, knockback, screen shake, and comic impact words).
3. **Comic-Strip Pacing & Humor:** Levels read left-to-right like an issue of a classic adventure comic. Panel gutters act as natural beat changes—shifting color palettes, lighting, and encounter rhythm—while speech bubbles and cheeky captions deliver lighthearted storytelling without interrupting play.
4. **Pick-Up-And-Play Anywhere:** Zero-install HTML5 Canvas architecture with seamless keyboard and mobile touch support, plus a single-file bundler for frictionless sharing.

### Target Audience

- Players who enjoy classic 2D arcade action-platformers (*Cuphead*, *Comix Zone*, *Popeye*, *Shovel Knight*, classic *Mario* / *Streets of Rage*).
- Casual and mid-core web/mobile players looking for short, replayable, high-charm "comic issue" sessions (5–10 minutes per issue).

---

## 2. Current State Assessment (Codebase Audit)

The repository currently contains a complete, playable **Issue #1** vertical slice (`index.html`, `css/style.css`, `js/game.js`, ~603 lines of vanilla JavaScript, zero runtime dependencies beyond Google Fonts `Bangers` and `Comic Neue`).

### What Is Already Built & Working

| System | Current Implementation (`js/game.js`) |
| --- | --- |
| **Engine & Rendering** | Fixed virtual height (`VH = 540`), adaptive width (`VW = 640–1000`), DPR scaling up to 2x, 2x physics sub-stepping per frame (`dt` capped at `0.033s`), `requestAnimationFrame` loop. |
| **Comic Presentation** | 6 panels (`WORLD_W = 6000`, 1000px each), procedural Ben-Day halftone dot patterns (`dots()`), multiply-blended pencil backgrounds (`bg0.jpg`–`bg5.jpg`), 22px cream panel gutters with black ink borders, yellow caption boxes, dynamic speech bubbles, impact bursts, and pop-in onomatopoeia. |
| **Controls** | Keyboard (`Arrows`/`WASD`, `Space`/`Up`/`W`, `X`/`J`/`Z`) and responsive touch buttons (`◀`, `▶`, `POW`, `JUMP`) with pointer capture and mobile portrait rotation prompt. |
| **Player Physics** | Ground/air acceleration (`2200` / `1400`), max speed (`240 px/s`), friction, coyote time (`0.10s`), jump buffer (`0.12s`), variable jump height (`vy = -640`, cut to `-250` on release), gravity (`1750`), moving-platform riding. |
| **Combat** | Single punch (`0.32s` active duration: `0.08s` wind-up + `0.16s` fist hitbox `70×48` + recovery, `0.42s` cooldown, `0.15s` buffer). Frontal punch grants brief contact-damage protection. Hit causes red tint flash, `0.45s` stun, knockback, screen shake, burst, and random hit word (`POW!`, `BAM!`, `WHAM!`, `BONK!`, `THWACK!`, `SOCK!`). |
| **Health & Checkpoints** | 3 hearts (`lives`), `1.4s` invulnerability frames with blink/hurt/flail states, pitfall water splash respawn (`SPLASH!`), 2 Cadet checkpoints (`x = 2930`, `x = 4930`), boss arena lock (`x > 5060`). |
| **Entities** | 5 patrolling/chasing Brutes (2 HP), 1 multi-phase Boss (The Officer, 5 HP), 5 NPCs (3 Kids, 2 Cadets), 17 collectible Stars (`★`), 1 active moving barge platform, static crates, barrels, planks, and decor props (ropes, lamp, checkpoint flags). |
| **Art & Build Pipeline** | Python/OpenCV scripts (`tools/cut_sprites.py`, `tools/prep_backgrounds.py`) convert scanned pencil sheets into transparent white-filled PNG sprites and clean white-paper JPG backgrounds. `tools/build_single_file.py` bundles everything into `dist/graphite-bay.html`. |

### Current Gaps & Unfinished Hooks

- **No Audio:** All feedback is currently visual; there are no sound effects or music.
- **Combat & Enemy Depth:** The Sailor has only one basic punch. Brutes deal contact damage only (no wind-up/attack animation). Crates and barrels are static collision boxes rather than breakable/interactive objects.
- **Unused Code & Art:**
  - `dizzy(x, y)` (orbiting stars effect) is implemented in `js/game.js` (lines 470–474) but never invoked.
  - `source-art/actions-sheet.png` contains additional drawn cells (e.g., Cadet/Officer hurt & KO variants) not yet mapped in `tools/cut_sprites.py`.
  - `MOVERS` defines two moving platforms, with the second popped off (`MOVERS.pop()`).
  - `drawScenery()` procedural fallback exists for panels without drawn backgrounds, useful for rapid prototyping of new issues.
- **Meta-Game & UX:** No pause menu, no volume/controls settings, no issue select, no star-rating/score persistence (`localStorage`), and Game Over ("TO BE CONTINUED...") resets the entire level from scratch rather than offering a checkpoint retry option.

---

## 3. Story, World & Aesthetic Direction

### Premise — *The Iron Blockade of Graphite Bay*

In the bustling port of **Graphite Bay**, the pompous **Admiral's Garrison** has declared martial law over the harbor. Under orders from the mysterious Rear Admiral, **The Officer** marches onto Pier 1 at dawn, impounds the Sailor's trusty schooner *The Iron Gull*, and seizes the harbor's prized **Golden Compass**—the heirloom chart-key that keeps the local fishing fleet safe through the shoals. When **The Kid** tries to swipe the Compass back, the Officer's Brutes grab him and haul him off toward the Garrison Barracks.

Left knocked flat on the pier with nothing but his anchor tattoo and his iron fists, **The Sailor** dusts off his cap and sets out across the harbor—panel by panel—to rescue the Kid, reclaim the Golden Compass, and break the Officer's stranglehold on Graphite Bay.

### 3-Issue Storyboard Arc

- **Issue #1 — *The Stolen Compass* (12 Panels — Expanded & Playable Now):**  
  Dawn to midnight across Graphite Bay. The Sailor fights from the impounded docks through the warehouse district, survives a mid-issue ambush at the Cargo Yard Gate (where the Officer taunts him and flees), crosses the treacherous moonlit harbor barges and crumbling piers, storms the Barracks Courtyard, and defeats the Officer in a 2-phase duel to free the Kid and recover the Compass—only to discover the Officer's orders are stamped *"SHIPYARD DRYDOCK — PROJECT IRONCLAD."*
- **Issue #2 — *Shipyard Showdown* (12 Panels — Planned):**  
  Following the stamped orders into the towering drydocks and crane towers, the Sailor discovers the Garrison is stripping impounded harbor boats to build an armored warship. Introduces breakable crates, crane lifts, barrel-tossing Quartermasters, and **Foreman Ironjaw** (rivet-hammer shockwave boss). Ends with the ironclad launching out into the fog.
- **Issue #3 — *The Admiral's Ironclad* (12 Panels — Planned):**  
  The Sailor boards the steam-belching dreadnought *HMS Ironclad* at sea—battling across the gangplank, boiler room (steam vents), gun deck (punch-back cannonballs), and bridge—culminating in a showdown with **Captain Brassbeard & The Rear Admiral** to lift the blockade for good.

### Issue #1 Comic-Strip Storyboard

#### Opening Comic Page (4-Panel Intro — Tap/Key to Advance)

1. **Panel A (Dawn at Pier 1):** The Officer holds up the gleaming Golden Compass: *"BY ORDER OF THE ADMIRAL, THIS HARBOR IS CLOSED!"*
2. **Panel B (The Kid Intervenes):** The Kid leaps in: *"HEY! THAT COMPASS BELONGS TO THE FLEET!"*
3. **Panel C (The Capture):** A Brute grabs the Kid while the Officer laughs: *"LOCK THIS STOWAWAY IN MY OFFICE! BRUTES — CLEAR THE DOCKS!"*
4. **Panel D (The Sailor Rises):** The Sailor cracks his knuckles, eyes narrowed: *"NOBODY TOUCHES MY SHIP — OR THE KID."* → **SMASH CUT TO GAMEPLAY!**

#### Playable 12-Panel Storyboard (`WORLD_W = 12000`)

| Act | Panel | X Range | Palette & BG | Caption | Story Beat & Gameplay Escalation |
| --- | --- | --- | --- | --- | --- |
| **Act I: The Docks** | **1** | `0–1000` | Sky Blue (`bg0`) | *"DAWN ON PIER 1 — THE IRON GULL IS IMPOUNDED!"* | Quick onboarding + immediate action: Kid's friend warns you the Officer headed east; first Brute patrol + crate jump + 3 Stars. |
| | **2** | `1000–2000` | Warm Amber (`bg1`) | *"THE BRUTES HAVE BARRICADED PIER 9!"* | First water pit with stepping planks, two patrolling Brutes, and your first **rolling barrel** hazard tumbling down the walkway. |
| | **3** | `2000–3000` | Golden Ochre (`bg0` flipped) | *"ROTTEN PLANKS OVER THE OLD SLIPWAY!"* | Introduces **crumbling pier planks** (`CREAK!`) over wider water gaps, high-road Star trail vs. low-road Brute brawl. |
| | **4** | `3000–4000` | Mint Green (`bg2`) | *"UP THROUGH THE CARGO STACKS!"* | Vertical crate-and-plank maze, elevated Brute guarding a Star cache, **Checkpoint #1** (Cadet). |
| **Act II: The Ambush & Crossing** | **5** | `4000–5000` | Deep Teal (`bg2` flipped) | *"THE OFFICER'S MEN HOLD THE CRANE YARD!"* | Introduces **vertical crane lift** + rolling barrel chute + first **Heavy Enforcer** (4 HP, red vest tint, armored charge). |
| | **6** | `5000–6000` | Sunset Orange (`bg4`) | *"HALT! THE CARGO GATE IS SEALED!"* | **MID-ISSUE MINI-BOSS ARENA:** The Officer appears briefly to taunt (*"DEAL WITH HIM, BOYS — I HAVE A FLEET TO RUN!"*) and locks the gate. Fight **First Mate Crag (5 HP Enforcer)** + Brute backup to unlock the gate! |
| | **7** | `6000–7000` | Twilight Violet (`bg3`) | *"NIGHT FALLS OVER GRAPHITE BAY..."* | **Checkpoint #2** (Cadet). Moonlit bay crossing begins: horizontal moving barge + crumbling planks over deep water. |
| | **8** | `7000–8000` | Midnight Indigo (`bg3` flipped) | *"ONE WRONG STEP INTO THE DEEP!"* | Dual moving barges (horizontal + vertical) with precision Star arcs and a Brute guarding the landing pier. |
| **Act III: The Barracks** | **9** | `8000–9000` | Brick Crimson (`bg4` flipped) | *"THE GARRISON BARRACKS WALL!"* | Heavy combat gauntlet: rolling barrels + two Brutes + elevated plank bypass route with secret Stars. |
| | **10** | `9000–10000` | Warm Rust (`bg1` flipped) | *"THROUGH THE GUARD COURTYARD!"* | Multi-tier courtyard brawl: Heavy Enforcer + patrolling Brutes + crumbling bridge shortcuts. |
| | **11** | `10000–11000` | Amber Alert (`bg4`) | *"THE OFFICER'S DOOR LIES JUST AHEAD!"* | **Checkpoint #3** (Cadet warning: *"He's furious, sir! Watch his double-charge!"*). Final barrel sprint & elevated Star stash. |
| | **12** | `11000–12000` | Gold (`bg5`) | *"SHOWDOWN IN THE OFFICER'S OFFICE!"* | **2-PHASE BOSS ARENA:** The Officer (8 HP). Phase 1: saber charge, slash, super-armor recovery. Phase 2 (≤4 HP): *"ENOUGH! ALL HANDS!"* — rapid double-charge + barrel toss + dizzy punish window. Free the Kid & reclaim the Golden Compass! |

#### Closing Comic Finale (Victory Screen)

- **Collector Grade** (**MINT / NEAR MINT / FINE / GOOD**) based on Stars collected, remaining Hearts, and clear time.
- **Teaser Strip:** The Sailor inspects the Officer's fallen ledger: *"NEXT ISSUE — #2: SHIPYARD SHOWDOWN! WHAT IS PROJECT IRONCLAD?"*

### Visual Identity & Art Pipeline

- **Graphite-on-Paper Characters:** Hand-drawn pencil outlines and shading with opaque white fills (`cut_sprites.py` flood-fills interiors while stripping outer paper to transparent alpha). Characters read cleanly against any colored background.
- **Halftone Panel Coloring:** Each 1000px panel has a signature pastel/saturated flat fill overlaid with a 40% opacity Ben-Day dot pattern. The pencil background drawing is composited on top using `multiply` blending so paper disappears and graphite lines tint naturally into the panel color.
- **Comic Framing:** Thick `#111` ink outlines (`3px–8px`), cream `#fffdf5` gutters (`22px` wide) between panels, and a continuous outer page border framing the viewport.
- **Typography:** `Bangers` (display titles, HUD counters, impact words) and `Comic Neue` (captions, speech bubbles).

### Character Bible

#### Existing Cast (Issue #1)

| Character | Role | Visual Design | Personality / Behavior |
| --- | --- | --- | --- |
| **The Sailor** | Protagonist | Stocky, sleeveless tank top, anchor tattoo on right bicep, rolled trousers & boots. | Stoic, heroic, expressive in action (flails when falling, flexes on victory, readies fists when foes are near). |
| **The Kid** | Dockside Guide / Rescue Target | Slim youth in dark sweater and trousers. | Friendly and plucky; gives tutorial tips, warns about hazards, and awaits rescue from the Officer. |
| **The Cadet** | Checkpoint Ally | Neat young enlisted recruit in buttoned tunic and belt. | Earnest and secretly rooting for the Sailor; snaps a salute and raises the flag to hold your checkpoint. |
| **The Brute** | Core Enemy | Hulking bearded brawler in a vest with massive forearms. | Territorial dockside muscle; patrols walkways and charges angrily (`!`) when the Sailor enters range. |
| **The Officer** | Issue #1 Boss | Tall, mustachioed military commander in braided tunic, plumed shako hat, and saber. | Pompous, bark-heavy disciplinarian (*"HALT, YOU SCOUNDREL!"*, *"DROP AND GIVE ME FIFTY!"*) who telegraphs sword charges and slashes. |

#### Planned Cast (Future Issues)

- **The Quartermaster (Enemy):** Tosses rolling barrels or wooden crates from elevated ledges.
- **The Boatswain (Heavy Enemy):** Wields a swinging anchor-chain or heavy wrench; requires jumping over a low sweep or baiting a whiffed strike.
- **The Signalman (Ranged Enemy):** Uses semaphore flags or a flare pistol to fire slow, dodgeable ink-arc projectiles.
- **The Harbor Master / Ironclad Captain / Rear Admiral (Future Bosses):** Escalating multi-phase comic villains for Issues #2–#5.

---

## 4. Core Gameplay & Mechanics

### 4.1 Movement & Platforming

The current platforming feel is snappy and forgiving—keep this foundation and refine it:

- **Horizontal Movement:** `maxV = 240 px/s`, crisp ground deceleration, responsive air control.
- **Jumping:** Variable jump height (`vy = -640` impulse, truncated to `-250` on early button release), `100ms` coyote time, `120ms` jump input buffer.
- **Interactive Platforms (Current + Planned):**
  - *Static Planks & Crates:* Standard solid terrain.
  - *Moving Barges:* Horizontal/vertical moving platforms with directional arrows (`▶` / `◀`) and velocity inheritance (`P.ride`).
  - *Planned — Swaying Crane Hooks:* Pendulum or timed vertical lift platforms in cargo/shipyard panels.
  - *Planned — Collapsing Pier Planks:* Creak with a *"CREAK!"* comic word and drop after `0.6s`, respawning after `3s`.

### 4.2 Combat System

#### Current (Issue #1)

- **Straight Punch (`POW`):** `0.08s` wind-up (`sailor_windup`) → `0.16s` active punch (`sailor_punch`) with speed lines and a `70×48` hitbox → `0.08s` follow-through (`0.42s` cooldown).
- **Impact Juice:** `0.15s` red flash, `0.45s` enemy stun, knockback (`vx: 320, vy: -260`), screen shake, comic burst star, and pop-up onomatopoeia.

#### Planned Combat Expansion (Keeping 3-Button Simplicity)

To deepen combat without adding extra mobile buttons, expand the `POW` button contextually:

1. **3-Hit Brawler Combo (`POW → POW → POW`):** Jab (*POW!*) → Cross (*BAM!*) → Heavy Haymaker (*WHAM!*) with extra knockback and brief hit-stop (`40ms` freeze-frame).
2. **Uppercut (`↑ + POW` on ground):** Launches enemies upward and breaks overhead crates (*UPPERCUT!* / *ZAP!*).
3. **Flying Haymaker / Air Punch (`POW` in mid-air):** Forward momentum burst while airborne for aerial foes or gap-closing.
4. **Prop Interaction:** Punching **Crates** shatters them (*CRACK!*) into collectible Stars or Heart pickups (apple/spinach tin). Punching **Barrels** sends them rolling across the panel to bowl over Brutes (*STRIKE!*).
5. **Dizzy Finisher:** Hook up the existing `dizzy()` orbiting-star graphic whenever an enemy is stunned or at 1 HP for clear visual readability.

### 4.3 Health, Checkpoints & Difficulty

- **Health:** 3 Hearts (expandable to 4 via hidden secret pickup or kept at 3 for arcade tension).
- **Invulnerability:** `1.4s` post-hit i-frames with blinking sprite and knockback arc.
- **Checkpoints:** Passing a Cadet raises the flag, triggers a salute + *"CHECKPOINT!"*, and saves respawn position.
- **Retry Flow Improvement:** On losing all 3 hearts (*"TO BE CONTINUED..."*), offer **"RETRY CHECKPOINT"** (resets hearts & score multiplier) alongside **"RESTART ISSUE"** so players aren't punished by replaying all 6 panels on a tough boss fight.

### 4.4 Collectibles, Scoring & Replayability

- **Stars (`★`):** 17–25 placed per issue along risky high routes, moving platforms, and secret crate stacks.
- **Issue Grading (Planned):** End-of-issue Comic Collector Grade (**Mint / Near Mint / Fine / Good**) based on:
  - Stars collected (`100%` required for Mint)
  - No-damage / Hearts remaining bonus
  - Time / Speedrun par
  - Enemies KO'd

---

## 5. Enemy & Boss Design

### Current Roster

1. **Dockside Brute (2 HP)**
   - *Patrol:* Walks at `60 px/s` within `[min, max]` bounds, reversing at ledges (`groundAhead`).
   - *Aggro:* Detects Sailor within `260px` X / `70px` Y, pops a red `!` alert, and pursues at `130 px/s`.
   - *Planned Upgrade:* Add a telegraphed wind-up swing (`brute_windup` → `brute_punch`) so combat feels like a true brawl rather than pure contact-box avoidance.
2. **The Officer — Issue #1 Boss (5 HP)**
   - *Arena Lock:* Triggers at `x > 5060` with *"HALT!!"*, locking camera and panel boundaries to Panel 6 (`5000–6000`).
   - *State Machine:*
     - `walk`: Closes distance at `80 px/s`.
     - `raise`: Stops for `0.9s`, raises saber, shouts a speech-bubble taunt (`HALT, YOU SCOUNDREL!`, `ATTEN-TION!`, etc.).
     - `charge`: If Sailor is > `110px` away, dashes at `320 px/s` (*CHARGE!*) until close or hitting a wall.
     - `slash`: Swings saber (`105×60` hitbox, *SHING!*), dealing 1 heart + heavy knockback (*SLASH!*).
   - *Planned Upgrade:* At 2 HP (Phase 2), the Officer's shako hat pops off (*"MY HAT!!"*), his portrait in the background tilts crooked on screen shake, and he performs a faster double-charge before catching his breath (opening a clear punish window).

---

## 6. Level Design & Multi-Issue Campaign Structure

### Issue #1: *The Sailor vs. The Officer* (Current Playable Level)

A 6-panel, `6000px` introduction to Graphics Bay, designed around a clear teaching-testing-climax arc:

| Panel | X Range | Palette | Caption | Environment (`bg`) | Gameplay Beat |
| --- | --- | --- | --- | --- | --- |
| **1** | `0–1000` | Sky Blue `#9fd3e8` | *"MEANWHILE, DOWN AT THE DOCKS..."* | Sunny harbor, tall ship, lighthouse | Safe onboarding. Kid tutorial bubble, crate-climbing introduction, first 3 Stars. |
| **2** | `1000–2000` | Warm Amber `#f6c88a` | *"TROUBLE WAS BREWING ON PIER 9."* | Waterfront warehouses & town | First Brute encounter (`x=1400`), first water pit (`1650–1780`) with two stepping planks. |
| **3** | `2000–3000` | Mint Green `#c8e3a5` | *"UP ON THE CARGO STACKS!"* | Harbor gantry crane & cargo yard | Verticality & elevated Brute on plank (`x=2760`), ground Brute (`x=2950`), **Checkpoint #1** (Cadet at `x=2930`). |
| **4** | `3000–4000` | Lavender `#d9c2ec` | *"ONE WRONG STEP..."* | Moonlit bay crossing | Platforming gauntlet: Kid warning, wide water gaps (`3350–3560`, `3800–3980`), moving barge (`x=3360–3700`), precision Star arcs. |
| **5** | `4000–5000` | Coral Red `#f4a8a0` | *"THE BARRACKS GATE!"* | Garrison brick wall & iron gate | Combat gauntlet: two Brutes guarding the approach (`x=4150`, `x=4750`), high plank bonus Star, **Checkpoint #2** (Cadet at `x=4930`). |
| **6** | `5000–6000` | Gold `#ffe066` | *"AND THEN — THE OFFICER!"* | Officer's paneled office & portrait | Locked boss arena (`x > 5060`). Defeat The Officer to rescue the Kid (`x=5965`) and recover his lunch money. |

### Full Campaign Concept: *The Collected Issues* (5 Issues)

Each issue follows the proven 6-panel comic structure (or 8 panels for the finale), introducing one new mechanical twist and one signature boss:

1. **Issue #1 — The Sailor vs. The Officer** *(Docks → Barracks Office)*  
   - *Core Focus:* Platforming fundamentals, basic brawling, moving barges.  
   - *Boss:* The Officer (Saber Charge & Slash).
2. **Issue #2 — Trouble in the Shipyard** *(Drydock → Crane Towers → Hull Deck)*  
   - *New Mechanic:* Breakable crates, rolling barrels, and vertical crane lifts.  
   - *New Enemy:* Barrel-tossing Quartermaster.  
   - *Boss:* **Foreman Ironjaw** (Swings a giant rivet hammer that sends shockwaves across the deck).
3. **Issue #3 — Midnight on the Smuggler's Wharf** *(Foggy Alley → Lighthouse → Breakwater)*  
   - *New Mechanic:* Collapsing pier planks, swinging lantern-lit shadows, and wind gusts.  
   - *New Enemy:* Flare-shooting Signalman.  
   - *Boss:* **The Twin Bosuns** (Coordinated duo fight with alternating high/low attacks).
4. **Issue #4 — All Aboard the Ironclad!** *(Gangplank → Boiler Room → Gun Deck → Bridge)*  
   - *New Mechanic:* Moving ship deck, steam vents (timed hazards with *"HISS!"* telegraphs), conveyor coal belts.  
   - *New Enemy:* Armored Marine (must be hit from behind or with an Uppercut).  
   - *Boss:* **Captain Brassbeard** (Fires telegraphing cannonballs you can punch back at him—*"RETURN TO SENDER!"*).
5. **Issue #5 — Showdown at Admiral's Keep** *(8-Panel Double-Size Annual Issue)*  
   - *New Mechanic:* Combines all prior mechanics in a grand comic-book finale across the fortress walls and parade ground.  
   - *Boss:* **The Rear Admiral & His Clockwork Dreadnought** (Multi-stage boss fight ending with the Admiral surrendering in a comedic white-flag pose).

---

## 7. Audio Direction

Currently silent; adding audio is the single highest-impact upgrade for game feel. To preserve the zero-dependency, single-file-buildable ethos, audio should be built with the **Web Audio API** (procedural synth/foley + optional tiny compressed OGG/MP3 loops):

- **Music Direction:** Jaunty, brass-and-accordion **nautical ragtime / comic-strip jazz** (upbeat 1930s cartoon sea-shanty energy).
  - *Title / Cover:* Bold brass fanfare loop.
  - *Panels 1–5:* Bouncy bassline + snare brushes; subtle instrumentation shift on night panels (Panel 4).
  - *Panel 6 (Boss):* Fast tempo snare march + dramatic horn stabs on *"HALT!!"*.
  - *Victory:* Classic cartoon trombone/brass sting.
- **SFX Tied to Comic Words:**
  - `BOING! / HUP!` — Rising pitch slide / spring pop.
  - `POW! / BAM! / WHAM!` — Layered low-end thump + white-noise slap + crisp comic pop.
  - `SHING!` — Metallic high-pass sweep for the Officer's saber.
  - `SPLASH!` — Filtered noise burst + water plop.
  - `★` — Bright marimba/glockenspiel arpeggio (ascending pitch for consecutive stars).
  - `CHECKPOINT!` — Crisp snare roll + bugle call.
  - `THUD! / KA-BOOM!` — Heavy bass drop + paper-crinkle/explosion noise.

---

## 8. UI, HUD & UX Flow

### Screen Flow

```text
[Cover Screen: GRAPHITE BAY]
       │ (Tap / Any Key)
       ▼
[Issue Select Rack (Planned)] ──► [Issue #1 .. #5]
       │
       ▼
[Active Gameplay (6 Comic Panels + HUD)] ◄──► [Pause Overlay (Resume / Audio / Controls / Restart)]
       │
       ├──► (0 Hearts) ──► ["TO BE CONTINUED..." — Retry Checkpoint / Restart Issue]
       │
       └──► (Boss Defeated) ──► ["THE END!" Cover — Star Count, Collector Grade, Next Issue]
```

### HUD Design

- **Top-Right Comic Box (Existing):** Cream `#fffdf5` card with `#111` ink border showing 3 Hearts and Star counter (`★ X/17`).
- **Top-Left Panel Caption (Existing):** Yellow narrative strip scrolling naturally with each panel.
- **Boss Health Bar (Existing):** Centered red bar labeled `THE OFFICER`, appearing only when `arenaLocked === true`.
- **Planned Additions:** Mute toggle icon, Pause button (`Esc` / `P` / tap corner), subtle combo counter badge when chaining hits, and a miniature comic-strip progress bar (6 tiny panel pips) on the Pause screen.

### Mobile & Accessibility

- Keep touch buttons large (`68px+`), high-contrast, and hidden automatically on hover/fine-pointer desktop devices (`@media (hover:hover) and (pointer:fine)`).
- Add an option to **reduce screen shake** and **disable flashing/blinking** for visual comfort.
- Support Gamepad API (`navigator.getGamepads()`) for plug-and-play controller support on desktop.

---

## 9. Art Pipeline & Technical Architecture

### Current Strengths to Preserve

- **Zero-Build Dev Loop:** Edit `js/game.js` and refresh a local static server (`python -m http.server` or VS Code Live Server).
- **Single-File Distribution:** `tools/build_single_file.py` embeds all sprites and backgrounds as Base64 data URIs into `dist/graphite-bay.html`—ideal for itch.io, portfolios, or offline sharing.
- **Repeatable Pencil-to-Sprite Pipeline:**
  - `tools/cut_sprites.py`: Slices grid-drawn pencil sheets, removes dust/gridlines via connected-component analysis, flood-fills interior alpha so characters stay opaque white, deepens graphite contrast, and exports PNGs.
  - `tools/prep_backgrounds.py`: Normalizes paper lighting via Gaussian blur division, whitens paper background, lightens pencil lines by 15% so characters always read in front, and exports JPGs.

### Recommended Codebase Modularization (As Game Scales Beyond Issue #1)

Right now, `js/game.js` is cleanly organized with `// ----------` section headers at ~600 lines. Before adding Issue #2+, split `js/` into ES modules (`<script type="module">`) while keeping `build_single_file.py` able to concatenate/bundle them:

- `js/engine.js` — Canvas setup, DPR scaling, input (keyboard/touch/gamepad), AABB physics, camera, particles/FX.
- `js/audio.js` — Web Audio API synthesizer & SFX triggers.
- `js/entities.js` — Player, Enemy base class & archetypes, Boss state machines, NPCs, Interactive Props.
- `js/renderer.js` — Halftone pattern cache, sprite tinting, panel/gutter/caption/bubble rendering, HUD & covers.
- `js/levels/issue1.js` (and `issue2.js`, etc.) — Pure data definitions for panels, ground segments, platforms, crates, enemies, stars, NPCs, and boss config.

---

## 10. Production Roadmap & Milestones

### Phase 1: Polish & Expand Issue #1

- [x] Add Web Audio API sound effects (jump, punch, hit, saber slash, star pickup, checkpoint, splash, KO) + mute button.
- [x] Expand Issue #1 to **12 comic panels** (`12,000px`) with a 4-panel **Comic Intro Storyboard**, Panel 6 **Mini-Boss Ambush** (Officer cameo + First Mate Crag), crumbling pier planks, rolling barrel hazards, and vertical/horizontal moving lifts.
- [x] Upgrade combat & difficulty: remove frontal stunlock exploit, add Brute telegraphed lunges, Heavy Enforcers, 40ms hit-stop, `dizzy()` stars on stunned/exhausted foes, and a **2-Phase Officer Boss Fight** (8 HP).
- [x] Add Pause menu (`Esc`/`P` + `⏸` button with 12-panel progress strip) and **Checkpoint Retry** option on the *"TO BE CONTINUED..."* screen.
- [x] Add `localStorage` persistence for best Collector Grade, Star count, and clear time + Issue #2 teaser on the victory cover.
- [x] Map remaining drawn poses in `source-art/actions-sheet.png` (`cadet_hurt`, `cadet_ko` cut via `tools/cut_sprites.py`) and add dedicated lunge/punch visuals for Brutes & Enforcers.

### Phase 2: Combat & World Depth

- [x] Implement 3-hit punch combo (Jab → Cross → 2-DMG Haymaker), Uppercut (`↑ + POW`), Air Punch, and Double-Jump + one-way jump-through planks.
- [x] Make Loot Crates breakable (`CRACK!`, dropping Stars/Hearts) and Barrels punchable/rollable into enemies (`STRIKE!`, plus `RETURN!` on incoming barrels).
- [x] Add Officer Phase 2 (double-charge, kicked barrels, dizzy punish window) and Foreman Ironjaw Hammer Slam Shockwaves.
- [ ] Add Gamepad API support and accessibility toggles (reduced screen shake).

### Phase 3: Multi-Issue Campaign

- [x] Refactor `js/game.js` into data-driven engine + issue level files (`js/levels/issue1.js`, `js/levels/issue2.js`) with single-file bundling support.
- [x] Build the **Comic Rack** Issue Select screen with per-issue Collector Grades (Mint / Near Mint / Fine / Good).
- [x] Build **Issue #2 — Shipyard Showdown** (12 panels, 4-panel intro, Rivet Twins mini-boss, Foreman Ironjaw boss).
- [x] Build **Issue #3 — The Admiral's Ironclad** (12 panels, 4-panel intro, timed steam vents, punch-back cannonballs, Quartermaster ambush, Rear Admiral finale boss).
- [x] Add procedural **Web Audio nautical ragtime / jazz music** (4 dynamic moods: Title/Rack, Day Action, Night Squall, Boss March) tied to the mute toggle.
- [ ] Optional polish: Gamepad API support, accessibility toggles (reduced screen shake), and updated `README.md`.

### Phase 4: Release & Distribution

- [ ] Update `tools/build_single_file.py` to bundle modular JS + audio cleanly.
- [ ] Cross-browser & mobile QA (iOS Safari, Android Chrome, desktop Chrome/Firefox/Safari).
- [ ] Publish Issue #1 Demo / Full Anthology on itch.io & web.
