"use client";

import React, { useEffect, useState } from "react";
import { MEDIA_ASSETS } from "@/lib/supabase";

const CRAFT_TABS = [
  {
    id: "01",
    label: "Chest Geometry",
    title: "MATHEMATICS",
    summary:
      "Custom-constructed geometric sans letterforms across the chest. Sharp triangular A's, segmented E/S bars, and warm bone-cream ink on pitch black.",
    image: MEDIA_ASSETS.hoodieFront,
    specs: [
      "High-density puff + DTF ink",
      "Warm bone-cream (#e8d9c8) print",
      "Crack-resistant wash cure",
      "Centered 11-inch chest span",
    ],
  },
  {
    id: "02",
    label: "1999 Postage Stamp",
    title: "FIND YOUR ROOTS",
    summary:
      "Crimson perforated stamp graphic on the back featuring a halftone dithered 1999 numeral and the Khulna University Mathematics Discipline Sigma seal.",
    image: MEDIA_ASSETS.hoodieBack,
    specs: [
      "Perforated stamp edge detailing",
      "Halftone dithered 1999 texture",
      "Sigma + Infinity (∞ / 99) seal",
      "Crisp multi-pass screen/DTF",
    ],
  },
  {
    id: "03",
    label: "380 GSM Fleece",
    title: "HEAVYWEIGHT",
    summary:
      "Cut from 380 GSM brushed cotton-rich fleece that holds a structured boxy silhouette without sagging after repeated campus and winter wear.",
    image: MEDIA_ASSETS.hoodieFront,
    specs: [
      "380 GSM combed cotton fleece",
      "Pre-shrunk enzyme wash",
      "Double-lined structured hood",
      "Heavy ribbed cuffs & hem",
    ],
  },
  {
    id: "04",
    label: "Drop-Shoulder Fit",
    title: "BATCH '23 CUT",
    summary:
      "Relaxed drop-shoulder pattern engineered for layering over tees or shirts, finished with tonal braided drawcords and a deep kangaroo pocket.",
    image: MEDIA_ASSETS.hoodieBack,
    specs: [
      "Relaxed drop-shoulder drape",
      "Reinforced kangaroo pocket",
      "Tonal matte metal aglets",
      "Unisex S through XXL sizing",
    ],
  },
];

export function CraftTabs() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const intervalMs = 50;
    const durationMs = 5500;
    const step = (intervalMs / durationMs) * 100;

    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev + step >= 100) {
          setActiveIndex((idx) => (idx + 1) % CRAFT_TABS.length);
          return 0;
        }
        return prev + step;
      });
    }, intervalMs);

    return () => clearInterval(timer);
  }, []);

  const current = CRAFT_TABS[activeIndex];

  const handleSelect = (index: number) => {
    setActiveIndex(index);
    setProgress(0);
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left: Tab selector + summary */}
      <div className="flex flex-col justify-between rounded-3xl bg-[#f9f9f9] p-7 lg:col-span-4 lg:p-9">
        <div className="space-y-1">
          <p className="mb-4 text-xs font-semibold tracking-[0.06em] text-[#616161] uppercase">
            Anatomy of Math 23
          </p>
          {CRAFT_TABS.map((tab, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleSelect(idx)}
                className={`flex w-full items-center justify-between border-b border-[#262a2d]/10 py-3.5 text-left transition-colors ${
                  isActive
                    ? "text-[#f94137]"
                    : "text-[#262a2d]/70 hover:text-[#262a2d]"
                }`}
              >
                <span className="text-lg font-semibold tracking-[-0.04em]">
                  {tab.label}
                </span>
                <span className="text-xs font-bold tracking-normal">
                  .{tab.id}
                </span>
              </button>
            );
          })}
        </div>

        <p className="mt-8 text-sm leading-[1.55] tracking-[-0.02em] text-[#616161]">
          {current.summary}
        </p>
      </div>

      {/* Center: Studio visual card with bottom red progress bar */}
      <div className="relative flex min-h-[380px] flex-col justify-between overflow-hidden rounded-3xl bg-[#f2f2f2] p-6 lg:col-span-5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold tracking-[0.04em] text-[#616161] uppercase">
            Detail Focus
          </span>
          <span className="text-xs font-bold text-[#f94137]">
            .{current.id} / 04
          </span>
        </div>

        <div className="relative my-4 flex flex-1 items-center justify-center">
          <img
            src={current.image}
            alt={current.label}
            className="max-h-[300px] w-auto object-contain transition-transform duration-700 ease-out hover:scale-105"
          />
        </div>

        <div className="flex items-end justify-between">
          <h3 className="text-3xl font-bold tracking-[-0.06em] text-[#262a2d] uppercase sm:text-4xl">
            {current.title}
          </h3>
        </div>

        {/* Bottom progress bar */}
        <div className="absolute right-0 bottom-0 left-0 h-1 bg-[#262a2d]/10">
          <div
            className="h-full bg-[#f94137] transition-[width] duration-75 ease-linear"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Right: Specs checklist + oversized index */}
      <div className="flex flex-col justify-between rounded-3xl bg-[#f9f9f9] p-7 lg:col-span-3 lg:p-9">
        <div>
          <p className="mb-5 text-xs font-semibold tracking-[0.06em] text-[#616161] uppercase">
            Specifications
          </p>
          <ul className="space-y-3.5">
            {current.specs.map((spec) => (
              <li
                key={spec}
                className="flex items-start gap-2.5 text-sm font-medium tracking-[-0.02em] text-[#262a2d]"
              >
                <span className="mt-0.5 text-base leading-none font-bold text-[#f94137]">
                  +
                </span>
                <span>{spec}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-8 flex items-end justify-between border-t border-[#262a2d]/10 pt-5">
          <span className="text-xs font-semibold tracking-[0.04em] text-[#616161] uppercase">
            Index
          </span>
          <span className="text-5xl leading-none font-bold tracking-[-0.06em] text-[#262a2d]/15">
            .{current.id}
          </span>
        </div>
      </div>
    </div>
  );
}
