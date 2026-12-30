"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import type { ProductImage } from "@/lib/shopify/types";
import { ProductSwatch } from "./ProductSwatch";

/** Minimum horizontal swipe distance (px) before it counts as a page turn, not a tap. */
const SWIPE_THRESHOLD = 40;

/**
 * Full-screen photo viewer opened from the gallery's main image. Supports
 * swipe (touch), the on-screen arrows, and Escape/Arrow keys — all three
 * need to work since this is used on phones as much as desktop.
 */
export function ProductLightbox({
  images,
  startIndex,
  onClose,
}: {
  images: ProductImage[];
  startIndex: number;
  onClose: () => void;
}) {
  const [index, setIndex] = useState(startIndex);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  const goPrev = useCallback(() => setIndex((i) => (i - 1 + images.length) % images.length), [images.length]);
  const goNext = useCallback(() => setIndex((i) => (i + 1) % images.length), [images.length]);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowLeft") goPrev();
      else if (e.key === "ArrowRight") goNext();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose, goPrev, goNext]);

  const image = images[index];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${image.alt} — full screen`}
      className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center"
      onClick={onClose}
      onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchStartX !== null) {
          const dx = e.changedTouches[0].clientX - touchStartX;
          if (Math.abs(dx) > SWIPE_THRESHOLD) {
            if (dx > 0) goPrev();
            else goNext();
          }
        }
        setTouchStartX(null);
      }}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close"
        className="absolute top-3 right-3 md:top-5 md:right-5 text-paper text-3xl leading-none p-3"
      >
        ×
      </button>

      {images.length > 1 && (
        <>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              goPrev();
            }}
            aria-label="Previous image"
            className="absolute left-1 md:left-4 top-1/2 -translate-y-1/2 text-paper text-4xl p-3"
          >
            ‹
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              goNext();
            }}
            aria-label="Next image"
            className="absolute right-1 md:right-4 top-1/2 -translate-y-1/2 text-paper text-4xl p-3"
          >
            ›
          </button>
        </>
      )}

      <div
        className="relative w-full h-full max-w-4xl max-h-[85vh] m-6"
        onClick={(e) => e.stopPropagation()}
      >
        {image.url ? (
          <Image
            src={image.url}
            alt={image.alt}
            fill
            sizes="100vw"
            className="object-contain"
            priority
          />
        ) : (
          <ProductSwatch image={image} className="w-full h-full" showLabel={false} sizes="100vw" priority />
        )}
      </div>

      {images.length > 1 && (
        <p className="absolute bottom-4 left-1/2 -translate-x-1/2 text-paper/80 text-sm">
          {index + 1} / {images.length}
        </p>
      )}
    </div>
  );
}
