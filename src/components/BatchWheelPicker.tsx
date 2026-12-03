"use client";

import React, { useEffect, useRef, useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

export const BATCH_OPTIONS: string[] = [
  "'99",
  ...Array.from({ length: 27 }, (_, i) => `'${String(i).padStart(2, "0")}`),
];

const ITEM_HEIGHT = 48;

interface BatchWheelPickerProps {
  value: string;
  onChange: (batch: string) => void;
}

/**
 * iOS-timer-style 3D cylindrical scroll wheel for KU Mathematics batches ('99 to '26).
 * Uses native scroll-snap + data-lenis-prevent for buttery mouse-wheel and touch flicking.
 */
export function BatchWheelPicker({ value, onChange }: BatchWheelPickerProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const initialIndex = Math.max(0, BATCH_OPTIONS.indexOf(value));
  const [scrollPos, setScrollPos] = useState(initialIndex * ITEM_HEIGHT);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const hasMountedRef = useRef(false);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const idx = BATCH_OPTIONS.indexOf(value);
    if (idx < 0) return;

    const targetTop = idx * ITEM_HEIGHT;
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      el.scrollTop = targetTop;
      setScrollPos(targetTop);
      return;
    }

    if (Math.abs(el.scrollTop - targetTop) > ITEM_HEIGHT / 2) {
      el.scrollTo({ top: targetTop, behavior: "smooth" });
      setScrollPos(targetTop);
    }
  }, [value]);

  const snapToIndex = (idx: number) => {
    const clamped = Math.max(0, Math.min(BATCH_OPTIONS.length - 1, idx));
    const el = scrollerRef.current;
    if (el) {
      el.scrollTo({ top: clamped * ITEM_HEIGHT, behavior: "smooth" });
    }
    onChange(BATCH_OPTIONS[clamped]);
  };

  const handleScroll = () => {
    const el = scrollerRef.current;
    if (!el) return;
    const top = el.scrollTop;
    setScrollPos(top);

    const nearest = Math.max(
      0,
      Math.min(BATCH_OPTIONS.length - 1, Math.round(top / ITEM_HEIGHT))
    );
    if (BATCH_OPTIONS[nearest] !== value) {
      onChange(BATCH_OPTIONS[nearest]);
    }

    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      const finalIdx = Math.max(
        0,
        Math.min(
          BATCH_OPTIONS.length - 1,
          Math.round(el.scrollTop / ITEM_HEIGHT)
        )
      );
      if (Math.abs(el.scrollTop - finalIdx * ITEM_HEIGHT) > 1) {
        el.scrollTo({ top: finalIdx * ITEM_HEIGHT, behavior: "smooth" });
      }
    }, 90);
  };

  const currentIdx = Math.max(
    0,
    Math.min(BATCH_OPTIONS.length - 1, Math.round(scrollPos / ITEM_HEIGHT))
  );

  return (
    <div className="flex h-full flex-col justify-between">
      <div className="mb-1.5 flex items-center justify-between">
        <span className="text-xs font-semibold text-[#e8d9c8]/75">
          Batch (&apos;99 to &apos;26)
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => snapToIndex(currentIdx - 1)}
            disabled={currentIdx <= 0}
            aria-label="Previous batch"
            className="flex h-6 w-6 items-center justify-center rounded-md border border-[#e8d9c8]/15 bg-[#050609] text-[#e8d9c8]/75 touch-manipulation hover:border-[#f94137] hover:text-[#f94137] disabled:opacity-25"
          >
            <ChevronUp className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => snapToIndex(currentIdx + 1)}
            disabled={currentIdx >= BATCH_OPTIONS.length - 1}
            aria-label="Next batch"
            className="flex h-6 w-6 items-center justify-center rounded-md border border-[#e8d9c8]/15 bg-[#050609] text-[#e8d9c8]/75 touch-manipulation hover:border-[#f94137] hover:text-[#f94137] disabled:opacity-25"
          >
            <ChevronDown className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* 3D Timer Drum Viewport (3 visible slots of 48px = 144px) */}
      <div className="relative h-[144px] overflow-hidden rounded-xl border border-[#e8d9c8]/15 bg-[#050609] select-none">
        {/* Center Crimson Selection Lens */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-2 top-1/2 z-10 h-[48px] -translate-y-1/2 rounded-lg border border-[#f94137]/65 bg-[#f94137]/[0.09]"
        >
          <span className="absolute top-1/2 right-3 -translate-y-1/2 text-[10px] font-bold tracking-[0.08em] text-[#f94137] uppercase">
            BATCH
          </span>
        </div>

        {/* Top & Bottom Cylindrical Fade Masks */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-20 h-11 bg-gradient-to-b from-[#050609] to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-11 bg-gradient-to-t from-[#050609] to-transparent"
        />

        {/* Scrollable Snap Drum */}
        <div
          ref={scrollerRef}
          data-lenis-prevent
          onScroll={handleScroll}
          role="listbox"
          aria-label="Select Mathematics Batch"
          className="no-scrollbar h-full snap-y snap-mandatory overflow-y-auto px-3 py-[48px] touch-pan-y"
          style={{ perspective: "600px" }}
        >
          {BATCH_OPTIONS.map((b, i) => {
            const centerPos = scrollPos / ITEM_HEIGHT;
            const offset = i - centerPos;
            const absOff = Math.abs(offset);
            const opacity = Math.max(0.18, 1 - absOff * 0.44);
            const scale = Math.max(0.78, 1 - absOff * 0.14);
            const rotateX = Math.max(-52, Math.min(52, offset * -24));
            const isSelected = i === currentIdx;

            return (
              <button
                key={b}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => snapToIndex(i)}
                style={{
                  height: `${ITEM_HEIGHT}px`,
                  opacity,
                  transform: `rotateX(${rotateX}deg) scale(${scale})`,
                }}
                className={`flex w-full snap-center items-center justify-start pl-3 text-left font-extrabold tracking-[-0.03em] transition-colors ${
                  isSelected
                    ? "text-xl text-white"
                    : "text-lg text-[#e8d9c8]/70 hover:text-white"
                }`}
              >
                <span>Math {b}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
