const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const output = path.join(root, "www");
const files = [
  "index.html",
  "styles.css",
  "game.js",
  "levels.js",
  "manifest.webmanifest",
  "icon.svg",
  "sw.js"
];

fs.rmSync(output, { recursive: true, force: true });
fs.mkdirSync(output, { recursive: true });
for (const file of files) {
  fs.copyFileSync(path.join(root, file), path.join(output, file));
}
console.log("Android-Webpaket mit " + files.length + " Spieldateien vorbereitet.");
