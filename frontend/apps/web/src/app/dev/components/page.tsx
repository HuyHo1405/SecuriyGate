import type { Metadata } from "next";
import { ComponentWorkbench } from "@/components/dev";
import { buildTokenPurposeAuditReport } from "@/lib/token-purpose-audit";

export const metadata: Metadata = {
  title: "UI Component Workbench (/dev/components) | Rural-Safe",
  description:
    "Kiểm thử responsive, Light/Dark mode, Stress Test và Token Purpose Audit cho @repo/ui và apps/web/src/components",
};

export default function DevComponentsPage() {
  const auditReport = buildTokenPurposeAuditReport();
  return <ComponentWorkbench auditReport={auditReport} />;
}
