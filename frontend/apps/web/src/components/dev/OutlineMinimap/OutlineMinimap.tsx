"use client";

import React, { useEffect, useRef, useState } from "react";

export type OutlineMinimapLevel = 1 | 2 | 3;

export interface OutlineMinimapItem {
  id: string;
  label: string;
  level: OutlineMinimapLevel;
  badge?: string;
  meta?: string;
}

export interface OutlineMinimapProps {
  items: readonly OutlineMinimapItem[];
  activeId?: string;
  onSelect: (item: OutlineMinimapItem) => void;
  placement?: "fixed" | "inline";
  ariaLabel?: string;
  className?: string;
}

const CLOSE_DELAY_MS = 120;

function scrollContainerToChild(
  container: HTMLElement | null,
  child: HTMLElement | null
) {
  if (!container || !child) return;
  if (container.scrollHeight <= container.clientHeight) return;

  const childRect = child.getBoundingClientRect();
  const containerRect = container.getBoundingClientRect();
  const relTop = childRect.top - containerRect.top + container.scrollTop;
  const relBottom = relTop + childRect.height;

  if (relTop < container.scrollTop) {
    container.scrollTo({ top: relTop, behavior: "smooth" });
  } else if (relBottom > container.scrollTop + container.clientHeight) {
    container.scrollTo({
      top: relBottom - container.clientHeight,
      behavior: "smooth",
    });
  }
}

/**
 * Minimal right-edge line-indicator TOC that expands into a single unified
 * tooltip panel on hover or focus so users can see and jump across all items.
 */
export function OutlineMinimap({
  items,
  activeId,
  onSelect,
  placement = "fixed",
  ariaLabel = "Mục lục điều hướng nhanh",
  className = "",
}: OutlineMinimapProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const panelListRef = useRef<HTMLDivElement | null>(null);
  const barRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const panelItemRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [isOpen, setIsOpen] = useState(false);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const clearCloseTimer = () => {
    if (closeTimerRef.current !== null) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearCloseTimer();
  }, []);

  useEffect(() => {
    scrollContainerToChild(
      trackRef.current,
      activeId ? barRefs.current[activeId] ?? null : null
    );
    if (isOpen) {
      scrollContainerToChild(
        panelListRef.current,
        activeId ? panelItemRefs.current[activeId] ?? null : null
      );
    }
  }, [activeId, items, isOpen]);

  if (items.length === 0) return null;

  const openMinimap = () => {
    clearCloseTimer();
    setIsOpen(true);
  };

  const scheduleClose = () => {
    clearCloseTimer();
    closeTimerRef.current = setTimeout(() => {
      setIsOpen(false);
      setHoveredId(null);
      closeTimerRef.current = null;
    }, CLOSE_DELAY_MS);
  };

  const closeImmediately = () => {
    clearCloseTimer();
    setIsOpen(false);
    setHoveredId(null);
  };

  const handleListKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number,
    refMap: Record<string, HTMLButtonElement | null>
  ) => {
    let targetIndex: number | null = null;
    if (event.key === "ArrowDown") {
      targetIndex = Math.min(index + 1, items.length - 1);
    } else if (event.key === "ArrowUp") {
      targetIndex = Math.max(index - 1, 0);
    } else if (event.key === "Home") {
      targetIndex = 0;
    } else if (event.key === "End") {
      targetIndex = items.length - 1;
    }

    if (targetIndex !== null) {
      event.preventDefault();
      const targetItem = items[targetIndex];
      const targetBtn = targetItem ? refMap[targetItem.id] : null;
      targetBtn?.focus();
    }
  };

  return (
    <nav
      className={`outline-minimap outline-minimap--${placement} ${
        isOpen ? "outline-minimap--open" : ""
      } ${className}`.trim()}
      aria-label={ariaLabel}
      onMouseEnter={openMinimap}
      onMouseLeave={scheduleClose}
      onFocus={openMinimap}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          closeImmediately();
        }
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          closeImmediately();
        }
      }}
    >
      <div ref={trackRef} className="outline-minimap-track" role="list">
        {items.map((item, index) => {
          const isActive = item.id === activeId;
          const isHovered = item.id === hoveredId;
          return (
            <div key={item.id} role="listitem" className="outline-minimap-row">
              <button
                ref={(el) => {
                  barRefs.current[item.id] = el;
                }}
                type="button"
                className={`outline-minimap-item outline-minimap-item--l${item.level} ${
                  isActive ? "outline-minimap-item--active" : ""
                } ${isHovered ? "outline-minimap-item--hovered" : ""}`.trim()}
                aria-label={item.label}
                aria-current={isActive ? "location" : undefined}
                onClick={() => onSelect(item)}
                onMouseEnter={() => setHoveredId(item.id)}
                onMouseLeave={() =>
                  setHoveredId((prev) => (prev === item.id ? null : prev))
                }
                onKeyDown={(e) =>
                  handleListKeyDown(e, index, barRefs.current)
                }
              >
                <span className="outline-minimap-bar" aria-hidden="true" />
              </button>
            </div>
          );
        })}
      </div>

      {isOpen && (
        <div className="outline-minimap-popover-wrap">
          <div
            className="outline-minimap-popover"
            role="region"
            aria-label={ariaLabel}
          >
            <div className="outline-minimap-popover-header">
              <span className="outline-minimap-popover-title">
                {ariaLabel}
              </span>
              <span className="outline-minimap-popover-count">
                {items.length} mục
              </span>
            </div>

            <div
              ref={panelListRef}
              className="outline-minimap-popover-list"
              role="list"
            >
              {items.map((item, index) => {
                const isActive = item.id === activeId;
                const isHovered = item.id === hoveredId;
                return (
                  <div key={item.id} role="listitem">
                    <button
                      ref={(el) => {
                        panelItemRefs.current[item.id] = el;
                      }}
                      type="button"
                      className={`outline-minimap-popover-item outline-minimap-popover-item--l${item.level} ${
                        isActive ? "outline-minimap-popover-item--active" : ""
                      } ${
                        isHovered
                          ? "outline-minimap-popover-item--hovered"
                          : ""
                      }`.trim()}
                      aria-current={isActive ? "location" : undefined}
                      onClick={() => onSelect(item)}
                      onMouseEnter={() => setHoveredId(item.id)}
                      onMouseLeave={() =>
                        setHoveredId((prev) => (prev === item.id ? null : prev))
                      }
                      onKeyDown={(e) =>
                        handleListKeyDown(e, index, panelItemRefs.current)
                      }
                    >
                      <span className="outline-minimap-popover-item-main">
                        {item.level === 1 && item.badge && (
                          <span className="outline-minimap-popover-badge">
                            {item.badge}
                          </span>
                        )}
                        <span className="outline-minimap-popover-label">
                          {item.label}
                        </span>
                      </span>
                      {item.meta && (
                        <span className="outline-minimap-popover-meta">
                          {item.meta}
                        </span>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
