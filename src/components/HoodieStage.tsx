"use client";

import React, { useEffect, useRef, useState } from "react";
import { ArrowDownRight, ZoomIn } from "lucide-react";
import {
  HOODIE_EDITIONS,
  HoodieEdition,
  PRICING,
  getEditionPrice,
} from "@/lib/pricing";
import { MEDIA_ASSETS } from "@/lib/supabase";
import { ConceptEvolution } from "@/components/ConceptEvolution";
import { FrontGeometryBreakdown } from "@/components/FrontGeometryBreakdown";
import { SlotButton } from "@/components/SlotButton";

interface GarmentItem {
  side: "front" | "back";
  figLabel: string;
  title: string;
  subtitle: string;
  macroTag: string;
  image: string;
  plate: string;
  alt: string;
  plateAlt: string;
  origin: string;
  restTilt: string;
  offsetClass: string;
  isStudioCard?: boolean;
}

const EDITION_THUMBS: Record<HoodieEdition, string> = {
  red_without_zipper: MEDIA_ASSETS.variantRedPullover,
  red_with_zipper: MEDIA_ASSETS.variantRedZipper,
  purple_leon: MEDIA_ASSETS.variantPurpleLeon,
};

function getGarmentViews(variant: HoodieEdition): GarmentItem[] {
  if (variant === "purple_leon") {
    return [
      {
        side: "front",
        figLabel: "Fig. 01 / Front (Purple Leon)",
        title: "MATHEMATICS",
        subtitle: `Purple Leon Version · ৳${PRICING.purpleLeon}`,
        macroTag: "MAIN DESIGN // PURPLE INTEGRAL PILL",
        image: MEDIA_ASSETS.purpleFront,
        plate: MEDIA_ASSETS.purpleDesignFront,
        alt: "Purple Leon Version Mathematics Hoodie Front",
        plateAlt: "Purple Leon Mathematics We Are Always Together Badge",
        origin: "50.5% 47.0%",
        restTilt: "lg:-rotate-4",
        offsetClass: "",
        isStudioCard: true,
      },
      {
        side: "back",
        figLabel: "Fig. 02 / Back (Purple Leon)",
        title: "KHULNA UNIVERSITY",
        subtitle: "Arched Cream Print",
        macroTag: "BACK PRINT // KHULNA UNIVERSITY",
        image: MEDIA_ASSETS.purpleBack,
        plate: MEDIA_ASSETS.purpleDesignBack,
        alt: "Purple Leon Version Khulna University Hoodie Back",
        plateAlt: "Khulna University Arched Back Typography",
        origin: "50.0% 42.0%",
        restTilt: "lg:rotate-4",
        offsetClass: "lg:translate-y-8",
        isStudioCard: true,
      },
    ];
  }

  const isZipper = variant === "red_with_zipper";
  return [
    {
      side: "front",
      figLabel: isZipper
        ? "Fig. 01 / Front (Red With Zipper)"
        : "Fig. 01 / Front (Red No Zipper)",
      title: "MATHEMATICS",
      subtitle: isZipper
        ? `Full Metal Zipper · ৳${PRICING.withZipper}`
        : `Pullover Cut · ৳${PRICING.withoutZipper}`,
      macroTag: "MAIN DESIGN // CHEST GEOMETRY",
      image: isZipper
        ? MEDIA_ASSETS.hoodieFrontZipper
        : MEDIA_ASSETS.hoodieFront,
      plate: MEDIA_ASSETS.designFront,
      alt: isZipper
        ? "Red Mathematics Hoodie Front Elevation With Zipper"
        : "Red Mathematics Hoodie Front Elevation",
      plateAlt: "MATHEMATICS Front Main Design Artwork",
      origin: isZipper ? "50.5% 44.5%" : "50.6% 43.0%",
      restTilt: "lg:-rotate-4",
      offsetClass: "",
    },
    {
      side: "back",
      figLabel: "Fig. 02 / Back Stamp (Red Edition)",
      title: "FIND YOUR ROOTS",
      subtitle: "Perforated Crimson Stamp",
      macroTag: "MAIN DESIGN // KU 1999 STAMP",
      image: MEDIA_ASSETS.hoodieBack,
      plate: MEDIA_ASSETS.designBack,
      alt: "Red Mathematics Hoodie Back Elevation",
      plateAlt: "FIND YOUR ROOTS 1999 Khulna University Main Design Artwork",
      origin: "52.4% 46.0%",
      restTilt: "lg:rotate-4",
      offsetClass: "lg:translate-y-8",
    },
  ];
}

interface GarmentViewportProps {
  item: GarmentItem;
  zoomAmount: number;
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
        continuous
          ? ""
          : "transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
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
          continuous
            ? ""
            : "transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
        } ${isActive ? "rotate-0 shadow-[0_32px_70px_-15px_rgba(5,6,9,0.5)]" : item.restTilt}`}
        style={{
          backgroundColor: `rgba(5, 6, 9, ${Math.min(1, z * 1.15)})`,
        }}
      >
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

        <img
          src={item.image}
          alt={item.alt}
          loading="lazy"
          decoding="async"
          className={`h-full w-full select-none will-change-transform ${
            item.isStudioCard
              ? "rounded-2xl object-cover shadow-[0_24px_38px_rgba(5,6,9,0.28)]"
              : "object-contain drop-shadow-[0_24px_30px_rgba(5,6,9,0.26)]"
          } ${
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
            loading="lazy"
            decoding="async"
            className="max-h-full w-full object-contain drop-shadow-[0_24px_45px_rgba(0,0,0,0.85)] select-none"
          />
        </div>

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

interface HoodieStageProps {
  onOrderNow?: (edition?: HoodieEdition) => void;
  onTrackOrder?: () => void;
}

export function HoodieStage({ onOrderNow, onTrackOrder }: HoodieStageProps) {
  const [variant, setVariant] = useState<HoodieEdition>("red_without_zipper");
  const [focused, setFocused] = useState<"front" | "back" | null>(null);
  const [pan, setPan] = useState({ x: 0, y: 0 });

  const views = getGarmentViews(variant);
  const activePrice = getEditionPrice(variant);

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
        {/* Top Editorial Header + Variant Toggle (No Zipper / With Zipper) */}
        <div className="flex flex-col justify-between gap-5 border-b border-[#050609]/15 pb-6 sm:pb-8 lg:flex-row lg:items-end">
          <div>
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#f94137]" />
              <span className="text-[11px] font-bold tracking-[0.1em] text-[#f94137] uppercase sm:text-xs">
                <span className="lg:hidden">
                  3 Editions · Scroll to Zoom Into Design
                </span>
                <span className="hidden lg:inline">
                  3 Editions · Hover Hoodie for Main Design
                </span>
              </span>
            </div>
            <h2 className="mt-2.5 text-[clamp(2.25rem,8vw,5.4rem)] leading-[0.92] font-bold tracking-[-0.06em] text-[#050609] uppercase">
              BUILT FOR THE{" "}
              <span className="text-[#f94137]">DISCIPLINE.</span>
            </h2>
          </div>

          <div className="flex flex-col gap-3 sm:items-end">
            {/* 3-Edition Visual Preview Switcher */}
            <div className="grid grid-cols-3 gap-1.5 rounded-2xl border border-[#050609]/15 bg-[#eae6dc] p-1">
              {HOODIE_EDITIONS.map((ed) => {
                const active = variant === ed.id;
                return (
                  <button
                    key={ed.id}
                    type="button"
                    onClick={() => setVariant(ed.id)}
                    className={`flex min-h-[48px] items-center gap-2 rounded-xl px-2.5 py-1.5 text-left touch-manipulation transition-all sm:px-3 ${
                      active
                        ? "bg-[#050609] text-[#e8d9c8] shadow-xs"
                        : "text-[#050609]/75 hover:text-[#050609]"
                    }`}
                  >
                    <img
                      src={EDITION_THUMBS[ed.id]}
                      alt=""
                      className="hidden h-8 w-8 shrink-0 rounded-lg object-cover sm:block"
                    />
                    <div className="min-w-0 leading-tight">
                      <span className="block truncate text-[11px] font-extrabold sm:text-xs">
                        {ed.shortLabel}
                      </span>
                      <span
                        className={`block text-[10px] font-bold ${
                          active ? "text-[#f94137]" : "text-[#050609]/55"
                        }`}
                      >
                        ৳{ed.price}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-4 sm:justify-end">
              <div className="text-left sm:text-right">
                <p className="text-[11px] font-bold tracking-[0.06em] text-[#616161] uppercase">
                  Selected Price
                </p>
                <p className="text-2xl font-extrabold tracking-[-0.05em] text-[#050609] sm:text-3xl">
                  ৳{activePrice}
                </p>
              </div>
              <SlotButton
                href={onOrderNow ? undefined : "#order"}
                onClick={onOrderNow ? () => onOrderNow(variant) : undefined}
                label="Order Now"
                variant="dark"
                className="min-h-[46px]"
              />
            </div>
          </div>
        </div>

        {/* MOBILE SCROLL-TRIGGERED CHOREOGRAPHY (< lg) */}
        <div className="mt-8 space-y-6 lg:hidden">
          {views.map((item) => (
            <MobileScrollGarment key={`${variant}-${item.side}`} item={item} />
          ))}
        </div>

        {/* DESKTOP BOLD ANGLED DUAL STAGE (>= lg) */}
        <div className="relative my-14 hidden items-center gap-8 lg:grid lg:grid-cols-12">
          {views.map((item) => {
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

        {/* Interactive Front Geometry Breakdown */}
        <FrontGeometryBreakdown />

        {/* Interactive Back Concept Evolution */}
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
              Variants
            </p>
            <p className="mt-1 text-base font-bold tracking-[-0.04em] sm:text-lg">
              ৳699 / ৳749
            </p>
          </div>
          <div className="flex flex-wrap items-end justify-start gap-4 sm:justify-end">
            {onTrackOrder && (
              <button
                type="button"
                onClick={onTrackOrder}
                className="inline-flex min-h-[44px] items-center text-sm font-extrabold tracking-[-0.03em] text-[#050609]/75 uppercase underline decoration-[#050609]/25 underline-offset-4 touch-manipulation transition-colors hover:text-[#f94137]"
              >
                Track Order
              </button>
            )}
            <button
              type="button"
              onClick={onOrderNow ? () => onOrderNow(variant) : undefined}
              className="group inline-flex min-h-[44px] items-center gap-2 text-sm font-extrabold tracking-[-0.03em] text-[#f94137] uppercase touch-manipulation"
            >
              Order Now
              <ArrowDownRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
