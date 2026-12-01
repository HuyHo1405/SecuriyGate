"use client";

import React, { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { Button } from "@repo/ui";

export type ThemeMode = "light" | "dark";
export const THEME_STORAGE_KEY = "rural-safe-theme";
export const THEME_CHANGE_EVENT = "rural-safe-theme-change";

function readDocumentTheme(): ThemeMode {
  if (typeof document === "undefined") return "light";
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

export interface ThemeToggleProps {
  className?: string;
  iconOnly?: boolean;
}

export function ThemeToggle({
  className = "",
  iconOnly = false,
}: ThemeToggleProps) {
  const [mounted, setMounted] = useState(false);
  const [theme, setTheme] = useState<ThemeMode>("light");

  useEffect(() => {
    setMounted(true);
    setTheme(readDocumentTheme());

    const handleSync = (event: Event) => {
      const detail = (event as CustomEvent<ThemeMode>).detail;
      if (detail === "light" || detail === "dark") {
        setTheme(detail);
      } else {
        setTheme(readDocumentTheme());
      }
    };

    window.addEventListener(THEME_CHANGE_EVENT, handleSync);
    return () => window.removeEventListener(THEME_CHANGE_EVENT, handleSync);
  }, []);

  const handleToggle = () => {
    const nextTheme: ThemeMode = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = nextTheme;
    setTheme(nextTheme);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    } catch {
      // Storage may be unavailable in restricted contexts
    }
    window.dispatchEvent(
      new CustomEvent<ThemeMode>(THEME_CHANGE_EVENT, { detail: nextTheme })
    );
  };

  if (iconOnly) {
    if (!mounted) {
      return (
        <button
          type="button"
          className={className}
          aria-label="Chuyển đổi chế độ sáng hoặc tối"
          title="Chuyển đổi chế độ sáng hoặc tối"
        >
          <Sun size={16} aria-hidden="true" />
        </button>
      );
    }

    const isDark = theme === "dark";

    return (
      <button
        type="button"
        className={className}
        onClick={handleToggle}
        aria-pressed={isDark}
        aria-label={
          isDark
            ? "Đang bật chế độ tối — bấm để chuyển sang chế độ sáng"
            : "Đang bật chế độ sáng — bấm để chuyển sang chế độ tối"
        }
        title={isDark ? "Chuyển sang chế độ sáng" : "Chuyển sang chế độ tối"}
      >
        {isDark ? (
          <Moon size={16} aria-hidden="true" />
        ) : (
          <Sun size={16} aria-hidden="true" />
        )}
      </button>
    );
  }

  if (!mounted) {
    return (
      <Button
        variant="outline"
        size="sm"
        className={`theme-toggle-btn ${className}`.trim()}
        aria-label="Giao diện — chuyển đổi chế độ sáng hoặc tối"
        leftIcon={<Sun size={15} aria-hidden="true" />}
      >
        Giao diện
      </Button>
    );
  }

  const isDark = theme === "dark";

  return (
    <Button
      variant="outline"
      size="sm"
      className={`theme-toggle-btn ${className}`.trim()}
      onClick={handleToggle}
      aria-pressed={isDark}
      aria-label={
        isDark
          ? "Tối — bấm để chuyển sang chế độ sáng"
          : "Sáng — bấm để chuyển sang chế độ tối"
      }
      title={isDark ? "Chuyển sang chế độ sáng" : "Chuyển sang chế độ tối"}
      leftIcon={
        isDark ? (
          <Moon size={15} aria-hidden="true" />
        ) : (
          <Sun size={15} aria-hidden="true" />
        )
      }
    >
      {isDark ? "Tối" : "Sáng"}
    </Button>
  );
}
