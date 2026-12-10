# Jumpventure

**A pixel-platform adventure by Casual Games Studio.**

Jumpventure is a responsive 2D platform game built with HTML, CSS and Canvas. It runs as a static website on GitHub Pages and needs no backend, account or build step.

## Play

Enable GitHub Pages in **Settings → Pages → Deploy from a branch → main → /(root)**, then open the published site. The service worker caches the game for offline use after the first successful load.

## Controls

- Default keyboard: **A / D** and **Space**; all four actions can be remapped in Settings
- Pause: **Esc** by default (customizable)
- Control mode: automatic device detection, or manual keyboard / touch selection
- Touch: on-screen controls on touch devices
- Gamepad: left stick / D-pad to move; A, B or D-pad up to jump (browser support required)

## Game foundation

- Studio intro, animated title screen and responsive interface
- Pixel-art rendering with idle, run, jump, fall, landing, hurt and blink poses
- Nine visually distinct worlds: forest, desert, ice, lava, storm archipelago, crystal catacombs, moss ruins, deep-sea trench and star wilderness
- 54 distinct playable sections: six stages in each world, ending in a dedicated boss encounter, with a continuous difficulty curve across all nine worlds
- Unlockable world journey: finish all six levels, including the world boss, to unlock the next
- Interactive level map with completion states and a world-themed main menu
- Different biome mechanics: forest bounce pads, desert and storm wind, slippery ice and crystals, timed lava vents
- Collectible crystals, patrolling enemies, hazards, goal flags and completion screens
- Keyboard with customizable bindings, automatic/manual touch controls and basic gamepad support
- Up to eight local player profiles with separate progress, crystals and settings; no server or Firebase
- Configurable sound volume, reduced-motion mode and optional camera shake
- Nine world-finale boss encounters with dedicated arenas and health bars
- Generated sound effects and offline cache

## Adding levels

Level content is kept separate in **`levels.js`**. The engine reads one level object per entry in `window.JUMPVENTURE_LEVELS`. The library currently contains 54 entries across nine worlds.

Each level defines:
- `id`, `world`, `title`, `subtitle`, `length`
- `start` and `goal` positions
- `platforms`: arrays of `[x, y, width, height]`
- `crystals`: arrays of `[x, y]`
- `enemies`: arrays of `[x, y, patrolMin, patrolMax]`
- `hazards`: arrays of `[x, y, width, height]`
- Optional biome data such as `springs`, `wind`, `slippery`, `vents`, `gravityScale` or `boss`

Coordinates use a virtual **480 × 270** canvas. To add a normal level, duplicate a level object, give it a unique `id`, update its geometry and insert it into the array. Keep `world` between 0 and 8 to select its biome. The renderer, physics, HUD, controls and save system are shared.

## Version information

- Current game version: **6.0.0**
- Build date: **2026-12-10**
- Distribution: GitHub Pages web game / installable PWA + portable Windows x64 desktop app
- Save data: up to eight separate local player profiles in browser storage; not synchronized between devices.
- Offline mode: available after the first successful load and service-worker installation.

## Files

- `index.html` — screens and interface structure
- `styles.css` — responsive visual design
- `levels.js` — editable level library
- `game.js` — engine, physics, animation, rendering and controls
- `manifest.webmanifest` — installable web-app metadata
- `sw.js` — offline cache

No external images, fonts, libraries or backend services are required.

## Release checklist

1. In GitHub, enable **Settings → Pages → Deploy from a branch → main → /(root)**.
2. Open the published Pages URL on desktop and a touch device. Verify keyboard remapping, touch buttons, pause/resume, level completion and local save persistence.
3. Test the install prompt / browser menu on supported mobile browsers. The web app manifest includes a scalable SVG icon; offline play becomes available after the first successful load and service-worker installation.
4. Check the browser console and network panel for failed assets before announcing the release.
5. Publish the release URL and version notes. This repository is a static web game; no server or account system is required.

The project contains 54 level entries across nine worlds. The first level of a world is available when that world is unlocked; each following level opens after completing the previous one. Finish all six levels, including the world boss, to unlock the next world. Progress is stored locally in the browser.

The web game and the Windows desktop package should be tested on real target devices before being described as fully QA-certified.


## Release 5.0.0
- Reworked the complete interface with a consistent readable type system, responsive spacing and custom vector UI symbols instead of emoji glyphs.
- Added nine original procedural world music themes generated locally with Web Audio; music and sound effects have separate controls.
- Rebuilt layered sound effects and added an animated, visual-only “Hallo, [Name]!” greeting when a profile name changes (no speech output).
- Falling into the void now immediately consumes all three lives and triggers Game Over.
- Added moving platforms across all nine biomes, with stronger movement patterns in storm, ocean and cosmic routes.
- Advanced the offline cache to `jumpventure-v18`.

## Release 5.0.1
- Fixed inconsistent ice-world movement by increasing directional traction, applying stronger counter-steering when reversing and reducing excessive residual sliding.
- Hardened touch input with pointer tracking, multi-pointer-safe release handling and cleanup on pointer cancellation, lost capture, window blur and tab visibility changes.
- Updated the offline cache and all release metadata to version 5.0.1.

## Release 6.0.0 — The Expanded Adventure

- Expanded the campaign from 45 to **54 levels**: every one of the nine worlds now has six stages and its own finale boss.
- Added a distinct finale title and boss encounter to each world, with boss health and movement scaling across the journey.
- Introduced a three-star level rating based on remaining lives and completion time. Best ratings are saved locally per level and summarized in the menu.
- Improved moving-platform physics so the character is carried with the platform instead of sliding off because of relative movement.
- Refined character animation timing, landing squash/stretch, idle movement and visual feedback.
- Rebuilt the Casual Games Studio emblem and Jumpventure app icon as original vector artwork.
- Reworked the main menu into a colorful, animated platform-adventure hub with floating blocks, coins, a pipe landmark, layered hills and a clearer world-selection layout.
- Upgraded the in-game explorer sprite, enemy sprites, glowing crystal pickups and parallax scenery for a richer pixel-art presentation.
- Refreshed the main menu, world cards, level map, HUD, result screen and responsive styling.
- Preserved existing progress by keeping the original 45 level IDs and migrating old numeric continue positions to the expanded campaign.
- Added automated validation for level count, boss placement, unique IDs, route geometry and JavaScript syntax.
- Advanced the offline cache to `jumpventure-v19`.
## Download the Windows version from GitHub Actions

The repository is public. GitHub's Actions website currently requires visitors to be signed in to download workflow artifacts through the browser interface. The artifact is available here for signed-in users:

1. Open [Actions — Build Jumpventure for Windows](https://github.com/lucaszatkowski3-eng/Jumper-Game-/actions/workflows/build-windows.yml).
2. Select the latest successful **Build Jumpventure for Windows** run.
3. Scroll to **Artifacts** at the bottom of the run summary.
4. Select **Jumpventure-6.0.0-Windows** to download the ZIP containing the portable Windows EXE.

For visitors without a GitHub account, use the public [Windows download on the Releases page](https://github.com/lucaszatkowski3-eng/Jumper-Game-/releases/latest). That download does not require signing in. Actions artifacts are retained for **90 days**.

## Windows desktop build

- The Windows version wraps the same `index.html`, `styles.css`, `game.js` and `levels.js` files in Electron; gameplay and levels are not forked.
- GitHub Actions builds a portable x64 executable named `Jumpventure-6.0.0-Windows-Portable.exe` on pushes to `main` that change game or desktop-build files. The workflow verifies the output file and its Windows PE signature before uploading or publishing it.
- The workflow publishes the executable to the GitHub Release `v6.0.0`; it can also be started manually from the Actions tab.
- No installer or administrator permission is required. Windows SmartScreen may still show an unknown-publisher warning because the executable is not code-signed.
- Desktop and browser saves are stored separately on the device. The GitHub Pages version remains available as an independent backup.

## Release history

### 2.2.1
- Expanded the game to six worlds and 30 distinct level layouts.
- Added Storm Archipelago and Crystal Catacombs with two final boss encounters.
- Improved mobile tap behavior to prevent accidental text selection on game controls.

### 3.1.0
- Added up to eight independent local player profiles on one device.
- Each profile keeps its own level progress, unlocked worlds, collected crystal total and settings.
- Existing single-player saves are migrated into the first profile automatically.
- Enlarged mobile controls with wider spacing, thumb-friendly positioning and improved press feedback.

### 3.2.2
- Rebuilt all 30 level routes with smoother height transitions and more deliberate finish areas.
- Replaced oversized empty finish runways with a short approach platform and a clearly defined destination island.
- Added dedicated boss arenas and refined hazard placement.

### 4.1.1
- Refined the interface hierarchy, profile management and in-game heart HUD.
- Player names for all up to eight local profiles can now be edited directly in Settings.
- Losing a heart no longer sends the player back to the start: ordinary hits apply knockback and temporary invulnerability; falling returns to the latest safe platform.
- Game Over occurs only after all three hearts are empty. Restarting then begins the level from its beginning.
- Settings now display the active offline service-worker cache identifier.
- Updated offline cache to jumpventure-v14.


### 4.2.2
- Expanded the adventure from six to nine worlds and from 30 to 45 playable levels.
- Added Moss Ruins, Deep-Sea Trench and Star Wilderness, each with a distinct palette, scenery and level identity.
- Rebalanced platform spacing and widths so difficulty rises across all 45 levels without making late-game jumps physically unreasonable.
- Increased enemy pressure gradually and added a final astral guardian encounter.
- Improved text size, contrast, focus visibility, responsive world cards and world navigation.
- Refined reduced-motion behavior and advanced the offline cache to `jumpventure-v17`.
- Updated the settings version display and release information.


### 5.0.0
- Fixed world selection: every world card now opens its region map; locked regions can be previewed, while locked levels remain unplayable until unlocked.
- Added a compact, collapsible world overview so the main menu actions remain accessible.
- Main menu colors and landscape now follow the last played world.
- Replaced decorative settings and close glyphs with custom inline vector icons.
- Reduced excessive interface sizing and refined responsive spacing and text hierarchy.
- Advanced the offline cache to `jumpventure-v17`.
