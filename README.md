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
- Six visually distinct worlds: forest, desert, ice, lava, storm archipelago and crystal catacombs
- 30 distinct playable sections: five progressively harder levels in each world
- Unlockable world journey: finish all five levels in a region to unlock the next
- Interactive level map with completion states and a world-themed main menu
- Different biome mechanics: forest bounce pads, desert and storm wind, slippery ice and crystals, timed lava vents
- Collectible crystals, patrolling enemies, hazards, goal flags and completion screens
- Keyboard with customizable bindings, automatic/manual touch controls and basic gamepad support
- Up to eight local player profiles with separate progress, crystals and settings; no server or Firebase
- Configurable sound volume, reduced-motion mode and optional camera shake
- Two end-boss encounters with dedicated arenas and health bars
- Generated sound effects and offline cache

## Adding levels

Level content is kept separate in **`levels.js`**. The engine reads one level object per entry in `window.JUMPVENTURE_LEVELS`. The library currently contains 30 entries across six worlds.

Each level defines:
- `id`, `world`, `title`, `subtitle`, `length`
- `start` and `goal` positions
- `platforms`: arrays of `[x, y, width, height]`
- `crystals`: arrays of `[x, y]`
- `enemies`: arrays of `[x, y, patrolMin, patrolMax]`
- `hazards`: arrays of `[x, y, width, height]`
- Optional biome data such as `springs`, `wind`, `slippery`, `vents`, `gravityScale` or `boss`

Coordinates use a virtual **480 × 270** canvas. To add a normal level, duplicate a level object, give it a unique `id`, update its geometry and insert it into the array. Keep `world` between 0 and 5 to select its biome. The renderer, physics, HUD, controls and save system are shared.

## Version information

- Current game version: **4.1.1**
- Build date: **2026-12-01**
- Distribution: static web game / installable PWA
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

The project contains 30 level entries across six worlds. The first level of a world is available when that world is unlocked; each following level opens after completing the previous one. Finish all five levels to unlock the next world. Progress is stored locally in the browser.

The current project is prepared for a web release, but final real-device/browser QA and a public launch announcement should be completed by the publisher before calling it fully tested.


## Release 4.1.1
- Expanded to six worlds and 30 distinct level layouts.
- Progressive difficulty through narrower platforms, longer gaps, more hazards and patrol enemies.
- Added Storm Archipelago and Crystal Catacombs with two final boss encounters.
- Improved mobile tap behavior to prevent accidental text selection on game controls.


## Release 4.1.1
- Added up to eight independent local player profiles on one device.
- Each profile keeps its own level progress, unlocked worlds, collected crystal total and settings.
- Existing single-player saves are migrated into the first profile automatically.
- Added profile creation, switching and deletion, with a final-profile safety check.
- Enlarged mobile controls with wider spacing, thumb-friendly positioning and improved press feedback.
- Increased the service-worker cache version to v13.


## Release 4.1.1
- Rebuilt all 30 level routes with smoother height transitions and a more consistent difficulty curve.
- Replaced the oversized empty finish runway with a short approach platform and a clearly defined destination island.
- Added more deliberate finish placement and dedicated boss arenas without overlapping duplicate platforms.
- Refined hazard and enemy placement to keep the final approach readable.
- Updated the game version and offline cache to 4.1.1 / v13.


## Release 4.1.1
- Refined the interface hierarchy, profile management and in-game heart HUD.
- Player names for all up to eight local profiles can now be edited directly in Settings.
- Losing a heart no longer sends the player back to the start: ordinary hits apply knockback and temporary invulnerability; falling returns to the latest safe platform.
- Game Over occurs only after all three hearts are empty. Restarting then begins the level from its beginning.
- Settings now display the active offline service-worker cache identifier.
- Updated offline cache to jumpventure-v14.
