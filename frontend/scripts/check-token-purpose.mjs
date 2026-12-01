import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import postcss from "postcss";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendRoot = path.resolve(__dirname, "..");
const tokensDir = path.join(frontendRoot, "tokens");

const args = new Set(process.argv.slice(2));
const isJsonMode = args.has("--json");
const isStrictP0 = args.has("--strict-p0");

function readJson(relPath) {
  return JSON.parse(fs.readFileSync(path.join(tokensDir, relPath), "utf8"));
}

function toKebabCase(name) {
  return name
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/[\s_]+/g, "-")
    .toLowerCase();
}

function collectCssFiles(dir, filterFn, result = []) {
  if (!fs.existsSync(dir)) return result;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "node_modules" || entry.name === "generated" || entry.name === ".next") {
        continue;
      }
      collectCssFiles(fullPath, filterFn, result);
    } else if (entry.isFile() && filterFn(entry.name)) {
      result.push(fullPath);
    }
  }
  return result;
}

function buildTokenCatalog() {
  const refByKey = new Map();
  const byCssVar = new Map();
  const tier2CssVarTypes = new Set();
  const tier3TypesByGroup = new Map();
  const componentDefinedVars = new Map();

  const registerToken = (record) => {
    if (record.refKey) refByKey.set(record.refKey, record);
    if (record.cssVar) byCssVar.set(record.cssVar, record);
  };

  // Tier 1: Primitives
  const colorsPrim = readJson("primitives/colors.json");
  for (const [palette, shades] of Object.entries(colorsPrim)) {
    for (const [shade, token] of Object.entries(shades)) {
      const refKey = `${palette}.${shade}`;
      registerToken({
        refKey,
        cssVar: `--color-${palette}-${shade}`,
        tier: "tier1",
        type: token.type,
        rawValue: token.value,
        resolvedValue: token.value,
        role: null,
        allowedProps: null,
        componentGroup: null,
        sourceFile: "tokens/primitives/colors.json",
        referenceChain: `{${refKey}} = ${token.value}`,
      });
    }
  }

  const typographyPrim = readJson("primitives/typography.json");
  for (const [key, token] of Object.entries(typographyPrim.fontFamilies)) {
    const refKey = `fontFamilies.${key}`;
    registerToken({
      refKey,
      cssVar: `--font-${key}`,
      tier: "tier1",
      type: token.type,
      rawValue: token.value,
      resolvedValue: token.value,
      role: null,
      allowedProps: null,
      componentGroup: null,
      sourceFile: "tokens/primitives/typography.json",
      referenceChain: `{${refKey}} = ${token.value}`,
    });
  }

  const typoScales = [
    ["fontSizes", "font-size"],
    ["fontWeights", "font-weight"],
    ["lineHeights", "line-height"],
    ["letterSpacings", "letter-spacing"],
  ];
  for (const [groupKey, cssPrefix] of typoScales) {
    for (const [key, token] of Object.entries(typographyPrim[groupKey])) {
      const refKey = `${groupKey}.${key}`;
      registerToken({
        refKey,
        cssVar: `--${cssPrefix}-${key}`,
        tier: "tier1",
        type: token.type,
        rawValue: token.value,
        resolvedValue: token.value,
        role: null,
        allowedProps: null,
        componentGroup: null,
        sourceFile: "tokens/primitives/typography.json",
        referenceChain: `{${refKey}} = ${token.value}`,
      });
    }
  }

  const spacingsPrim = readJson("primitives/spacings.json");
  for (const [key, token] of Object.entries(spacingsPrim.space)) {
    const refKey = `space.${key}`;
    registerToken({
      refKey,
      cssVar: `--space-${key}`,
      tier: "tier1",
      type: token.type,
      rawValue: token.value,
      resolvedValue: token.value,
      role: null,
      allowedProps: null,
      componentGroup: null,
      sourceFile: "tokens/primitives/spacings.json",
      referenceChain: `{${refKey}} = ${token.value}`,
    });
  }

  const borderRadiusPrim = readJson("primitives/border-radius.json");
  for (const [key, token] of Object.entries(borderRadiusPrim.borderRadius)) {
    const refKey = `borderRadius.${key}`;
    registerToken({
      refKey,
      cssVar: `--radius-${key}`,
      tier: "tier1",
      type: token.type,
      rawValue: token.value,
      resolvedValue: token.value,
      role: null,
      allowedProps: null,
      componentGroup: null,
      sourceFile: "tokens/primitives/border-radius.json",
      referenceChain: `{${refKey}} = ${token.value}`,
    });
  }

  const borderWidthsPrim = readJson("primitives/border-widths.json");
  for (const [key, token] of Object.entries(borderWidthsPrim.borderWidth)) {
    const refKey = `borderWidth.${key}`;
    registerToken({
      refKey,
      cssVar: `--border-width-${key}`,
      tier: "tier1",
      type: token.type,
      rawValue: token.value,
      resolvedValue: token.value,
      role: null,
      allowedProps: null,
      componentGroup: null,
      sourceFile: "tokens/primitives/border-widths.json",
      referenceChain: `{${refKey}} = ${token.value}`,
    });
  }

  const breakpointsPrim = readJson("primitives/breakpoints.json");
  for (const [key, token] of Object.entries(breakpointsPrim.breakpoint)) {
    const refKey = `breakpoint.${key}`;
    registerToken({
      refKey,
      cssVar: `--breakpoint-${key}`,
      tier: "tier1",
      type: token.type,
      rawValue: token.value,
      resolvedValue: token.value,
      role: null,
      allowedProps: null,
      componentGroup: null,
      sourceFile: "tokens/primitives/breakpoints.json",
      referenceChain: `{${refKey}} = ${token.value}`,
    });
  }

  const resolveLiteral = (rawValue, seen = new Set()) =>
    String(rawValue).replace(/\{([^}]+)\}/g, (_, refKey) => {
      if (seen.has(refKey)) return `{${refKey}}`;
      const target = refByKey.get(refKey);
      if (!target) return `{${refKey}}`;
      const nextSeen = new Set(seen);
      nextSeen.add(refKey);
      return resolveLiteral(target.rawValue, nextSeen);
    });

  // Tier 2: Semantic
  const colorsSem = readJson("semantic/colors.json");
  for (const [group, entries] of Object.entries(colorsSem)) {
    for (const [name, token] of Object.entries(entries)) {
      const refKey = `${group}.${name}`;
      const role =
        group === "status"
          ? name.endsWith("-bg")
            ? "status-bg"
            : name.endsWith("-fg")
              ? "status-fg"
              : "status"
          : group;
      const resolvedValue = resolveLiteral(token.value);
      tier2CssVarTypes.add(token.type);
      registerToken({
        refKey,
        cssVar: `--${group}-${name}`,
        tier: "tier2",
        type: token.type,
        rawValue: token.value,
        resolvedValue,
        role,
        allowedProps: null,
        componentGroup: null,
        sourceFile: "tokens/semantic/colors.json",
        referenceChain: `${token.value} = ${resolvedValue}`,
      });
    }
  }

  const spacingsSem = readJson("semantic/spacings.json");
  for (const [group, entries] of Object.entries(spacingsSem)) {
    for (const [name, token] of Object.entries(entries)) {
      const refKey = `${group}.${name}`;
      const resolvedValue = resolveLiteral(token.value);
      tier2CssVarTypes.add(token.type);
      registerToken({
        refKey,
        cssVar: `--space-${group}-${name}`,
        tier: "tier2",
        type: token.type,
        rawValue: token.value,
        resolvedValue,
        role: group,
        allowedProps: Array.isArray(token.allowedProps) ? token.allowedProps : null,
        componentGroup: null,
        sourceFile: "tokens/semantic/spacings.json",
        referenceChain: `${token.value} = ${resolvedValue}`,
      });
    }
  }

  // Note: scripts/build-tokens.mjs compiles semantic/typography.json exclusively
  // into `.type-*` utility classes (not `--*` CSS custom properties), so we do not
  // register typography field types into tier2CssVarTypes. If build-tokens ever
  // emits `--*` vars for semantic typography, register them here via registerToken()
  // and add their token types to tier2CssVarTypes.

  // Tier 3: Components (loaded first, then role inherited stopping at first Tier 2 token)
  const componentsDir = path.join(tokensDir, "components");
  const compFiles = fs
    .readdirSync(componentsDir)
    .filter((f) => f.endsWith(".json"))
    .sort((a, b) => a.localeCompare(b));

  const pendingCompRecords = [];
  for (const file of compFiles) {
    const relSource = `tokens/components/${file}`;
    const parsed = readJson(`components/${file}`);
    for (const [group, entries] of Object.entries(parsed)) {
      const definedList = componentDefinedVars.get(group) ?? [];
      const groupTypeSet = tier3TypesByGroup.get(group) ?? new Set();
      for (const [name, token] of Object.entries(entries)) {
        const refKey = `${group}.${name}`;
        const cssVar = `--comp-${group}-${name}`;
        const resolvedValue = resolveLiteral(token.value);
        groupTypeSet.add(token.type);
        definedList.push({ cssVar, sourceFile: relSource, type: token.type, resolvedValue });

        const record = {
          refKey,
          cssVar,
          tier: "tier3",
          type: token.type,
          rawValue: token.value,
          resolvedValue,
          role: null,
          allowedProps: null,
          componentGroup: group,
          sourceFile: relSource,
          referenceChain: `${token.value} = ${resolvedValue}`,
        };
        registerToken(record);
        pendingCompRecords.push(record);
      }
      componentDefinedVars.set(group, definedList);
      tier3TypesByGroup.set(group, groupTypeSet);
    }
  }

  /**
   * Role inheritance rule: walk reference graph from Tier 3 and STOP at the
   * first Tier 2 token reached. Do not descend into Tier 1 (Tier 1 has no role).
   */
  const inheritTier2Meta = (rawValue, visited = new Set()) => {
    const match = /^\{([^}]+)\}$/.exec(String(rawValue).trim());
    if (!match) return { role: null, allowedProps: null };
    const key = match[1];
    if (visited.has(key)) return { role: null, allowedProps: null };
    visited.add(key);

    const target = refByKey.get(key);
    if (!target) return { role: null, allowedProps: null };

    if (target.tier === "tier2") {
      return {
        role: target.role,
        allowedProps: target.allowedProps,
      };
    }
    if (target.tier === "tier3") {
      return inheritTier2Meta(target.rawValue, visited);
    }
    return { role: null, allowedProps: null };
  };

  for (const record of pendingCompRecords) {
    const inherited = inheritTier2Meta(record.rawValue);
    record.role = inherited.role;
    record.allowedProps = inherited.allowedProps;
  }

  // Optional neutral reference index for Tier 2 tokens sharing (type, resolvedValue)
  const tier2ByTypeAndValue = new Map();
  for (const record of byCssVar.values()) {
    if (record.tier !== "tier2") continue;
    const key = `${record.type}|${record.resolvedValue}`;
    const list = tier2ByTypeAndValue.get(key) ?? [];
    list.push(record.cssVar);
    tier2ByTypeAndValue.set(key, list);
  }

  return {
    byCssVar,
    tier2CssVarTypes,
    tier3TypesByGroup,
    componentDefinedVars,
    tier2ByTypeAndValue,
  };
}

function splitTopLevelCssValues(value) {
  const parts = [];
  let current = "";
  let parenDepth = 0;

  for (let i = 0; i < value.length; i += 1) {
    const ch = value[i];
    if (ch === "(") parenDepth += 1;
    else if (ch === ")") parenDepth = Math.max(0, parenDepth - 1);

    if (parenDepth === 0 && /\s/.test(ch)) {
      if (current.trim()) {
        parts.push(current.trim());
        current = "";
      }
    } else {
      current += ch;
    }
  }
  if (current.trim()) parts.push(current.trim());
  return parts;
}

function getSpacingAxis(prop, partIndex, totalParts) {
  const p = prop.toLowerCase();
  if (p === "padding-left" || p === "padding-right" || p.startsWith("padding-inline")) {
    return "padding-x";
  }
  if (p === "padding-top" || p === "padding-bottom" || p.startsWith("padding-block")) {
    return "padding-y";
  }
  if (p === "padding") {
    if (totalParts <= 1) return "padding";
    return partIndex % 2 === 0 ? "padding-y" : "padding-x";
  }

  if (p === "margin-left" || p === "margin-right" || p.startsWith("margin-inline")) {
    return "margin-x";
  }
  if (p === "margin-top" || p === "margin-bottom" || p.startsWith("margin-block")) {
    return "margin-y";
  }
  if (p === "margin") {
    if (totalParts <= 1) return "margin";
    return partIndex % 2 === 0 ? "margin-y" : "margin-x";
  }

  if (p === "row-gap") return "gap-y";
  if (p === "column-gap") return "gap-x";
  if (p === "gap") {
    if (totalParts <= 1) return "gap";
    return partIndex === 0 ? "gap-y" : "gap-x";
  }

  return p;
}

function matchesAllowedProps(axis, allowedProps) {
  for (const allowed of allowedProps) {
    if (allowed === axis) return true;
    if (allowed === "padding" && (axis === "padding-x" || axis === "padding-y")) return true;
    if (allowed === "margin" && (axis === "margin-x" || axis === "margin-y")) return true;
    if (allowed === "gap" && (axis === "gap-x" || axis === "gap-y")) return true;
  }
  return false;
}

function isPropertyAllowedForType(prop, type) {
  const p = prop.toLowerCase();
  switch (type) {
    case "color":
      if (
        p.includes("radius") ||
        p.includes("width") ||
        p.endsWith("-style") ||
        p === "border-collapse" ||
        p === "border-spacing"
      ) {
        return false;
      }
      return (
        p === "color" ||
        p === "background" ||
        p === "background-color" ||
        p === "background-image" ||
        p.startsWith("border") ||
        p.startsWith("outline") ||
        p === "fill" ||
        p === "stroke" ||
        p === "box-shadow" ||
        p === "accent-color" ||
        p === "caret-color" ||
        p === "text-decoration-color"
      );
    case "space":
      return (
        p.startsWith("padding") ||
        p.startsWith("margin") ||
        p === "gap" ||
        p === "row-gap" ||
        p === "column-gap" ||
        p === "top" ||
        p === "right" ||
        p === "bottom" ||
        p === "left" ||
        p.startsWith("inset") ||
        p === "outline-offset" ||
        p === "width" ||
        p === "height" ||
        p === "min-width" ||
        p === "max-width" ||
        p === "min-height" ||
        p === "max-height" ||
        p === "flex-basis" ||
        p === "box-shadow" ||
        p === "transform"
      );
    case "borderRadius":
      return p === "border-radius" || /^border-.*-radius$/.test(p);
    case "borderWidth":
      return (
        p === "border" ||
        p === "border-width" ||
        p === "border-top" ||
        p === "border-right" ||
        p === "border-bottom" ||
        p === "border-left" ||
        /^border-.*-width$/.test(p) ||
        p === "outline" ||
        p === "outline-width"
      );
    case "fontFamily":
      return p === "font" || p === "font-family";
    case "fontSize":
      return p === "font" || p === "font-size";
    case "fontWeight":
      return p === "font" || p === "font-weight";
    case "lineHeight":
      return p === "font" || p === "line-height";
    case "letterSpacing":
      return p === "letter-spacing";
    case "breakpoint":
      return p === "width" || p === "min-width" || p === "max-width";
    default:
      return true;
  }
}

function getSelectorContext(decl) {
  const parts = [];
  let node = decl.parent;
  while (node && node.type !== "root") {
    if (node.type === "rule") {
      parts.push(node.selector.replace(/\s+/g, " ").trim());
    } else if (node.type === "atrule") {
      if (/keyframes$/i.test(node.name)) {
        return null;
      }
      parts.push(`@${node.name} ${node.params}`.replace(/\s+/g, " ").trim());
    }
    node = node.parent;
  }
  return parts.reverse().join(" › ") || ":root";
}

function isSpacingRelationProp(prop) {
  const p = prop.toLowerCase();
  return (
    p.startsWith("padding") ||
    p.startsWith("margin") ||
    p === "gap" ||
    p === "row-gap" ||
    p === "column-gap"
  );
}

function isZeroOrBoundaryTier1(meta) {
  const numeric = Number.parseFloat(meta.resolvedValue);
  if (!Number.isNaN(numeric) && numeric === 0) return true;
  if (meta.type === "borderRadius" && !Number.isNaN(numeric) && numeric >= 9999) {
    return true;
  }
  return false;
}

export function runTokenPurposeCheck() {
  const catalog = buildTokenCatalog();

  const targets = [
    ...collectCssFiles(
      path.join(frontendRoot, "packages", "ui", "src", "components"),
      (name) => name.endsWith(".css")
    ).map((filePath) => ({ filePath, scope: "ui" })),
    ...collectCssFiles(
      path.join(frontendRoot, "apps", "web", "src", "components"),
      (name) => name.endsWith(".css")
    ).map((filePath) => ({ filePath, scope: "web-component" })),
    ...collectCssFiles(
      path.join(frontendRoot, "apps", "web", "src", "app"),
      (name) => name.endsWith(".module.css")
    ).map((filePath) => ({ filePath, scope: "web-page" })),
  ].sort((a, b) => a.filePath.localeCompare(b.filePath));

  const files = [];
  let totalRefs = 0;
  let totalP0 = 0;
  let totalP1 = 0;
  let totalPass = 0;

  for (const target of targets) {
    const relPath = path.relative(frontendRoot, target.filePath).replace(/\\/g, "/");
    const baseName = path
      .basename(target.filePath)
      .replace(/\.module\.css$/i, "")
      .replace(/\.css$/i, "");
    const owner = toKebabCase(baseName);
    const id = `${target.scope}/${owner}`;

    const cssText = fs.readFileSync(target.filePath, "utf8");
    const root = postcss.parse(cssText, { from: target.filePath });

    const usedOwnerCompVars = new Set();
    const rawFindings = [];
    const passRows = [];
    let fileTotalRefs = 0;
    let fileP0Count = 0;

    root.walkDecls((decl) => {
      // Custom property assignments/overrides (e.g. `--comp-card-padding: ...`
      // for scoped theming) are intentionally skipped; TC3 enforces only reads
      // via `var(--comp-*)` on regular CSS properties.
      if (decl.prop.startsWith("--")) return;
      const selector = getSelectorContext(decl);
      if (selector === null) return;

      const line = decl.source?.start?.line ?? 0;
      const prop = decl.prop.toLowerCase();
      const parts = splitTopLevelCssValues(decl.value);

      for (let partIdx = 0; partIdx < parts.length; partIdx += 1) {
        const part = parts[partIdx];
        const varRegex = /var\(\s*(--[a-z0-9-]+)\b/gi;
        let match;
        let occIdx = 0;

        while ((match = varRegex.exec(part)) !== null) {
          const tokenName = match[1];
          const meta = catalog.byCssVar.get(tokenName);
          fileTotalRefs += 1;

          if (!meta) {
            fileP0Count += 1;
            rawFindings.push({
              id: `${id}:${line}:${prop}:${partIdx}:${occIdx}:${tokenName}`,
              file: relPath,
              line,
              selector,
              property: decl.prop,
              tokenName,
              tier: "unknown",
              tokenType: "unknown",
              role: null,
              resolvedValue: "—",
              referenceChain: "Chưa định nghĩa trong tokens/*.json",
              level: "p0",
              tc: "TC1",
              reason: `Biến ${tokenName} không tồn tại trong tokens/*.json`,
            });
            occIdx += 1;
            continue;
          }

          if (meta.tier === "tier3" && meta.componentGroup === owner) {
            usedOwnerCompVars.add(tokenName);
          }

          const p0Failures = [];

          // TC1: Type compatibility & Color role (Tier 1 --color-* blocking is owned by Stylelint)
          if (!isPropertyAllowedForType(prop, meta.type)) {
            p0Failures.push({
              tc: "TC1",
              reason: `type "${meta.type}" không hợp lệ cho property "${decl.prop}"`,
            });
          } else if (meta.type === "color") {
            if (prop === "color" && ["surface", "border", "status-bg"].includes(meta.role)) {
              p0Failures.push({
                tc: "TC1",
                reason: `role "${meta.role}" gắn vào thuộc tính chữ (color)`,
              });
            } else if (
              (prop === "background" || prop === "background-color") &&
              ["text", "border", "status-fg"].includes(meta.role)
            ) {
              p0Failures.push({
                tc: "TC1",
                reason: `role "${meta.role}" gắn vào thuộc tính nền (${decl.prop})`,
              });
            } else if (
              (prop.startsWith("border") || prop.startsWith("outline")) &&
              ["text", "surface"].includes(meta.role)
            ) {
              p0Failures.push({
                tc: "TC1",
                reason: `role "${meta.role}" gắn vào thuộc tính viền (${decl.prop})`,
              });
            }
          }

          // TC2: Component ownership contract strictly within @repo/ui
          // (apps/web/src/components may reuse @repo/ui --comp-* tokens).
          if (
            meta.tier === "tier3" &&
            target.scope === "ui" &&
            meta.componentGroup !== owner
          ) {
            p0Failures.push({
              tc: "TC2",
              reason: `gọi chéo token của "${meta.componentGroup}" trong ${baseName}`,
            });
          }

          // TC3: Path x Tier & spacing allowedProps
          if (
            target.scope === "ui" &&
            owner !== "layout" &&
            meta.tier === "tier2" &&
            meta.role === "layout"
          ) {
            p0Failures.push({
              tc: "TC3",
              reason: "dùng token layout cấp trang trong component @repo/ui",
            });
          } else if (target.scope === "web-page" && meta.tier === "tier3") {
            p0Failures.push({
              tc: "TC3",
              reason: "Page CSS đọc trực tiếp var(--comp-*)",
            });
          } else if (meta.allowedProps && meta.type === "space") {
            const axis = getSpacingAxis(prop, partIdx, parts.length);
            if (!matchesAllowedProps(axis, meta.allowedProps)) {
              p0Failures.push({
                tc: "TC3",
                reason: `allowedProps [${meta.allowedProps.join(", ")}] không khớp "${axis}"`,
              });
            }
          }

          if (p0Failures.length > 0) {
            fileP0Count += 1;
            rawFindings.push({
              id: `${id}:${line}:${prop}:${partIdx}:${occIdx}:${tokenName}`,
              file: relPath,
              line,
              selector,
              property: decl.prop,
              tokenName,
              tier: meta.tier,
              tokenType: meta.type,
              role: meta.role,
              resolvedValue: meta.resolvedValue,
              referenceChain: meta.referenceChain,
              level: "p0",
              tc: p0Failures[0].tc,
              reason: p0Failures.map((f) => f.reason).join("; "),
            });
          } else if (
            meta.tier === "tier1" &&
            !isZeroOrBoundaryTier1(meta) &&
            (catalog.tier2CssVarTypes.has(meta.type) ||
              (target.scope === "ui" &&
                (catalog.tier3TypesByGroup.get(owner)?.has(meta.type) ?? false))) &&
            (meta.type !== "space" || isSpacingRelationProp(prop))
          ) {
            // TC4: P1 review for Tier 1 types when a higher-tier CSS var exists
            // in Tier 2 (--*) or in this component's own Tier 3 file (for @repo/ui),
            // and only on relational spacing properties (padding/margin/gap) for space.
            const sameValueTier2Refs =
              catalog.tier2ByTypeAndValue.get(`${meta.type}|${meta.resolvedValue}`) ?? [];
            rawFindings.push({
              id: `${id}:${line}:${prop}:${partIdx}:${occIdx}:${tokenName}`,
              file: relPath,
              line,
              selector,
              property: decl.prop,
              tokenName,
              tier: meta.tier,
              tokenType: meta.type,
              role: meta.role,
              resolvedValue: meta.resolvedValue,
              referenceChain: meta.referenceChain,
              level: "p1",
              tc: "TC4",
              reason: `ngoại lệ Tier 1 (${meta.type})`,
              ...(sameValueTier2Refs.length > 0 ? { sameValueTier2Refs } : {}),
            });
          } else {
            passRows.push({
              id: `${id}:${line}:${prop}:${partIdx}:${occIdx}:${tokenName}`,
              file: relPath,
              line,
              selector,
              property: decl.prop,
              tokenName,
              tier: meta.tier,
              tokenType: meta.type,
              role: meta.role,
              resolvedValue: meta.resolvedValue,
              referenceChain: meta.referenceChain,
              level: "pass",
            });
          }

          occIdx += 1;
        }
      }
    });

    // TC2 unused contract check for components that have tokens/components/<owner>.json
    let tier3Contract;
    if (
      (target.scope === "ui" || target.scope === "web-component") &&
      catalog.componentDefinedVars.has(owner)
    ) {
      const definedList = catalog.componentDefinedVars.get(owner);
      tier3Contract = {
        defined: definedList.length,
        used: usedOwnerCompVars.size,
        sourceFile: definedList[0].sourceFile,
      };
      for (const def of definedList) {
        if (!usedOwnerCompVars.has(def.cssVar)) {
          fileP0Count += 1;
          rawFindings.push({
            id: `${id}:unused:${def.cssVar}`,
            file: def.sourceFile,
            line: 0,
            selector: "(chưa bind trong CSS)",
            property: "—",
            tokenName: def.cssVar,
            tier: "tier3",
            tokenType: def.type,
            role: null,
            resolvedValue: def.resolvedValue,
            referenceChain: `${def.sourceFile}`,
            level: "p0",
            tc: "TC2",
            reason: `đã khai báo trong ${def.sourceFile} nhưng chưa dùng trong CSS`,
          });
        }
      }
    }

    // Group P1 rows by (selector + token family) for readability without losing line/token info
    const TYPO_TYPES = new Set([
      "fontFamily",
      "fontSize",
      "fontWeight",
      "lineHeight",
      "letterSpacing",
    ]);
    const p0Findings = rawFindings.filter((r) => r.level === "p0");
    const p1GroupedMap = new Map();
    for (const row of rawFindings) {
      if (row.level !== "p1") continue;
      const groupFamily = TYPO_TYPES.has(row.tokenType) ? "typography" : row.tokenType;
      const groupKey = `${row.selector}|${groupFamily}`;
      const existing = p1GroupedMap.get(groupKey);
      if (!existing) {
        p1GroupedMap.set(groupKey, {
          ...row,
          groupFamily,
          lines: [row.line],
          properties: [row.property],
          tokens: [row.tokenName],
          values: [row.resolvedValue],
          sameValueRefsSet: new Set(row.sameValueTier2Refs ?? []),
        });
        continue;
      }
      if (!existing.lines.includes(row.line)) existing.lines.push(row.line);
      if (!existing.properties.includes(row.property)) existing.properties.push(row.property);
      if (!existing.tokens.includes(row.tokenName)) existing.tokens.push(row.tokenName);
      if (!existing.values.includes(row.resolvedValue)) existing.values.push(row.resolvedValue);
      for (const ref of row.sameValueTier2Refs ?? []) {
        existing.sameValueRefsSet.add(ref);
      }
    }

    const p1Findings = Array.from(p1GroupedMap.values()).map((g) => {
      const sortedLines = [...g.lines].sort((a, b) => a - b);
      const lineRange =
        sortedLines.length > 1
          ? `${sortedLines[0]}-${sortedLines[sortedLines.length - 1]}`
          : String(sortedLines[0]);
      const sameValueTier2Refs = Array.from(g.sameValueRefsSet);
      return {
        id: g.id,
        file: g.file,
        line: sortedLines[0],
        lineRange,
        selector: g.selector,
        property: g.properties.join(", "),
        tokenName: g.tokens.join(", "),
        tokens: g.tokens,
        tier: g.tier,
        tokenType: g.groupFamily,
        role: g.role,
        resolvedValue: g.values.join(" / "),
        referenceChain: g.tokens.length === 1 ? g.referenceChain : `${g.tokens.length} biến Tier 1`,
        level: "p1",
        tc: "TC4",
        reason: `ngoại lệ Tier 1 (${g.groupFamily})`,
        ...(sameValueTier2Refs.length > 0 ? { sameValueTier2Refs } : {}),
      };
    });

    const findings = [...p0Findings, ...p1Findings];
    const fileP1Count = p1Findings.length;
    const filePassCount = passRows.length;

    totalRefs += fileTotalRefs;
    totalP0 += fileP0Count;
    totalP1 += fileP1Count;
    totalPass += filePassCount;

    files.push({
      id,
      componentKey: owner,
      displayName: baseName,
      scope: target.scope,
      relPath,
      ...(tier3Contract ? { tier3Contract } : {}),
      findings,
      passRows,
      stats: {
        totalRefs: fileTotalRefs,
        p0Count: fileP0Count,
        p1Count: fileP1Count,
        passCount: filePassCount,
      },
    });
  }

  return {
    typesPresentAboveTier1: Array.from(catalog.tier2CssVarTypes).sort(),
    files,
    summary: {
      totalFiles: files.length,
      totalRefs,
      p0Count: totalP0,
      p1Count: totalP1,
      passCount: totalPass,
    },
  };
}

function formatCliReport(report) {
  const lines = [];
  for (const file of report.files) {
    const tier3Part = file.tier3Contract
      ? `Tier3: ${file.tier3Contract.used}/${file.tier3Contract.defined} | `
      : "";
    const status = file.stats.p0Count === 0 && file.stats.p1Count === 0 ? " | PASS" : "";
    lines.push(
      `${file.displayName} (${file.relPath}) | ${tier3Part}P0: ${file.stats.p0Count} | P1: ${file.stats.p1Count}${status}`
    );
    for (const row of file.findings) {
      const levelTag = row.level === "p0" ? `P0 · ${row.tc}` : `P1 · ${row.tc}`;
      const loc =
        row.line > 0
          ? `${path.basename(row.file)}:${row.lineRange ?? row.line}`
          : path.basename(row.file);
      const extra = row.sameValueTier2Refs?.length
        ? ` (cùng giá trị: ${row.sameValueTier2Refs.join(", ")})`
        : "";
      lines.push(
        `  [${levelTag}] ${loc} | ${row.selector} | ${row.property} | ${row.tokenName} [${row.resolvedValue}] -> ${row.reason}${extra}`
      );
    }
  }
  lines.push("");
  lines.push(
    `Summary: ${report.summary.totalFiles} files, ${report.summary.totalRefs} var(--*) refs | P0: ${report.summary.p0Count} | P1 (grouped): ${report.summary.p1Count} | PASS: ${report.summary.passCount}`
  );
  return lines.join("\n");
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const report = runTokenPurposeCheck();
  if (isJsonMode) {
    process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
  } else {
    console.log(formatCliReport(report));
  }
  if (isStrictP0 && report.summary.p0Count > 0) {
    process.exit(1);
  }
}
