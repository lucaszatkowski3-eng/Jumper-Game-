# Jumpventure

**A pixel-platform adventure by Casual Games Studio.**

Jumpventure is a responsive 2D platform game built with HTML, CSS and Canvas. It runs as a static website on GitHub Pages and needs no backend, account or build step.

## Play

Enable GitHub Pages in **Settings → Pages → Deploy from a branch → main → /(root)**, then open the published site. The service worker caches the game for offline use after the first successful load.

## Controls

- Move: **A / D** or **← / →**
- Jump: **Space**, **W**, **↑** or **Z**
- Pause: **Esc**
- Touch: on-screen controls on touch devices
- Gamepad: left stick / D-pad to move; A, B or D-pad up to jump (browser support required)

## Game foundation

- Studio intro, animated title screen and responsive interface
- Pixel-art rendering with idle, run, jump, fall, landing, hurt and blink poses
- Four visually distinct biomes: forest, desert, ice and lava
- Different biome mechanics: forest bounce pads, desert wind, slippery ice and timed lava vents
- Collectible crystals, patrolling enemies, hazards, goal flags and completion screens
- Keyboard, touch and basic gamepad controls
- Local save data and settings; no server or Firebase
- Generated sound effects and offline cache

## Adding levels

Level content is kept separate in **`levels.js`**. The engine reads one level object per entry in `window.JUMPVENTURE_LEVELS`.

Each level defines:
- `id`, `world`, `title`, `subtitle`, `length`
- `start` and `goal` positions
- `platforms`: arrays of `[x, y, width, height]`
- `crystals`: arrays of `[x, y]`
- `enemies`: arrays of `[x, y, patrolMin, patrolMax]`
- `hazards`: arrays of `[x, y, width, height]`
- Optional biome data such as `springs`, `wind`, `slippery` or `vents`

Coordinates use a virtual **480 × 270** canvas. To add a normal level, duplicate a level object, give it a unique `id`, update its geometry and insert it into the array. Keep `world` between 0 and 3 to select its biome. The renderer, physics, HUD, controls and save system are shared.

## Files

- `index.html` — screens and interface structure
- `styles.css` — responsive visual design
- `levels.js` — editable level library
- `game.js` — engine, physics, animation, rendering and controls
- `manifest.webmanifest` — installable web-app metadata
- `sw.js` — offline cache

No external images, fonts, libraries or backend services are required.
