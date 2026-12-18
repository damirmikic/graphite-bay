# Graphite Bay

A side-scrolling comic-book action-platformer drawn in pencil, presented by **Kocka Studio**. Play as the Sailor across a 3-issue comic anthology (36 playable panels) — brawling dockside Brutes, smashing crates, bowling barrels, deflecting cannonballs, and toppling three multi-phase bosses to free Graphite Bay.

## Playable Issues (Comic Rack)

1. **Issue #1 — *The Stolen Compass*:** Docks → Cargo Stacks → Moonlit Barges → Barracks Office (**Boss:** The Officer).
2. **Issue #2 — *Shipyard Showdown*:** Drydock 4 → Barrel Alley → Twin Crane Towers → Forge Deck (**Boss:** Foreman Ironjaw).
3. **Issue #3 — *The Admiral's Ironclad*:** Boarding Gangplank → Steam Boiler Deck → Gun Deck → Night Squall → Admiral's Bridge (**Boss:** The Rear Admiral).

## Run it

The game loads its images from `assets/`, so it needs a small local web server. Double-clicking `index.html` may show a blank game in some browsers.

**In VS Code:** install the **Live Server** extension, then right-click `index.html` → **Open with Live Server**.

**Without VS Code:** in this folder run `python3 -m http.server` and open <http://localhost:8000>.

## Controls

| Action | Keyboard | Gamepad | Phone |
| --- | --- | --- | --- |
| Walk | ← → or A D | Left Stick / D-Pad | ◀ ▶ |
| Jump / Double-Jump | ↑, W or Space | A / Cross | JUMP |
| 3-Hit Punch Combo (Jab → Cross → Haymaker) | X, J or Z (×3) | X / Square / B | POW |
| Uppercut (launches foes & breaks high crates) | ↑ + POW (on ground) | Up + X | UPPER |
| Air Punch (forward burst) | POW (in mid-air) | X (in mid-air) | POW (in mid-air) |
| Pause / Settings / Controls | Esc or P | Start | ⏸ |
| Mute Sound & Music | M | — | 🔊 |

## Project layout

```text
index.html            page shell, touch buttons, and script loader
css/style.css         page, HUD button, and touch pad styles
js/kockaStudio.js     Kocka Studio animated splash card
js/levels/issue1.js   Issue #1 data (12 panels, intro, enemies, boss)
js/levels/issue2.js   Issue #2 data (12 panels, intro, Rivet Twins, Ironjaw)
js/levels/issue3.js   Issue #3 data (12 panels, intro, steam vents, cannonballs, Rear Admiral)
js/game.js            core engine, physics, combat, procedural Web Audio SFX & music, Comic Rack, CrazyGames SDK wrapper
assets/sprites/       cut-out characters and props (transparent PNG)
assets/backgrounds/   bg0.jpg … bg5.jpg
assets/fonts/         Bangers + Comic Neue (bundled, OFL licensed)
assets/cover.jpg      link preview image
source-art/           original pencil sheets and background drawings
tools/                Python scripts to cut sprites, prep backgrounds, and build single-file HTML
```

Handy for testing: open the browser console and type `__game.P.x = 5050` (Panel 6 mini-boss) or `__game.P.x = 11020` (Panel 12 boss), or `__game.selectIssue(1)` / `__game.selectIssue(2)` to jump straight to Issue #2 or #3.

## Publish to itch.io & CrazyGames

- **Single-file build (itch.io):** Run `python3 tools/build_single_file.py` to generate `dist/graphite-bay.html` with all images, CSS, levels, and JS embedded. Rename/zip as `index.html` for itch.io HTML5 upload, or open it directly anywhere offline.
- **CrazyGames:** Include the CrazyGames SDK v3 `<script src="https://sdk.crazygames.com/crazygames-sdk-v3.js"></script>` in `<head>` when packaging for CrazyGames. `js/game.js` automatically detects `window.CrazyGames.SDK`, hooks `loadingStart/Stop`, `gameplayStart/Stop`, `happytime`, midgame/rewarded ads (with strict audio mute & pause), and tab-blur auto-pause.

## Adding new art

Needs Python with `pip install opencv-python numpy pillow`. Run the scripts from the project folder:

- **New poses:** save the scan into `source-art/`, add a `cut(...)` entry in `tools/cut_sprites.py`, run `python3 tools/cut_sprites.py`, and add the sprite name to `SPR` at the top of `js/game.js`.
- **New backgrounds:** save as `source-art/background-N.png` and run `python3 tools/prep_backgrounds.py`.
