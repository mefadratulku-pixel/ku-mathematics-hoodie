"use client";

import React, { useEffect, useState } from "react";
import { Pause, Play, Sparkles } from "lucide-react";
import { MEDIA_ASSETS } from "@/lib/supabase";

const STAGES = [
  {
    id: 0,
    code: "01",
    tab: "Human",
    title: "01 / Human Form",
    copy: "We start as individuals standing apart from the laws of nature.",
    image: MEDIA_ASSETS.stage1,
    alt: "Stage 1: Human silhouette",
  },
  {
    id: 1,
    code: "02",
    tab: "Dissolve",
    title: "02 / Dissolve Into Nature",
    copy: "Nature runs on mathematics. Rigid boundaries melt into organic rhythm.",
    image: MEDIA_ASSETS.stage2,
    alt: "Stage 2: Organic resonance",
  },
  {
    id: 2,
    code: "03",
    tab: "Waveform",
    title: "03 / Mathematical Signal",
    copy: "What remains is pure waveform signal, our true mathematical root.",
    image: MEDIA_ASSETS.stage3,
    alt: "Stage 3: Pure mathematical waveform",
  },
  {
    id: 3,
    code: "04",
    tab: "In Stamp",
    title: "04 / Locked Inside the Stamp",
    copy: "Stage 03 becomes the black pattern beside 1999 on the back. Find your roots.",
    image: MEDIA_ASSETS.stage3,
    alt: "Stage 3 embedded inside the 1999 stamp",
  },
] as const;

export function ConceptEvolution() {
  const [activeStep, setActiveStep] = useState<number>(3);
  const [autoPlay, setAutoPlay] = useState<boolean>(true);
  const [xrayPattern, setXrayPattern] = useState<boolean>(false);

  useEffect(() => {
    if (!autoPlay) return;
    const timer = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % STAGES.length);
    }, 3200);
    return () => clearInterval(timer);
  }, [autoPlay]);

  const current = STAGES[activeStep];
  const isConnected = activeStep >= 2;

  const selectStep = (idx: number) => {
    setAutoPlay(false);
    setActiveStep(idx);
  };

  return (
    <div className="mt-8 rounded-3xl bg-[#050609] p-5 text-[#e8d9c8] sm:mt-10 sm:p-10">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 border-b border-[#e8d9c8]/12 pb-5">
        <div>
          <span className="text-[11px] font-bold tracking-[0.12em] text-[#f94137] uppercase">
            02 // Back Stamp Philosophy
          </span>
          <h3 className="mt-1 text-[clamp(1.6rem,4.5vw,2.8rem)] leading-[0.95] font-bold tracking-[-0.06em] uppercase">
            FIND YOUR <span className="text-[#f94137]">ROOTS.</span>
          </h3>
        </div>

        <button
          type="button"
          onClick={() => setAutoPlay((p) => !p)}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#e8d9c8]/15 bg-white/[0.04] px-3.5 py-1.5 text-xs font-bold text-[#e8d9c8] touch-manipulation transition-colors hover:border-[#f94137] hover:text-[#f94137]"
        >
          {autoPlay ? (
            <>
              <Pause className="h-3.5 w-3.5 text-[#f94137]" />
              Auto
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5 text-[#f94137]" />
              Play
            </>
          )}
        </button>
      </div>

      {/* 4 Clean Single-Line Tabs */}
      <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {STAGES.map((stage) => {
          const active = activeStep === stage.id;
          return (
            <button
              key={stage.code}
              type="button"
              onClick={() => selectStep(stage.id)}
              className={`flex min-h-[46px] items-center gap-2.5 rounded-xl border px-3.5 py-2 text-left touch-manipulation transition-all ${
                active
                  ? "border-[#f94137] bg-[#f94137]/15 text-white"
                  : "border-[#e8d9c8]/12 bg-white/[0.02] text-[#e8d9c8]/65 hover:border-[#e8d9c8]/35 hover:text-[#e8d9c8]"
              }`}
            >
              <span
                className={`text-[11px] font-extrabold ${
                  active ? "text-[#f94137]" : "text-[#e8d9c8]/40"
                }`}
              >
                {stage.code}
              </span>
              <span className="truncate text-xs font-bold sm:text-sm">
                {stage.tab}
              </span>
            </button>
          );
        })}
      </div>

      {/* Compact Single-Viewport Comparison: Left 3 Stages Compact | Right Stamp Connection */}
      <div className="mt-5 grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
        {/* Left: Compact Horizontal/Stacked 3 Stages (All 3 clearly visible at once!) */}
        <div className="flex flex-col justify-between rounded-2xl border border-[#e8d9c8]/10 bg-[#080a0f] p-4 sm:p-6 lg:col-span-5">
          <div className="mb-3 flex items-center justify-between text-[10px] font-bold tracking-[0.1em] text-[#e8d9c8]/50 uppercase">
            <span>3-Stage Evolution</span>
            <span className="text-[#f94137]">Tap any stage</span>
          </div>

          <div className="grid grid-cols-1 gap-2.5">
            {[0, 1, 2].map((idx) => {
              const st = STAGES[idx];
              const isLayerActive =
                activeStep === idx || (activeStep === 3 && idx === 2);

              return (
                <button
                  key={st.code}
                  type="button"
                  onClick={() =>
                    selectStep(idx === 2 && activeStep === 2 ? 3 : idx)
                  }
                  className={`flex items-center justify-between gap-4 rounded-xl border px-4 py-2.5 text-left touch-manipulation transition-all duration-400 ${
                    isLayerActive
                      ? idx === 2
                        ? "border-[#f94137] bg-[#f94137]/10 opacity-100"
                        : "border-[#e8d9c8]/35 bg-white/[0.04] opacity-100"
                      : "border-transparent bg-white/[0.01] opacity-30 hover:opacity-65"
                  }`}
                >
                  <div className="shrink-0">
                    <span
                      className={`block text-[10px] font-extrabold uppercase ${
                        isLayerActive && idx === 2
                          ? "text-[#f94137]"
                          : "text-[#e8d9c8]/55"
                      }`}
                    >
                      Stage {st.code}
                    </span>
                    <span className="text-xs font-bold text-white">
                      {st.tab}
                    </span>
                  </div>

                  <img
                    src={st.image}
                    alt={st.alt}
                    loading="lazy"
                    decoding="async"
                    className="h-12 w-auto object-contain select-none sm:h-14"
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Stamp Highlight + Clear Readout */}
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#e8d9c8]/10 bg-[#080a0f] p-4 sm:p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-sm font-bold text-white sm:text-base">
                {current.title}
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-[#e8d9c8]/75 sm:text-sm">
                {current.copy}
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setAutoPlay(false);
                setActiveStep(3);
                setXrayPattern((x) => !x);
              }}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-3.5 text-xs font-bold touch-manipulation transition-colors ${
                xrayPattern
                  ? "bg-[#f94137] text-white"
                  : "border border-[#e8d9c8]/20 bg-white/[0.04] text-[#e8d9c8] hover:border-[#f94137]"
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              {xrayPattern ? "Reset View" : "Isolate Stage 03"}
            </button>
          </div>

          <div
            onClick={() => {
              setAutoPlay(false);
              setActiveStep(3);
              setXrayPattern((x) => !x);
            }}
            className="relative mx-auto w-full max-w-[540px] cursor-pointer overflow-hidden rounded-xl touch-manipulation"
          >
            <img
              src={MEDIA_ASSETS.designBack}
              alt="Crimson 1999 stamp with Stage 3 waveform"
              loading="lazy"
              decoding="async"
              className={`block w-full transition-all duration-500 select-none ${
                xrayPattern ? "opacity-20 grayscale" : "opacity-100"
              }`}
            />

            <div
              className={`pointer-events-none absolute top-[28%] left-[0.5%] h-[62%] w-[21.5%] rounded-md border-2 transition-all duration-500 ${
                isConnected || xrayPattern
                  ? "border-white bg-[#f94137]/20 opacity-100 shadow-[0_0_24px_rgba(249,65,55,0.9)]"
                  : "border-transparent opacity-0"
              }`}
            >
              {xrayPattern && (
                <img
                  src={MEDIA_ASSETS.stage3}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-contain p-1 brightness-125"
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
