import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import type { TokenPurposeAuditReport } from "./token-purpose-audit-types";

function resolveFrontendRoot(): string {
  const candidates = [
    process.cwd(),
    path.resolve(process.cwd(), "..", ".."),
    path.resolve(process.cwd(), "frontend"),
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(path.join(candidate, "scripts", "check-token-purpose.mjs"))) {
      return candidate;
    }
  }
  return process.cwd();
}

export function buildTokenPurposeAuditReport(): TokenPurposeAuditReport {
  const frontendRoot = resolveFrontendRoot();
  const scriptPath = path.join(frontendRoot, "scripts", "check-token-purpose.mjs");
  const stdout = execFileSync(process.execPath, [scriptPath, "--json"], {
    cwd: frontendRoot,
    encoding: "utf8",
  });
  return JSON.parse(stdout) as TokenPurposeAuditReport;
}
