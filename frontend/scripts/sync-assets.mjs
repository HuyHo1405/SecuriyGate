import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendRoot = path.resolve(__dirname, "..");
const assetsDir = path.join(frontendRoot, "assets");
const webPublicDir = path.join(frontendRoot, "apps", "web", "public");

/* =========================================================
 * FONT SYNC
 * ========================================================= */
const fontSrc = path.join(assetsDir, "fonts", "Extenda-30-Deca.otf");
const fontDest = path.join(webPublicDir, "fonts", "Extenda-30-Deca.otf");

if (fs.existsSync(fontSrc)) {
  fs.mkdirSync(path.dirname(fontDest), { recursive: true });
  fs.copyFileSync(fontSrc, fontDest);
  console.log(`Copied ${path.relative(frontendRoot, fontDest)}`);
}

/* =========================================================
 * BRAND SVG SYNC
 * ========================================================= */
const svgSpecs = [
  { file: "rural-safe-mark.svg", dest: "rural-safe-mark.svg" },
  { file: "rural-safe-wordmark.svg", dest: "rural-safe-wordmark.svg" },
  {
    file: "rural-safe-mark.svg",
    dest: "rural-safe-favicon.svg",
    transform: (svg) =>
      svg
        .replace(
          /<svg\b[^>]*>/,
          '<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="-15 -73 488 488" preserveAspectRatio="xMidYMid meet">'
        )
        .replace(
          "<defs>",
          "<style>.mark-main{fill:#F8F7FA}.mark-accent{fill:#A3A0A8}@media(prefers-color-scheme:light){.mark-main{fill:#57545A}.mark-accent{fill:#A3A0A8}}</style><defs>"
        )
        .replaceAll('fill="#0e7c6b"', 'class="mark-main" fill="#F8F7FA"')
        .replaceAll('fill="#e8a33d"', 'class="mark-accent" fill="#A3A0A8"'),
  },
];

const brandSrcDir = path.join(assetsDir, "brand");
const brandDestDir = path.join(webPublicDir, "brand");
fs.mkdirSync(brandDestDir, { recursive: true });

for (const { file, dest, transform } of svgSpecs) {
  const srcPath = path.join(brandSrcDir, file);
  const destPath = path.join(brandDestDir, dest);
  if (!fs.existsSync(srcPath)) continue;
  if (transform) {
    const rawSvg = fs.readFileSync(srcPath, "utf8");
    fs.writeFileSync(destPath, transform(rawSvg), "utf8");
  } else {
    fs.copyFileSync(srcPath, destPath);
  }
  console.log(`Synced ${path.relative(frontendRoot, destPath)}`);
}

/* =========================================================
 * ILLUSTRATIONS SYNC
 * ========================================================= */
const illustrationsSrcDir = path.join(assetsDir, "illustrations");
const illustrationsDestDir = path.join(webPublicDir, "illustrations");

if (fs.existsSync(illustrationsSrcDir)) {
  fs.mkdirSync(illustrationsDestDir, { recursive: true });
  const entries = fs
    .readdirSync(illustrationsSrcDir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && !entry.name.startsWith("."))
    .sort((a, b) => a.name.localeCompare(b.name));

  for (const entry of entries) {
    const srcPath = path.join(illustrationsSrcDir, entry.name);
    const destPath = path.join(illustrationsDestDir, entry.name);
    fs.copyFileSync(srcPath, destPath);
    const { size } = fs.statSync(destPath);
    console.log(`Synced ${path.relative(frontendRoot, destPath)} (${size} bytes)`);
  }
}

/* =========================================================
 * TEXTURES SYNC
 * ========================================================= */
const texturesSrcDir = path.join(assetsDir, "textures");
const texturesDestDir = path.join(webPublicDir, "textures");

if (fs.existsSync(texturesSrcDir)) {
  fs.mkdirSync(texturesDestDir, { recursive: true });
  const entries = fs
    .readdirSync(texturesSrcDir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && !entry.name.startsWith("."))
    .sort((a, b) => a.name.localeCompare(b.name));

  for (const entry of entries) {
    const srcPath = path.join(texturesSrcDir, entry.name);
    const destPath = path.join(texturesDestDir, entry.name);

    if (entry.name === "halftone-grid.svg") {
      const rawTexture = fs.readFileSync(srcPath, "utf8");
      const variants = [
        {
          destName: "halftone-grid.svg",
          fill: "#D9F2ED",
          opacity: "0.02",
        },
        {
          destName: "halftone-grid-light.svg",
          fill: "#095A4E",
          opacity: "0.015",
        },
        {
          destName: "halftone-grid-dark.svg",
          fill: "#4FD1BD",
          opacity: "0.02",
        },
      ];
      for (const variant of variants) {
        const transformed = rawTexture
          .replace('fill="#c8d1d9"', `fill="${variant.fill}"`)
          .replace('fill-opacity="0.15"', `fill-opacity="${variant.opacity}"`);
        const variantDestPath = path.join(texturesDestDir, variant.destName);
        fs.writeFileSync(variantDestPath, transformed, "utf8");
        console.log(
          `Synced ${path.relative(frontendRoot, variantDestPath)} (${transformed.length} bytes)`
        );
      }
      continue;
    }

    fs.copyFileSync(srcPath, destPath);
    const { size } = fs.statSync(destPath);
    console.log(`Synced ${path.relative(frontendRoot, destPath)} (${size} bytes)`);
  }
}

/* =========================================================
 * BANNERS SYNC
 * ========================================================= */
const bannersSrcDir = path.join(assetsDir, "banners");
const bannersDestDir = path.join(webPublicDir, "banners");

if (fs.existsSync(bannersSrcDir)) {
  fs.mkdirSync(bannersDestDir, { recursive: true });
  const entries = fs
    .readdirSync(bannersSrcDir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && !entry.name.startsWith("."))
    .sort((a, b) => a.name.localeCompare(b.name));

  for (const entry of entries) {
    const srcPath = path.join(bannersSrcDir, entry.name);
    const destPath = path.join(bannersDestDir, entry.name);
    fs.copyFileSync(srcPath, destPath);
    const { size } = fs.statSync(destPath);
    console.log(`Synced ${path.relative(frontendRoot, destPath)} (${size} bytes)`);
  }
}

/* =========================================================
 * PORTAL PHOTOS SYNC
 * ========================================================= */
const portalSrcDir = path.join(assetsDir, "portal");
const portalDestDir = path.join(webPublicDir, "portal");

if (fs.existsSync(portalSrcDir)) {
  fs.mkdirSync(portalDestDir, { recursive: true });
  const entries = fs
    .readdirSync(portalSrcDir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && !entry.name.startsWith("."))
    .sort((a, b) => a.name.localeCompare(b.name));

  for (const entry of entries) {
    const srcPath = path.join(portalSrcDir, entry.name);
    const destPath = path.join(portalDestDir, entry.name);
    fs.copyFileSync(srcPath, destPath);
    const { size } = fs.statSync(destPath);
    console.log(`Synced ${path.relative(frontendRoot, destPath)} (${size} bytes)`);
  }
}
