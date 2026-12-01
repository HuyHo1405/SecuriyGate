"use client";

import React, { useState } from "react";
import { Check, ChevronDown, ChevronUp, Copy, ShieldCheck } from "lucide-react";
import {
  Badge,
  Button,
  Card,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
  Text,
} from "@repo/ui";
import type {
  AuditFindingRow,
  ComponentAuditFileReport,
  TokenPurposeAuditReport,
} from "@/lib/token-purpose-audit-types";
import styles from "./TokenAuditPanel.module.css";

function getBasename(filePath: string): string {
  return filePath.split("/").pop() ?? filePath;
}

function formatLineLabel(row: AuditFindingRow): string {
  const base = getBasename(row.file);
  if (row.line <= 0) return base;
  return `${base}:${row.lineRange ?? row.line}`;
}

export function formatFindingsText(
  files: ComponentAuditFileReport[],
  mode: "p0" | "all"
): string {
  const blocks: string[] = [];

  for (const file of files) {
    const rows =
      mode === "p0"
        ? file.findings.filter((row) => row.level === "p0")
        : file.findings;

    if (rows.length === 0) continue;

    const p0Count = file.stats.p0Count;
    const p1Count = mode === "p0" ? 0 : file.stats.p1Count;
    const header =
      mode === "p0"
        ? `${file.displayName} (${file.relPath}) | P0: ${p0Count}`
        : `${file.displayName} (${file.relPath}) | P0: ${p0Count} | P1: ${p1Count}`;

    const rowLines = rows.map((row) => {
      const levelTag =
        row.level === "p0" ? `P0 · ${row.tc ?? "TC1"}` : `P1 · ${row.tc ?? "TC4"}`;
      const extra = row.sameValueTier2Refs?.length
        ? ` (cùng giá trị: ${row.sameValueTier2Refs.join(", ")})`
        : "";
      return `  [${levelTag}] ${formatLineLabel(row)} | ${row.selector} | ${row.property} | ${row.tokenName} [${row.resolvedValue}] -> ${row.reason ?? ""}${extra}`;
    });

    blocks.push([header, ...rowLines].join("\n"));
  }

  return blocks.join("\n\n");
}

export async function copyToClipboard(text: string): Promise<boolean> {
  if (!text) return false;

  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below when clipboard API is blocked (e.g. non-secure context or headless test)
    }
  }

  if (typeof document !== "undefined") {
    try {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      const copied = document.execCommand("copy");
      document.body.removeChild(textarea);
      return copied;
    } catch {
      return false;
    }
  }

  return false;
}

export interface TokenFindingsSummaryProps {
  report: TokenPurposeAuditReport;
  onJumpToFile: (file: ComponentAuditFileReport) => void;
}

export function TokenFindingsSummary({
  report,
  onJumpToFile,
}: TokenFindingsSummaryProps) {
  const { summary, files } = report;
  const totalFindings = summary.p0Count + summary.p1Count;

  const [isExpanded, setIsExpanded] = useState(false);
  const [viewMode, setViewMode] = useState<"p0" | "all">(
    summary.p0Count > 0 ? "p0" : "all"
  );
  const [copiedMode, setCopiedMode] = useState<"p0" | "all" | null>(null);

  if (totalFindings === 0) {
    return (
      <Card
        as="section"
        variant="subtle"
        accent="left-primary"
        padding="sm"
        data-testid="token-findings-summary"
      >
        <div className={styles.summaryStrip}>
          <div className={styles.badgeRow}>
            <Badge
              variant="success"
              size="sm"
              icon={<ShieldCheck size={12} aria-hidden="true" />}
            >
              Đạt chuẩn
            </Badge>
            <Text variant="label-base">
              Token Purpose Check: 0 lỗi P0 · 0 cảnh báo P1
            </Text>
          </div>
          <Text as="span" variant="label-caption" tone="muted">
            {summary.totalFiles} file · {summary.passCount} tham chiếu đạt chuẩn
          </Text>
        </div>
      </Card>
    );
  }

  const handleCopy = async (mode: "p0" | "all") => {
    const text = formatFindingsText(files, mode);
    await copyToClipboard(text);
    setCopiedMode(mode);
    window.setTimeout(() => {
      setCopiedMode((prev) => (prev === mode ? null : prev));
    }, 2000);
  };

  const activeRows: Array<{
    file: ComponentAuditFileReport;
    row: AuditFindingRow;
  }> = [];

  for (const file of files) {
    for (const row of file.findings) {
      if (viewMode === "p0" && row.level !== "p0") continue;
      activeRows.push({ file, row });
    }
  }

  return (
    <Card
      as="section"
      variant="subtle"
      accent={summary.p0Count > 0 ? "left-accent" : "left-primary"}
      padding="sm"
      data-testid="token-findings-summary"
    >
      <div className={styles.summaryStrip}>
        <div className={styles.badgeRow}>
          <Text variant="label-base">Còn lỗi / điểm cần xem</Text>
          {summary.p0Count > 0 && (
            <Badge variant="danger" size="sm">
              P0: {summary.p0Count}
            </Badge>
          )}
          {summary.p1Count > 0 && (
            <Badge variant="warning" size="sm">
              P1: {summary.p1Count}
            </Badge>
          )}
        </div>

        <div className={styles.badgeRow}>
          {summary.p0Count > 0 && (
            <Button
              data-testid="copy-p0-findings"
              variant="primary"
              size="sm"
              leftIcon={
                copiedMode === "p0" ? (
                  <Check size={14} aria-hidden="true" />
                ) : (
                  <Copy size={14} aria-hidden="true" />
                )
              }
              onClick={() => handleCopy("p0")}
            >
              {copiedMode === "p0"
                ? "Đã copy P0!"
                : `Copy lỗi P0 (${summary.p0Count})`}
            </Button>
          )}

          <Button
            data-testid="copy-all-findings"
            variant="outline"
            size="sm"
            leftIcon={
              copiedMode === "all" ? (
                <Check size={14} aria-hidden="true" />
              ) : (
                <Copy size={14} aria-hidden="true" />
              )
            }
            onClick={() => handleCopy("all")}
          >
            {copiedMode === "all"
              ? "Đã copy!"
              : `Copy P0 + P1 (${totalFindings})`}
          </Button>

          <Button
            data-testid="toggle-grouped-findings"
            variant="outline"
            size="sm"
            aria-expanded={isExpanded}
            rightIcon={
              isExpanded ? (
                <ChevronUp size={14} aria-hidden="true" />
              ) : (
                <ChevronDown size={14} aria-hidden="true" />
              )
            }
            onClick={() => setIsExpanded((prev) => !prev)}
          >
            {isExpanded
              ? "Thu gọn danh sách"
              : `Xem danh sách gom (${totalFindings})`}
          </Button>
        </div>
      </div>

      {isExpanded && (
        <div className={styles.summaryBody}>
          {summary.p0Count > 0 && (
            <div className={styles.badgeRow}>
              <Button
                variant={viewMode === "p0" ? "primary" : "outline"}
                size="sm"
                aria-pressed={viewMode === "p0"}
                onClick={() => setViewMode("p0")}
              >
                Chỉ P0 ({summary.p0Count})
              </Button>
              <Button
                variant={viewMode === "all" ? "primary" : "outline"}
                size="sm"
                aria-pressed={viewMode === "all"}
                onClick={() => setViewMode("all")}
              >
                Tất cả P0 + P1 ({totalFindings})
              </Button>
            </div>
          )}

          <Table
            ariaLabel="Danh sách gom các điểm P0 và P1 từ Token Purpose Check"
            minWidth="720px"
          >
            <TableHead>
              <TableRow>
                <TableHeaderCell>File &amp; Dòng</TableHeaderCell>
                <TableHeaderCell>Selector · Property</TableHeaderCell>
                <TableHeaderCell>Token</TableHeaderCell>
                <TableHeaderCell>Kết quả (TC)</TableHeaderCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {activeRows.map(({ file, row }) => (
                <TableRow key={`grouped-${row.id}`}>
                  <TableCell>
                    <div className={styles.cellStack}>
                      <div className={styles.badgeRow}>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => onJumpToFile(file)}
                        >
                          {file.displayName}
                        </Button>
                      </div>
                      <Text
                        as="span"
                        variant="label-caption"
                        tone="muted"
                        className={styles.codeMono}
                      >
                        <code>{formatLineLabel(row)}</code>
                      </Text>
                    </div>
                  </TableCell>

                  <TableCell>
                    <div className={styles.cellStack}>
                      <Text
                        as="span"
                        variant="body-sm"
                        className={styles.codeMono}
                      >
                        <code>{row.selector}</code>
                      </Text>
                      <Text
                        as="span"
                        variant="label-caption"
                        tone="muted"
                        className={styles.codeMono}
                      >
                        <code>{row.property}</code>
                      </Text>
                    </div>
                  </TableCell>

                  <TableCell>
                    <div className={styles.cellStack}>
                      <Text
                        as="span"
                        variant="body-sm"
                        tone="brand"
                        className={styles.codeMono}
                      >
                        <code>{row.tokenName}</code>
                      </Text>
                      <Text
                        as="span"
                        variant="label-caption"
                        tone="muted"
                        className={styles.codeMono}
                      >
                        {row.resolvedValue}
                      </Text>
                    </div>
                  </TableCell>

                  <TableCell>
                    <div className={styles.cellStack}>
                      <div className={styles.badgeRow}>
                        <Badge
                          variant={row.level === "p0" ? "danger" : "warning"}
                          size="sm"
                        >
                          {row.level.toUpperCase()} · {row.tc}
                        </Badge>
                        {row.reason && (
                          <Text as="span" variant="body-sm">
                            {row.reason}
                          </Text>
                        )}
                      </div>
                      {row.sameValueTier2Refs &&
                        row.sameValueTier2Refs.length > 0 && (
                          <Text
                            as="span"
                            variant="label-caption"
                            tone="muted"
                            className={styles.codeMono}
                          >
                            cùng giá trị:{" "}
                            <code>{row.sameValueTier2Refs.join(", ")}</code>
                          </Text>
                        )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </Card>
  );
}

