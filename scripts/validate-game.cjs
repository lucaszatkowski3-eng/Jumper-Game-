"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const context = { window: {} };
vm.runInNewContext(fs.readFileSync("levels.js", "utf8"), context, { filename: "levels.js" });
const levels = context.window.JUMPVENTURE_LEVELS;

assert.ok(Array.isArray(levels), "Level library must be exposed");
assert.equal(levels.length, 54, "Version 6.0.0 must contain 54 levels");
assert.equal(new Set(levels.map(level => level.id)).size, 54, "Level IDs must be unique");

for (let world = 0; world < 9; world += 1) {
  const entries = levels.filter(level => level.world === world);
  assert.equal(entries.length, 6, `World ${world + 1} must contain six levels`);
  assert.ok(entries[5].boss, `World ${world + 1} must end with a boss encounter`);
  for (const [index, level] of entries.entries()) {
    assert.ok(level.id && level.title && level.subtitle, `World ${world + 1}, level ${index + 1} needs metadata`);
    assert.ok(Number.isFinite(level.parTime) && level.parTime > 0, `${level.id} needs a positive target time`);
    assert.ok(Number.isFinite(level.length) && level.length > level.goal.x, `${level.id} goal must be inside the level`);
    assert.ok(level.platforms.length >= 12, `${level.id} needs a complete platform route`);
    for (const [x, y, width, height] of level.platforms) {
      for (const value of [x, y, width, height]) assert.ok(Number.isFinite(value), `${level.id} has non-finite platform data`);
      assert.ok(width >= 70 && height > 0, `${level.id} has an invalid platform size`);
    }
    for (let i = 1; i < level.platforms.length; i += 1) {
      const previous = level.platforms[i - 1];
      const current = level.platforms[i];
      const gap = current[0] - (previous[0] + previous[2]);
      assert.ok(gap <= 82, `${level.id} contains a suspiciously wide jump gap: ${gap}`);
    }
    for (const [x, y, width, height] of level.hazards) {
      assert.ok([x, y, width, height].every(Number.isFinite), `${level.id} has invalid hazard data`);
    }
  }
}

for (const path of ["game.js", "levels.js", "electron/main.cjs", "scripts/create-icon.cjs"]) {
  const { spawnSync } = require("node:child_process");
  const result = spawnSync(process.execPath, ["--check", path], { encoding: "utf8" });
  assert.equal(result.status, 0, `Syntax check failed for ${path}: ${result.stderr}`);
}

const html = fs.readFileSync("index.html", "utf8");
const game = fs.readFileSync("game.js", "utf8");
const serviceWorker = fs.readFileSync("sw.js", "utf8");
const packageJson = JSON.parse(fs.readFileSync("package.json", "utf8"));
const htmlIds = [...html.matchAll(/\\bid="([^"]+)"/g)].map(match => match[1]);
assert.equal(new Set(htmlIds).size, htmlIds.length, "HTML element IDs must be unique");
const htmlIdSet = new Set(htmlIds);
for (const [, id] of game.matchAll(/\\$\\("([^"]+)"\\)/g)) {
  assert.ok(htmlIdSet.has(id), `Game code refers to missing HTML element #${id}`);
}
const gameVersion = game.match(/GAME_VERSION="([^"]+)"/)?.[1];
const cacheVersion = game.match(/CACHE_VERSION="([^"]+)"/)?.[1];
const serviceWorkerVersion = serviceWorker.match(/CACHE='([^']+)'/)?.[1];
assert.equal(packageJson.version, "6.0.0", "Package version must match release");
assert.equal(gameVersion, packageJson.version, "Game version must match package version");
assert.equal(cacheVersion, serviceWorkerVersion, "Game and service-worker caches must match");
assert.ok(html.includes('src="studio-mark.svg"'), "The studio emblem must be used in the interface");
assert.ok(packageJson.build.files.includes("studio-mark.svg"), "The Windows package must include the studio emblem");
assert.ok(serviceWorker.includes("'./studio-mark.svg'"), "The offline cache must include the studio emblem");
console.log("Jumpventure 6.0.0 validation passed: 54 levels, 9 boss finales, unique IDs, valid routes and JavaScript syntax.");
