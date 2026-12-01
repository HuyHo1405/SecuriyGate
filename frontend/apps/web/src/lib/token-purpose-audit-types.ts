export type TokenTier = "tier1" | "tier2" | "tier3" | "unknown";

export type AuditSeverity = "p0" | "p1" | "pass";

export type AuditTestCase = "TC1" | "TC2" | "TC3" | "TC4";

export interface AuditFindingRow {
  id: string;
  file: string;
  line: number;
  lineRange?: string;
  selector: string;
  property: string;
  tokenName: string;
  tokens?: string[];
  tier: TokenTier;
  tokenType: string;
  role: string | null;
  resolvedValue: string;
  referenceChain: string;
  level: AuditSeverity;
  tc?: AuditTestCase;
  reason?: string;
  sameValueTier2Refs?: string[];
}

export interface Tier3ContractInfo {
  defined: number;
  used: number;
  sourceFile: string;
}

export interface ComponentAuditFileStats {
  totalRefs: number;
  p0Count: number;
  p1Count: number;
  passCount: number;
}

export interface ComponentAuditFileReport {
  id: string;
  componentKey: string;
  displayName: string;
  scope: "ui" | "web-component" | "web-page";
  relPath: string;
  tier3Contract?: Tier3ContractInfo;
  findings: AuditFindingRow[];
  passRows: AuditFindingRow[];
  stats: ComponentAuditFileStats;
}

export interface TokenPurposeAuditSummary {
  totalFiles: number;
  totalRefs: number;
  p0Count: number;
  p1Count: number;
  passCount: number;
}

export interface TokenPurposeAuditReport {
  typesPresentAboveTier1: string[];
  files: ComponentAuditFileReport[];
  summary: TokenPurposeAuditSummary;
}
