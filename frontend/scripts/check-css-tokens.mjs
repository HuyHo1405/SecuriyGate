import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendRoot = path.resolve(__dirname, "..");

const GENERATED_TOKENS_CSS = path.join(
  frontendRoot,
  "apps",
  "web",
  "src",
  "generated",
  "tokens.css"
);

const SCAN_ROOTS = [
  path.join(frontendRoot, "apps", "web", "src"),
  path.join(frontendRoot, "packages", "ui", "src"),
];

function stripCssComments(content) {
  return content.replace(/\/\*[\s\S]*?\*\//g, (match) =>
    match.replace(/[^\n]/g, " ")
  );
}

function collectCssFiles(dir, result = []) {
  if (!fs.existsSync(dir)) return result;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "generated" || entry.name === "node_modules") continue;
      collectCssFiles(fullPath, result);
    } else if (entry.isFile() && entry.name.endsWith(".css")) {
      result.push(fullPath);
    }
  }
  return result;
}

function collectDeclaredCustomProps(cssText, targetSet) {
  const cleaned = stripCssComments(cssText);
  const declRegex = /(--[a-z0-9-]+)\s*:/gi;
  let match;
  while ((match = declRegex.exec(cleaned)) !== null) {
    targetSet.add(match[1]);
  }
}

if (!fs.existsSync(GENERATED_TOKENS_CSS)) {
  console.error(
    `Missing ${path.relative(frontendRoot, GENERATED_TOKENS_CSS)}. Run \`npm run tokens:build\` first.`
  );
  process.exit(1);
}

const knownTokens = new Set();
const generatedCssText = fs.readFileSync(GENERATED_TOKENS_CSS, "utf8");
collectDeclaredCustomProps(generatedCssText, knownTokens);

const cssFiles = SCAN_ROOTS.flatMap((root) => collectCssFiles(root));

for (const filePath of cssFiles) {
  collectDeclaredCustomProps(fs.readFileSync(filePath, "utf8"), knownTokens);
}

const errors = [];
let checkedReferences = 0;

for (const filePath of cssFiles) {
  const relPath = path.relative(frontendRoot, filePath);
  const raw = fs.readFileSync(filePath, "utf8");
  const cleaned = stripCssComments(raw);
  const lines = cleaned.split(/\r?\n/);

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    const varRegex = /var\(\s*(--[a-z0-9-]+)\b/gi;
    let match;
    while ((match = varRegex.exec(line)) !== null) {
      checkedReferences += 1;
      const tokenName = match[1];
      if (!knownTokens.has(tokenName)) {
        errors.push(`${relPath}:${i + 1} -> undefined CSS token var(${tokenName})`);
      }
    }
  }
}

if (errors.length > 0) {
  console.error("Undefined CSS custom property reference(s) found:");
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

console.log(
  `CSS token check passed: ${checkedReferences} references across ${cssFiles.length} CSS file(s) matched ${knownTokens.size} known tokens.`
);
