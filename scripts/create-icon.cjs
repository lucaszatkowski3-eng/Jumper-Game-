"use strict";
const path = require("node:path");
const sharp = require("sharp");
const toIco = require("png-to-ico");

async function main() {
  const root = path.resolve(__dirname, "..");
  const png = await sharp(path.join(root, "icon.svg"))
    .resize(256, 256, { fit: "contain" })
    .png()
    .toBuffer();
  const ico = await toIco(png);
  require("node:fs").writeFileSync(path.join(root, "icon.ico"), ico);
  console.log("Created Windows application icon.");
}
main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
