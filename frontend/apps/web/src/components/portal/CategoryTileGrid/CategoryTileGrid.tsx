import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Cpu,
  Flag,
  Megaphone,
  Newspaper,
  ShieldAlert,
  Users,
} from "lucide-react";
import type { PortalCategoryIconKey, PortalCategoryTile } from "../portal-data";
import styles from "./CategoryTileGrid.module.css";

export interface CategoryTileGridProps {
  tiles: ReadonlyArray<PortalCategoryTile>;
}

function renderCategoryIcon(iconKey: PortalCategoryIconKey) {
  switch (iconKey) {
    case "news":
      return <Newspaper size={20} aria-hidden="true" />;
    case "campaign":
      return <Megaphone size={20} aria-hidden="true" />;
    case "community":
      return <Users size={20} aria-hidden="true" />;
    case "security":
      return <ShieldAlert size={20} aria-hidden="true" />;
    case "party":
      return <Flag size={20} aria-hidden="true" />;
    case "digital":
      return <Cpu size={20} aria-hidden="true" />;
  }
}

export function CategoryTileGrid({ tiles }: CategoryTileGridProps) {
  return (
    <section
      id="chuyen-muc-thong-tin"
      aria-labelledby="category-tiles-heading"
      className={styles.wrapper}
    >
      <h2 id="category-tiles-heading" className={styles.srOnly}>
        Chuyên mục thông tin
      </h2>

      <div className={styles.tileGrid}>
        {tiles.map((tile) => (
          <Link key={tile.id} href={tile.href} className={styles.tile}>
            <span className={styles.iconBox}>{renderCategoryIcon(tile.iconKey)}</span>
            <h3 className={styles.tileName}>{tile.name}</h3>
            <span className={styles.tileMore}>
              <span>Xem tiếp</span>
              <ArrowRight size={13} aria-hidden="true" />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
