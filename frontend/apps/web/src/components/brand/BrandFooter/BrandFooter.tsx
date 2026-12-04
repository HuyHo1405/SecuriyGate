import React from "react";
import Image from "next/image";
import Link from "next/link";
import { BrandLogoText } from "../BrandLogoText/BrandLogoText";

export interface BrandFooterProps {
  className?: string;
}

export function BrandFooter({ className = "" }: BrandFooterProps) {
  return (
    <footer className={`brand-footer ${className}`.trim()}>
      <div className="brand-footer-top">
        <BrandLogoText />
        <nav className="brand-footer-nav" aria-label="Liên kết chân trang">
          <Link href="/" className="brand-footer-link type-body-sm">
            Trang chủ
          </Link>
          <Link href="/dev/tokens" className="brand-footer-link type-body-sm">
            Design Tokens
          </Link>
          <Link
            href="/dev/components"
            className="brand-footer-link type-body-sm"
          >
            UI Components
          </Link>
          <span className="brand-footer-meta type-label-caption">
            © 2026 Rural-Safe
          </span>
        </nav>
      </div>

      <div className="brand-footer-monument">
        <Image
          src="/brand/rural-safe-wordmark.svg"
          width={416}
          height={96}
          alt="Rural-Safe — Rural Public Order Portal and Commune-Level Community Security Team Management System"
          unoptimized
          className="brand-footer-artwork"
        />
      </div>
    </footer>
  );
}
