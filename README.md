# Jumpventure

**A browser platformer by Casual Games Studio.**

Jumpventure is a responsive, keyboard- and touch-controlled 2D platformer built with HTML, CSS and Canvas. It is designed to run as a static website, including on GitHub Pages.

## Play

Open the repository's GitHub Pages URL after enabling Pages in **Settings → Pages → Deploy from a branch → main → /(root)**.

## Controls

- **Move:** A / D or ← / →
- **Jump:** Space, W, ↑ or Z
- **Pause:** Esc
- **Touch:** On-screen direction and jump buttons on touch devices
- **Gamepad:** Browser gamepad connection is detected; full button mapping is planned for a later update.

## Features in this pixel-art update

- Animated Casual Games Studio intro
- Responsive title screen and in-game HUD
- Pixel-art rendering with animated idle, run, jump, fall, landing and damage poses\n- Four distinct biomes: forest, desert, ice and volcanic region\n- Biome-specific palettes, scenery, platforms, enemies and hazards\n- World selection on the title screen\n- Canvas platforming with jumping, moving enemies, collectible crystals and a goal
- Keyboard and touch controls
- Local progress and settings stored in the browser
- Sound effects generated in-browser
- Service worker for offline loading after the first visit

## Project structure

- `index.html` — screens and interface
- `styles.css` — visual design and responsive layout
- `game.js` — game loop, physics, world and controls
- `manifest.webmanifest` — web app metadata
- `sw.js` — offline cache

## Notes

This is an expanded playable foundation (build 0.2.0), not the final content-complete game. Further updates can add more worlds, level design, boss encounters, improved character animation, soundtracks, accessibility options and proper controller mapping. No external game assets or backend are required.
