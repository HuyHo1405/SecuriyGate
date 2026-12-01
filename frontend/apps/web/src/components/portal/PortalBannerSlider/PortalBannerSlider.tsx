"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { PortalBannerSlide } from "../portal-data";
import styles from "./PortalBannerSlider.module.css";

export interface PortalBannerSliderProps {
  slides: ReadonlyArray<PortalBannerSlide>;
  /** Thời gian tự động chuyển ảnh (ms). Đặt 0 để tắt tự động chuyển. */
  autoPlayIntervalMs?: number;
}

export function PortalBannerSlider({
  slides,
  autoPlayIntervalMs = 5000,
}: PortalBannerSliderProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const slideCount = slides.length;
  const safeActiveIndex = slideCount > 0 ? activeIndex % slideCount : 0;

  useEffect(() => {
    if (slideCount <= 1 || autoPlayIntervalMs <= 0 || isPaused) {
      return;
    }
    if (
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const timer = window.setTimeout(() => {
      setActiveIndex((prev) => (prev + 1) % slideCount);
    }, autoPlayIntervalMs);

    return () => {
      window.clearTimeout(timer);
    };
  }, [safeActiveIndex, autoPlayIntervalMs, isPaused, slideCount]);

  if (slideCount === 0) return null;

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + slideCount) % slideCount);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % slideCount);
  };

  return (
    <section
      aria-label="Banner cổng thông tin"
      aria-roledescription="carousel"
      data-testid="portal-banner-slider"
      className={styles.bannerShell}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setIsPaused(false);
        }
      }}
    >
      <div className={styles.slideTrack}>
        {slides.map((slide, index) => {
          const isActive = index === safeActiveIndex;
          const layerClassName = isActive
            ? `${styles.slideLayer} ${styles.slideLayerActive}`
            : styles.slideLayer;

          const imageNode = (
            <Image
              src={slide.image}
              alt={slide.alt}
              fill
              sizes="(max-width: 1200px) 100vw, 1200px"
              priority
              unoptimized
              className={styles.bannerImage}
            />
          );

          return (
            <div
              key={slide.id}
              data-testid={`portal-banner-slide-${index}`}
              data-active={isActive ? "true" : "false"}
              aria-hidden={!isActive}
              className={layerClassName}
            >
              {slide.href ? (
                <Link
                  href={slide.href}
                  tabIndex={isActive ? 0 : -1}
                  className={styles.slideLink}
                >
                  {imageNode}
                </Link>
              ) : (
                imageNode
              )}
            </div>
          );
        })}
      </div>

      {slideCount > 1 ? (
        <>
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Slide trước"
            className={`${styles.arrowBtn} ${styles.arrowPrev}`}
          >
            <ChevronLeft size={18} aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={handleNext}
            aria-label="Slide tiếp theo"
            className={`${styles.arrowBtn} ${styles.arrowNext}`}
          >
            <ChevronRight size={18} aria-hidden="true" />
          </button>

          <div
            className={styles.dots}
            role="group"
            aria-label="Chọn banner hiển thị"
          >
            {slides.map((slide, index) => {
              const isActive = index === safeActiveIndex;
              return (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => setActiveIndex(index)}
                  aria-label={`Chuyển tới banner ${index + 1}`}
                  aria-current={isActive ? "true" : undefined}
                  className={
                    isActive ? `${styles.dotBtn} ${styles.dotBtnActive}` : styles.dotBtn
                  }
                />
              );
            })}
          </div>
        </>
      ) : null}
    </section>
  );
}
