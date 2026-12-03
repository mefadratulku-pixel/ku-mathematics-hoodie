"use client";

import React, { useEffect, useRef, useState } from "react";
import { ArrowDownRight, ZoomIn } from "lucide-react";
import { PRICING } from "@/lib/pricing";
import { MEDIA_ASSETS } from "@/lib/supabase";
import { ConceptEvolution } from "@/components/ConceptEvolution";
import { FrontGeometryBreakdown } from "@/components/FrontGeometryBreakdown";
import { SlotButton } from "@/components/SlotButton";

const GARMENT_VIEWS = [
  {
    side: "front" as const,
    figLabel: "Fig. 01 / Chest Elevation",
    title: "MATHEMATICS",
    subtitle: "Bone Cream Geometric Print",
    macroTag: "MAIN DESIGN // CHEST GEOMETRY",
    image: MEDIA_ASSETS.hoodieFront,
    plate: MEDIA_ASSETS.designFront,
    alt: "Mathematics Hoodie Front Elevation",
    plateAlt: "MATHEMATICS Front Main Design Artwork",
    origin: "50.6% 43.0%",
    restTilt: "lg:-rotate-4",
    offsetClass: "",
  },
  {
    side: "back" as const,
    figLabel: "Fig. 02 / Back Stamp",
    title: "FIND YOUR ROOTS",
    subtitle: "Perforated Crimson Stamp",
    macroTag: "MAIN DESIGN // KU 1999 STAMP",
    image: MEDIA_ASSETS.hoodieBack,
    plate: MEDIA_ASSETS.designBack,
    alt: "Mathematics Hoodie Back Elevation",
    plateAlt: "FIND YOUR ROOTS 1999 Khulna University Main Design Artwork",
    origin: "52.4% 46.0%",
    restTilt: "lg:rotate-4",
    offsetClass: "lg:translate-y-8",
  },
];

type GarmentItem = (typeof GARMENT_VIEWS)[number];

interface GarmentViewportProps {
  item: GarmentItem;
  zoomAmount: number; // 0 (full hoodie) -> 1 (1:1 main design)
  otherZoomed: boolean;
  pan: { x: number; y: number };
  statusLabel: string;
  onEnter?: () => void;
  onMove?: (e: React.MouseEvent<HTMLDivElement>) => void;
  onLeave?: () => void;
  onTap?: () => void;
  continuous?: boolean;
}

function GarmentViewport({
  item,
  zoomAmount,
  otherZoomed,
  pan,
  statusLabel,
  onEnter,
  onMove,
  onLeave,
  onTap,
  continuous = false,
}: GarmentViewportProps) {
  const z = Math.min(Math.max(zoomAmount, 0), 1);
  const hoodieScale = 1 + z * 1.85;
  const hoodieOpacity = 1 - z * 0.88;
  const plateOpacity = Math.max(0, (z - 0.25) / 0.75);
  const plateScale = 0.74 + z * 0.26;
  const isActive = z > 0.35;

  return (
    <div
      onMouseEnter={onEnter}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      onClick={onTap}
      className={`group relative flex flex-col items-center touch-manipulation lg:cursor-zoom-in ${
        continuous ? "" : "transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
      } ${item.offsetClass} ${
        otherZoomed ? "scale-[0.94] opacity-30" : "opacity-100"
      }`}
    >
      <div className="mb-2.5 flex w-full max-w-[500px] items-center justify-between border-b border-[#050609]/15 pb-2 text-[11px] font-bold tracking-[0.1em] text-[#050609]/65 uppercase">
        <span>{item.figLabel}</span>
        <span className="inline-flex items-center gap-1 text-[#f94137]">
          <ZoomIn className="h-3.5 w-3.5" />
          {statusLabel}
        </span>
      </div>

      {/* Scroll-Progress Indicator Bar for Mobile */}
      {continuous && (
        <div className="mb-2 h-[2px] w-full max-w-[500px] bg-[#050609]/10">
          <div
            className="h-full bg-[#f94137]"
            style={{ width: `${Math.round(z * 100)}%` }}
          />
        </div>
      )}

      <div
        className={`relative aspect-square w-full max-w-[520px] overflow-hidden ${
          continuous ? "" : "transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
        } ${isActive ? "rotate-0 shadow-[0_32px_70px_-15px_rgba(5,6,9,0.5)]" : item.restTilt}`}
        style={{
          backgroundColor: `rgba(5, 6, 9, ${Math.min(1, z * 1.15)})`,
        }}
      >
        {/* Subtle blueprint grid on dark zoomed stage */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            opacity: z * 0.22,
            backgroundImage:
              "linear-gradient(to right, rgba(232,217,200,0.2) 1px, transparent 1px), linear-gradient(to bottom, rgba(232,217,200,0.2) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />

        {/* Layer 1: Full Hoodie Mockup (Zooms into chest/back & dissolves) */}
        <img
          src={item.image}
          alt={item.alt}
          className={`h-full w-full object-contain drop-shadow-[0_24px_30px_rgba(5,6,9,0.26)] select-none will-change-transform ${
            continuous
              ? ""
              : "transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
          }`}
          style={{
            opacity: hoodieOpacity,
            transformOrigin: item.origin,
            transform: `translate3d(${pan.x}%, ${pan.y}%, 0) scale(${hoodieScale})`,
          }}
        />

        {/* Layer 2: User's Crisp 1:1 Original Main Design */}
        <div
          className={`pointer-events-none absolute inset-0 z-10 flex items-center justify-center p-6 sm:p-10 ${
            continuous
              ? ""
              : "transition-all duration-600 ease-[cubic-bezier(0.16,1,0.3,1)]"
          }`}
          style={{
            opacity: plateOpacity,
            transform: `translate3d(${pan.x * 1.15}%, ${pan.y * 1.15}%, 0) scale(${plateScale})`,
          }}
        >
          <img
            src={item.plate}
            alt={item.plateAlt}
            className="max-h-full w-full object-contain drop-shadow-[0_24px_45px_rgba(0,0,0,0.85)] select-none"
          />
        </div>

        {/* Crimson Studio Viewfinder Brackets & Label */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-3 z-20 sm:inset-4"
          style={{ opacity: Math.max(0, (z - 0.3) / 0.7) }}
        >
          <span className="absolute top-0 left-0 h-5 w-5 border-t-2 border-l-2 border-[#f94137]" />
          <span className="absolute top-0 right-0 h-5 w-5 border-t-2 border-r-2 border-[#f94137]" />
          <span className="absolute bottom-0 left-0 h-5 w-5 border-b-2 border-l-2 border-[#f94137]" />
          <span className="absolute right-0 bottom-0 h-5 w-5 border-r-2 border-b-2 border-[#f94137]" />

          <div className="absolute right-2 bottom-2 left-2 flex items-center justify-between gap-2 sm:right-3 sm:bottom-3 sm:left-3">
            <div className="bg-[#050609]/90 px-2.5 py-1 text-[10px] font-bold tracking-[0.08em] text-[#e8d9c8] uppercase backdrop-blur-xs">
              {item.macroTag}
            </div>
            <span className="bg-[#f94137] px-2 py-0.5 text-[10px] font-bold tracking-[0.06em] text-white uppercase">
              1:1 ARTWORK
            </span>
          </div>
        </div>
      </div>

      <div className="mt-3 flex w-full max-w-[500px] items-baseline justify-between">
        <h3 className="text-xl font-extrabold tracking-[-0.05em] uppercase sm:text-3xl">
          {item.title}
        </h3>
        <span
          className={`text-xs font-semibold ${
            item.side === "back" ? "text-[#f94137]" : "text-[#616161]"
          }`}
        >
          {item.subtitle}
        </span>
      </div>
    </div>
  );
}

/**
 * Mobile sticky scroll-driven card: shows the full hoodie on arrival,
 * then smoothly zooms & morphs into the 1:1 main design as the user scrolls.
 */
function MobileScrollGarment({ item }: { item: GarmentItem }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [scrollZoom, setScrollZoom] = useState(0);

  useEffect(() => {
    let rafId = 0;

    const update = () => {
      const el = trackRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const stickyTop = 76;
      const totalTravel = Math.max(rect.height - window.innerHeight * 0.72, 220);
      const raw = (stickyTop - rect.top) / totalTravel;
      const clamped = Math.min(Math.max(raw, 0), 1);

      // Hold full hoodie cleanly from 0..0.32, smoothly zoom 0.32..0.78, hold 1:1 design 0.78..1
      const z = Math.min(Math.max((clamped - 0.32) / 0.46, 0), 1);
      setScrollZoom(z);
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div ref={trackRef} className="relative h-[145svh]">
      <div className="sticky top-[76px] pt-2 pb-4">
        <GarmentViewport
          item={item}
          zoomAmount={scrollZoom}
          otherZoomed={false}
          pan={{ x: 0, y: 0 }}
          continuous
          statusLabel={
            scrollZoom > 0.55 ? "1:1 Main Design" : "Scroll to Zoom"
          }
        />
      </div>
    </div>
  );
}

export function HoodieStage() {
  const [focused, setFocused] = useState<"front" | "back" | null>(null);
  const [pan, setPan] = useState({ x: 0, y: 0 });

  const handleGarmentMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setPan({ x: nx * -3.5, y: ny * -3.5 });
  };

  const resetFocus = () => {
    setFocused(null);
    setPan({ x: 0, y: 0 });
  };

  return (
    <section
      id="showcase"
      className="relative bg-[#f4f1ea] py-14 text-[#050609] sm:py-24"
    >
      {/* Background Watermark & Grid clipped inside own wrapper so mobile sticky positioning works cleanly */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #050609 1px, transparent 1px), linear-gradient(to bottom, #050609 1px, transparent 1px)",
            backgroundSize: "96px 96px",
          }}
        />

        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-[24%] -translate-y-1/2 select-none"
        >
          <p className="whitespace-nowrap text-center text-[clamp(4.5rem,21vw,19rem)] leading-[0.82] font-extrabold tracking-[-0.07em] text-[#050609]/[0.05] uppercase">
            MATHEMATICS
          </p>
          <p className="mt-2 whitespace-nowrap text-center text-[clamp(4.5rem,21vw,19rem)] leading-[0.82] font-extrabold tracking-[-0.07em] text-[#f94137]/[0.07] uppercase">
            EST. 1999
          </p>
        </div>
      </div>

      <div className="relative z-10 mx-auto max-w-[1360px] px-4 sm:px-8">
        {/* Top Editorial Header */}
        <div className="flex flex-col justify-between gap-5 border-b border-[#050609]/15 pb-6 sm:pb-8 md:flex-row md:items-end">
          <div>
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#f94137]" />
              <span className="text-[11px] font-bold tracking-[0.1em] text-[#f94137] uppercase sm:text-xs">
                <span className="lg:hidden">
                  Single Drop · Scroll to Zoom Into Design
                </span>
                <span className="hidden lg:inline">
                  Single Drop · Hover Hoodie for Main Design
                </span>
              </span>
            </div>
            <h2 className="mt-2.5 text-[clamp(2.25rem,8vw,5.4rem)] leading-[0.92] font-bold tracking-[-0.06em] text-[#050609] uppercase">
              BUILT FOR THE{" "}
              <span className="text-[#f94137]">DISCIPLINE.</span>
            </h2>
          </div>

          <div className="flex items-center justify-between gap-4 md:justify-end">
            <div className="text-left md:text-right">
              <p className="text-[11px] font-bold tracking-[0.06em] text-[#616161] uppercase">
                Edition Price
              </p>
              <p className="text-2xl font-extrabold tracking-[-0.05em] text-[#050609] sm:text-3xl">
                {PRICING.unitPriceLabel}
              </p>
            </div>
            <SlotButton
              href="#order"
              label="Order Now"
              variant="dark"
              className="min-h-[46px]"
            />
          </div>
        </div>

        {/* MOBILE SCROLL-TRIGGERED CHOREOGRAPHY (< lg): Zero extra buttons, natural scroll zoom */}
        <div className="mt-8 space-y-6 lg:hidden">
          {GARMENT_VIEWS.map((item) => (
            <MobileScrollGarment key={item.side} item={item} />
          ))}
        </div>

        {/* DESKTOP BOLD ANGLED DUAL STAGE (>= lg) */}
        <div className="relative my-14 hidden items-center gap-8 lg:grid lg:grid-cols-12">
          {GARMENT_VIEWS.map((item) => {
            const isZoomed = focused === item.side;
            return (
              <div key={item.side} className="lg:col-span-6">
                <GarmentViewport
                  item={item}
                  zoomAmount={isZoomed ? 1 : 0}
                  otherZoomed={focused !== null && focused !== item.side}
                  pan={pan}
                  statusLabel={
                    isZoomed ? "Showing Main Design" : "Hover for Main Design"
                  }
                  onEnter={() => setFocused(item.side)}
                  onMove={handleGarmentMove}
                  onLeave={resetFocus}
                  onTap={() =>
                    setFocused((prev) =>
                      prev === item.side ? null : item.side
                    )
                  }
                />
              </div>
            );
          })}
        </div>

        {/* Interactive Front Geometry Breakdown (3 Basic Shapes -> 11 Letters) */}
        <FrontGeometryBreakdown />

        {/* Interactive Back Concept Evolution & Stamp Connection Lab */}
        <ConceptEvolution />

        {/* Bottom Spec Strip */}
        <div className="mt-10 grid grid-cols-2 gap-5 border-t border-[#050609]/15 pt-7 sm:mt-14 sm:grid-cols-4 sm:gap-6 sm:pt-8">
          <div>
            <p className="text-[11px] font-bold tracking-[0.08em] text-[#616161] uppercase">
              Fabric
            </p>
            <p className="mt-1 text-base font-bold tracking-[-0.04em] sm:text-lg">
              380 GSM Fleece
            </p>
          </div>
          <div>
            <p className="text-[11px] font-bold tracking-[0.08em] text-[#616161] uppercase">
              Silhouette
            </p>
            <p className="mt-1 text-base font-bold tracking-[-0.04em] sm:text-lg">
              Drop-Shoulder Fit
            </p>
          </div>
          <div>
            <p className="text-[11px] font-bold tracking-[0.08em] text-[#616161] uppercase">
              Zipper Options
            </p>
            <p className="mt-1 text-base font-bold tracking-[-0.04em] sm:text-lg">
              ৳699 / ৳749
            </p>
          </div>
          <div className="flex items-end justify-start sm:justify-end">
            <a
              href="#order"
              className="group inline-flex min-h-[44px] items-center gap-2 text-sm font-extrabold tracking-[-0.03em] text-[#f94137] uppercase touch-manipulation"
            >
              Proceed to Form
              <ArrowDownRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
