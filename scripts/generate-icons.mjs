import sharp from "sharp";
import { readFileSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const publicDir = join(__dirname, "..", "public");
const svgIcon = readFileSync(join(publicDir, "icon.svg"));
const svgOg = readFileSync(join(publicDir, "og-image.svg"));

async function generate() {
  // Favicon ICO-compatible PNG (32x32)
  await sharp(svgIcon).resize(32, 32).png().toFile(join(publicDir, "favicon-32.png"));

  // Favicon 16x16
  await sharp(svgIcon).resize(16, 16).png().toFile(join(publicDir, "favicon-16.png"));

  // Apple Touch Icon (180x180)
  await sharp(svgIcon).resize(180, 180).png().toFile(join(publicDir, "apple-touch-icon.png"));

  // Android Chrome icons
  await sharp(svgIcon).resize(192, 192).png().toFile(join(publicDir, "icon-192.png"));
  await sharp(svgIcon).resize(512, 512).png().toFile(join(publicDir, "icon-512.png"));

  // OG Image (1200x630)
  await sharp(svgOg).resize(1200, 630).png().toFile(join(publicDir, "og-image.png"));

  // Twitter card (summary_large_image wants 2:1 ratio, 1200x600)
  await sharp(svgOg).resize(1200, 630).extract({ left: 0, top: 15, width: 1200, height: 600 }).png().toFile(join(publicDir, "twitter-card.png"));

  console.log("All icons and social images generated.");
}

generate().catch(console.error);
