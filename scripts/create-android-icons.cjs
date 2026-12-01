const sharp = require("sharp");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const androidRes = path.join(root, "android", "app", "src", "main", "res");
const source = path.join(root, "icon.svg");
const sizes = { mdpi: 48, hdpi: 72, xhdpi: 96, xxhdpi: 144, xxxhdpi: 192 };

async function main() {
  if (!fs.existsSync(androidRes)) throw new Error("Android-Projekt fehlt. Erst npx cap add android ausführen.");
  for (const [density, size] of Object.entries(sizes)) {
    const dir = path.join(androidRes, "mipmap-" + density);
    fs.mkdirSync(dir, { recursive: true });
    const png = await sharp(source).resize(size, size).png().toBuffer();
    await sharp(png).toFile(path.join(dir, "ic_launcher.png"));
    await sharp(source).resize(size, size).png().toFile(path.join(dir, "ic_launcher_round.png"));
    await sharp(source).resize(size, size).png().toFile(path.join(dir, "ic_launcher_foreground.png"));
  }
  console.log("Jumpventure-App-Symbole wurden erstellt.");
}
main().catch(error => { console.error(error); process.exit(1); });
