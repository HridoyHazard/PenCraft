import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const publicImages = path.resolve("frontend/public/images");
const assetsDir = path.resolve("frontend/src/assets");

const pngFiles = (await fs.readdir(publicImages)).filter((file) =>
  file.toLowerCase().endsWith(".png")
);

let savedBytes = 0;

for (const file of pngFiles) {
  const inputPath = path.join(publicImages, file);
  const original = await fs.stat(inputPath);
  const optimized = await sharp(inputPath)
    .rotate()
    .png({ compressionLevel: 9, palette: true, quality: 82, effort: 10 })
    .toBuffer();

  if (optimized.length < original.size) {
    await fs.writeFile(inputPath, optimized);
    savedBytes += original.size - optimized.length;
    console.log(
      `${file}: ${Math.round(original.size / 1024)} KB -> ${Math.round(optimized.length / 1024)} KB`
    );
  }
}

const aboutPng = path.join(assetsDir, "about.png");
const aboutWebp = path.join(assetsDir, "about.webp");

try {
  const original = await fs.stat(aboutPng);
  const optimized = await sharp(aboutPng)
    .rotate()
    .webp({ quality: 82, effort: 6 })
    .toBuffer();

  if (optimized.length < original.size) {
    await fs.writeFile(aboutWebp, optimized);
    savedBytes += original.size - optimized.length;
    console.log(
      `about.webp: ${Math.round(original.size / 1024)} KB -> ${Math.round(optimized.length / 1024)} KB`
    );
  }
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}

console.log(`Total saved: ${Math.round(savedBytes / 1024)} KB`);
