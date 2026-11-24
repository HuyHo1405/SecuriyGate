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
function rewriteSvgRoot(svgContent, { width, height, viewBox }) {
  return svgContent.replace(/<svg\b[^>]*>/, (openTag) =>
    openTag
      .replace(/\bwidth="[^"]*"/, `width="${width}"`)
      .replace(/\bheight="[^"]*"/, `height="${height}"`)
      .replace(/\bviewBox="[^"]*"/, `viewBox="${viewBox}"`)
  );
}

const svgSpecs = [
  { file: "logo.svg", crop: null },
  {
    file: "logo-text.svg",
    crop: { width: "382", height: "100", viewBox: "0 50 382 100" },
  },
  {
    file: "footer.svg",
    crop: { width: "1030", height: "262", viewBox: "0 142 1030 262" },
  },
];

const brandSrcDir = path.join(assetsDir, "brand");
const brandDestDir = path.join(webPublicDir, "brand");
fs.mkdirSync(brandDestDir, { recursive: true });

for (const { file, crop } of svgSpecs) {
  const srcPath = path.join(brandSrcDir, file);
  const destPath = path.join(brandDestDir, file);
  if (!fs.existsSync(srcPath)) continue;
  if (crop) {
    const rawSvg = fs.readFileSync(srcPath, "utf8");
    fs.writeFileSync(destPath, rewriteSvgRoot(rawSvg, crop), "utf8");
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
