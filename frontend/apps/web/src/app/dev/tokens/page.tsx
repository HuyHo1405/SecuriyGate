import type { Metadata } from "next";
import "@/styles/dev-tokens.css";
import { TokensExplorer } from "@/components/dev";
import { DesktopOnlyGate } from "@/components/status";

export const metadata: Metadata = {
  title: "Design Tokens (/dev/tokens) | Rural-Safe",
  description:
    "Hệ thống Design Tokens 3 tầng (Primitives → Semantic → Components) của Rural-Safe SecurityGate",
};

export default function DevTokensPage() {
  return (
    <DesktopOnlyGate>
      <TokensExplorer />
    </DesktopOnlyGate>
  );
}
