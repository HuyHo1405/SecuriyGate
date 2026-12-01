"use client";

import React, { useState } from "react";
import { Check, ChevronDown, ChevronUp, Copy, ShieldCheck } from "lucide-react";
import {
  Badge,
  type BadgeVariant,
  Button,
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
  TokenTier,
} from "@/lib/token-purpose-audit-types";
import { copyToClipboard, formatFindingsText } from "./TokenFindingsSummary";
import styles from "./TokenAuditPanel.module.css";

export interface TokenAuditPanelProps {
  report: ComponentAuditFileReport;
  isOpen: boolean;
  onToggle: () => void;
}

const TIER_LABEL: Record<TokenTier, { label: string; variant: BadgeVariant }> = {
  tier3: { label: "Tier 3", variant: "brand" },
  tier2: { label: "Tier 2", variant: "info" },
  tier1: { label: "Tier 1", variant: "neutral" },
  unknown: { label: "Không rõ", variant: "danger" },
};

function getScopeLabel(scope: ComponentAuditFileReport["scope"]): {
  label: string;
  variant: BadgeVariant;
} {
  if (scope === "ui") return { label: "@repo/ui", variant: "brand" };
  if (scope === "web-page") return { label: "Page CSS", variant: "neutral" };
  return { label: "apps/web", variant: "info" };
}

function formatLineLabel(row: AuditFindingRow): string {
  if (row.line <= 0) return row.file.split("/").pop() ?? row.file;
  const fileName = row.file.split("/").pop() ?? row.file;
  return `${fileName}:${row.lineRange ?? row.line}`;
}

export function TokenAuditPanel({
  report,
  isOpen,
  onToggle,
}: TokenAuditPanelProps) {
  const [showPassRows, setShowPassRows] = useState(false);
  const [copied, setCopied] = useState(false);

  const { stats, tier3Contract } = report;
  const scopeMeta = getScopeLabel(report.scope);
  const visibleRows = showPassRows
    ? [...report.findings, ...report.passRows]
    : report.findings;

  const handleCopyComponentFindings = async () => {
    const text = formatFindingsText([report], "all");
    await copyToClipboard(text);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className={styles.panel}
      data-testid={`token-audit-panel-${report.componentKey}`}
    >
      <button
        type="button"
        className={styles.trigger}
        aria-expanded={isOpen}
        onClick={onToggle}
      >
        <span className={styles.triggerLeft}>
          <Badge variant={scopeMeta.variant} size="sm">
            {scopeMeta.label}
          </Badge>
          <Text as="span" variant="label-base" className={styles.filePath}>
            {report.relPath}
          </Text>
        </span>

        <span className={styles.triggerRight}>
          {tier3Contract && (
            <Text as="span" variant="label-caption" tone="muted">
              Tier 3: {tier3Contract.used}/{tier3Contract.defined}
            </Text>
          )}
          <Badge variant={stats.p0Count > 0 ? "danger" : "success"} size="sm"
            icon={
              stats.p0Count === 0 ? (
                <ShieldCheck size={12} aria-hidden="true" />
              ) : undefined
            }
          >
            {stats.p0Count > 0 ? `P0: ${stats.p0Count}` : "✓ Đạt P0"}
          </Badge>
          {stats.p1Count > 0 && (
            <Badge variant="warning" size="sm">
              P1: {stats.p1Count}
            </Badge>
          )}
          <span className={styles.chevron} aria-hidden="true">
            {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </span>
        </span>
      </button>

      {isOpen && (
        <div className={styles.body}>
          <div className={styles.toolbar}>
            <Text variant="label-caption" tone="muted">
              {report.findings.length === 0
                ? `Không có điểm P0 hoặc P1 (${stats.passCount} tham chiếu đạt chuẩn).`
                : `Đang hiện ${visibleRows.length} dòng (${stats.p0Count} P0 · ${stats.p1Count} P1${
                    showPassRows ? ` · ${stats.passCount} đạt` : ""
                  }).`}
            </Text>

            <div className={styles.badgeRow}>
              {report.findings.length > 0 && (
                <Button
                  variant="outline"
                  size="sm"
                  leftIcon={
                    copied ? (
                      <Check size={14} aria-hidden="true" />
                    ) : (
                      <Copy size={14} aria-hidden="true" />
                    )
                  }
                  onClick={handleCopyComponentFindings}
                >
                  {copied ? "Đã copy!" : "Copy P0/P1"}
                </Button>
              )}

              {report.passRows.length > 0 && (
                <Button
                  data-testid="toggle-pass-rows"
                  variant="outline"
                  size="sm"
                  onClick={() => setShowPassRows((prev) => !prev)}
                >
                  {showPassRows
                    ? "Chỉ hiện P0 & P1"
                    : `Hiện đủ cả ${report.passRows.length} dòng đạt`}
                </Button>
              )}
            </div>
          </div>

          {visibleRows.length > 0 && (
            <Table
              ariaLabel={`Token check cho ${report.relPath}`}
              minWidth="680px"
            >
              <TableHead>
                <TableRow>
                  <TableHeaderCell>Nguồn (file:dòng · selector)</TableHeaderCell>
                  <TableHeaderCell>Property</TableHeaderCell>
                  <TableHeaderCell>Token (tier · type · giá trị)</TableHeaderCell>
                  <TableHeaderCell>Kết quả (TC1–TC4)</TableHeaderCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {visibleRows.map((row) => {
                  const tierMeta = TIER_LABEL[row.tier];
                  return (
                    <TableRow key={row.id}>
                      <TableCell>
                        <div className={styles.cellStack}>
                          <Text
                            as="span"
                            variant="body-sm"
                            className={styles.codeMono}
                          >
                            <code>{formatLineLabel(row)}</code>
                          </Text>
                          <Text
                            as="span"
                            variant="label-caption"
                            tone="muted"
                            className={styles.codeMono}
                          >
                            <code>{row.selector}</code>
                          </Text>
                        </div>
                      </TableCell>

                      <TableCell>
                        <Text
                          as="span"
                          variant="body-sm"
                          className={styles.codeMono}
                        >
                          <code>{row.property}</code>
                        </Text>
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
                          <div className={styles.badgeRow}>
                            <Badge variant={tierMeta.variant} size="sm">
                              {tierMeta.label}
                            </Badge>
                            <Badge variant="neutral" size="sm">
                              {row.tokenType}
                            </Badge>
                            <Text
                              as="span"
                              variant="label-caption"
                              tone="muted"
                              className={styles.codeMono}
                            >
                              {row.resolvedValue}
                            </Text>
                          </div>
                        </div>
                      </TableCell>

                      <TableCell>
                        {row.level === "pass" ? (
                          <Badge variant="success" size="sm">
                            ✓ Đạt
                          </Badge>
                        ) : (
                          <div className={styles.cellStack}>
                            <div className={styles.badgeRow}>
                              <Badge
                                variant={
                                  row.level === "p0" ? "danger" : "warning"
                                }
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
                                  <code>
                                    {row.sameValueTier2Refs.join(", ")}
                                  </code>
                                </Text>
                              )}
                          </div>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </div>
      )}
    </div>
  );
}
