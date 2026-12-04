import React from "react";
import Image from "next/image";

export interface BrandLogoTextProps {
  height?: number;
  className?: string;
  alt?: string;
  priority?: boolean;
}

export function BrandLogoText({
  height = 40,
  className = "",
  alt = "Rural-Safe — Rural Public Order Portal & Community Security Team Management System",
  priority = false,
}: BrandLogoTextProps) {
  const width = Math.round((height * 416) / 96);

  return (
    <Image
      src="/brand/rural-safe-wordmark.svg"
      alt={alt}
      width={width}
      height={height}
      priority={priority}
      unoptimized
      className={`brand-logo-text-img ${className}`.trim()}
    />
  );
}
