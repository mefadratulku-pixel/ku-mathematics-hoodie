"use client";

import React, { useEffect, useState } from "react";
import { Pause, Play } from "lucide-react";
import { MEDIA_ASSETS } from "@/lib/supabase";

type ShapeKind = "all" | "triangle" | "rectangle" | "semicircle";

interface LetterSpec {
  id: string;
  char: string;
  shape: Exclude<ShapeKind, "all">;
  left: number;
  width: number;
  recipe: string;
}

const LETTERS: LetterSpec[] = [
  { id: "m1", char: "M", shape: "triangle", left: 0.0, width: 15.23, recipe: "M: 2 Slanted Triangles" },
  { id: "a1", char: "A", shape: "triangle", left: 15.92, width: 8.5, recipe: "A: 1 Isosceles Triangle" },
  { id: "t1", char: "T", shape: "rectangle", left: 23.9, width: 7.75, recipe: "T: 2 Orthogonal Rectangles" },
  { id: "h1", char: "H", shape: "rectangle", left: 32.91, width: 6.55, recipe: "H: 2 Vertical Bars + 1 Square" },
  { id: "e1", char: "E", shape: "rectangle", left: 40.53, width: 7.71, recipe: "E: 3 Stacked Rectangles" },
  { id: "m2", char: "M", shape: "triangle", left: 48.93, width: 15.23, recipe: "M: 2 Slanted Triangles" },
  { id: "a2", char: "A", shape: "triangle", left: 64.84, width: 8.5, recipe: "A: 1 Isosceles Triangle" },
  { id: "t2", char: "T", shape: "rectangle", left: 73.1, width: 7.76, recipe: "T: 2 Orthogonal Rectangles" },
  { id: "i1", char: "I", shape: "rectangle", left: 82.71, width: 1.67, recipe: "I: 1 Vertical Rectangle" },
  { id: "c1", char: "C", shape: "semicircle", left: 85.84, width: 5.37, recipe: "C: 1 Left Semicircle" },
  { id: "s1", char: "S", shape: "semicircle", left: 92.48, width: 7.52, recipe: "S: 2 Opposing Semicircles" },
];

const SHAPE_MODES: {
  key: ShapeKind;
  label: string;
  title: string;
  summary: string;
}[] = [
  {
    key: "all",
    label: "All (11)",
    title: "3 Basic Shapes, 11 Letters",
    summary: "Every letter in MATHEMATICS is built strictly from Triangles, Rectangles, and Semicircles.",
  },
  {
    key: "triangle",
    label: "Triangle",
    title: "M & A: Built from Triangles",
    summary: "6 sharp acute and isosceles triangles create the rhythmic peaks across M and A.",
  },
  {
    key: "rectangle",
    label: "Rectangle",
    title: "T, H, E & I: Built from Rectangles",
    summary: "Clean orthogonal bars and a center square form the structural spine of the word.",
  },
  {
    key: "semicircle",
    label: "Semicircle",
    title: "C & S: Built from Semicircles",
    summary: "3 clean half-circles (single arc for C, diagonal split for S) complete the geometry.",
  },
];

const CYCLE_ORDER: ShapeKind[] = ["triangle", "rectangle", "semicircle", "all"];

function ShapePrimitiveIcon({ kind }: { kind: ShapeKind }) {
  if (kind === "triangle") {
    return (
      <svg viewBox="0 0 20 20" className="h-4 w-4 shrink-0" fill="none">
        <polygon points="10,3 17,16 3,16" stroke="currentColor" strokeWidth="2" />
      </svg>
    );
  }
  if (kind === "rectangle") {
    return (
      <svg viewBox="0 0 20 20" className="h-4 w-4 shrink-0" fill="none">
        <rect x="4" y="4" width="12" height="12" stroke="currentColor" strokeWidth="2" />
      </svg>
    );
  }
  if (kind === "semicircle") {
    return (
      <svg viewBox="0 0 20 20" className="h-4 w-4 shrink-0" fill="none">
        <path d="M13 3A7 7 0 0 0 13 17Z" stroke="currentColor" strokeWidth="2" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 20 20" className="h-4 w-4 shrink-0" fill="none">
      <circle cx="10" cy="10" r="6.5" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="10" cy="10" r="2" fill="currentColor" />
    </svg>
  );
}

/**
 * Crisp 1:1 geometric formula diagram shown in the readout bar (never stretched).
 */
function ShapeFormulaPreview({ shape }: { shape: ShapeKind }) {
  return (
    <div className="flex items-center gap-2.5 text-[#f94137]">
      {(shape === "all" || shape === "triangle") && (
        <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#e8d9c8]/15 bg-[#0e1118]">
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none">
            <polygon points="12,4 20,19 4,19" stroke="currentColor" strokeWidth="2" />
          </svg>
        </div>
      )}
      {(shape === "all" || shape === "rectangle") && (
        <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#e8d9c8]/15 bg-[#0e1118]">
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none">
            <rect x="5" y="5" width="14" height="14" stroke="currentColor" strokeWidth="2" />
          </svg>
        </div>
      )}
      {(shape === "all" || shape === "semicircle") && (
        <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#e8d9c8]/15 bg-[#0e1118]">
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none">
            <path d="M15 4A8 8 0 0 0 15 20Z" stroke="currentColor" strokeWidth="2" />
          </svg>
        </div>
      )}
    </div>
  );
}

export function FrontGeometryBreakdown() {
  const [activeShape, setActiveShape] = useState<ShapeKind>("triangle");
  const [hoveredLetter, setHoveredLetter] = useState<LetterSpec | null>(null);
  const [lockedLetter, setLockedLetter] = useState<LetterSpec | null>(null);
  const [autoPlay, setAutoPlay] = useState(true);

  const focusedLetter = hoveredLetter ?? lockedLetter;

  useEffect(() => {
    if (!autoPlay) return;
    const timer = setInterval(() => {
      setActiveShape((prev) => {
        const idx = CYCLE_ORDER.indexOf(prev);
        return CYCLE_ORDER[(idx + 1) % CYCLE_ORDER.length];
      });
    }, 2000);
    return () => clearInterval(timer);
  }, [autoPlay]);

  const currentMode =
    SHAPE_MODES.find((m) => m.key === activeShape) ?? SHAPE_MODES[0];

  const selectShape = (shape: ShapeKind) => {
    setAutoPlay(false);
    setHoveredLetter(null);
    setLockedLetter(null);
    setActiveShape(shape);
  };

  return (
    <div className="mt-14 rounded-3xl bg-[#050609] p-5 text-[#e8d9c8] sm:mt-20 sm:p-10">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 border-b border-[#e8d9c8]/12 pb-5">
        <div>
          <span className="text-[11px] font-bold tracking-[0.12em] text-[#f94137] uppercase">
            01 // Front Chest Geometry
          </span>
          <h3 className="mt-1 text-[clamp(1.6rem,4.5vw,2.8rem)] leading-[0.95] font-bold tracking-[-0.06em] uppercase">
            PURE <span className="text-[#f94137]">EUCLIDEAN</span> TYPE.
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

      {/* 4 Clean Single-Line Shape Pills (Zero Wrapping) */}
      <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {SHAPE_MODES.map((m) => {
          const isActive = !focusedLetter && activeShape === m.key;
          return (
            <button
              key={m.key}
              type="button"
              onClick={() => selectShape(m.key)}
              className={`flex min-h-[46px] items-center gap-2.5 rounded-xl border px-3.5 py-2 text-left touch-manipulation transition-all ${
                isActive
                  ? "border-[#f94137] bg-[#f94137]/15 text-white"
                  : "border-[#e8d9c8]/12 bg-white/[0.02] text-[#e8d9c8]/65 hover:border-[#e8d9c8]/35 hover:text-[#e8d9c8]"
              }`}
            >
              <span className={isActive ? "text-[#f94137]" : "text-[#e8d9c8]/50"}>
                <ShapePrimitiveIcon kind={m.key} />
              </span>
              <span className="truncate text-xs font-bold sm:text-sm">
                {m.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Wordmark Spotlight Stage */}
      <div
        className="relative mt-5 rounded-2xl border border-[#e8d9c8]/10 bg-[#080a0f] px-4 py-9 sm:px-10 sm:py-12"
        onMouseLeave={() => setHoveredLetter(null)}
      >
        <div className="relative mx-auto w-full max-w-[1024px] select-none">
          <img
            src={MEDIA_ASSETS.designFront}
            alt="MATHEMATICS built from triangles, rectangles, and semicircles"
            loading="lazy"
            decoding="async"
            className="block h-auto w-full"
          />

          {LETTERS.map((letter) => {
            const isHighlighted = focusedLetter
              ? focusedLetter.id === letter.id
              : activeShape === "all" || activeShape === letter.shape;

            const showAccent = focusedLetter
              ? focusedLetter.id === letter.id
              : activeShape !== "all" && activeShape === letter.shape;

            return (
              <button
                key={letter.id}
                type="button"
                aria-label={`${letter.char}: ${letter.recipe}`}
                onMouseEnter={() => {
                  setAutoPlay(false);
                  setHoveredLetter(letter);
                }}
                onClick={() => {
                  setAutoPlay(false);
                  setLockedLetter((prev) =>
                    prev?.id === letter.id ? null : letter
                  );
                }}
                style={{
                  left: `${letter.left}%`,
                  width: `${letter.width}%`,
                }}
                className={`absolute top-0 bottom-0 cursor-pointer touch-manipulation transition-all duration-300 ${
                  isHighlighted ? "bg-transparent" : "bg-[#080a0f]/85"
                }`}
              >
                {/* Clean crisp bottom indicator bar & floating letter tag (zero distorted boxes!) */}
                {showAccent && (
                  <>
                    <span className="pointer-events-none absolute right-0.5 -bottom-3 left-0.5 h-[2px] rounded-full bg-[#f94137]" />
                    <span className="pointer-events-none absolute -top-6 left-1/2 -translate-x-1/2 rounded bg-[#f94137] px-1.5 py-0.5 text-[9px] font-extrabold text-white uppercase">
                      {letter.char}
                    </span>
                  </>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Clear Message + 1:1 Shape Formula Strip */}
      <div className="mt-5 flex flex-col justify-between gap-4 rounded-2xl border border-[#e8d9c8]/10 bg-[#080a0f] p-4 sm:flex-row sm:items-center sm:px-6">
        <div className="space-y-0.5">
          <p className="text-sm font-bold text-white sm:text-base">
            {focusedLetter ? focusedLetter.recipe : currentMode.title}
          </p>
          <p className="text-xs leading-relaxed text-[#e8d9c8]/70 sm:text-sm">
            {focusedLetter
              ? "Tap another letter or switch shapes above to inspect."
              : currentMode.summary}
          </p>
        </div>

        <ShapeFormulaPreview
          shape={focusedLetter ? focusedLetter.shape : activeShape}
        />
      </div>
    </div>
  );
}
