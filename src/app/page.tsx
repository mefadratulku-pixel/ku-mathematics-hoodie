"use client";

import React, { useEffect, useRef, useState } from "react";
import { ArrowUp, Ruler, Search } from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import { HoodieStage } from "@/components/HoodieStage";
import { Reveal } from "@/components/MotionPrimitives";
import { OrderConfigurator } from "@/components/OrderConfigurator";
import { SizeGuideModal } from "@/components/SizeGuideModal";
import { SlotButton, SlotLink } from "@/components/SlotButton";
import { SmoothScroll } from "@/components/SmoothScroll";
import { HoodieEdition, PRICING } from "@/lib/pricing";
import { MEDIA_ASSETS } from "@/lib/supabase";

export default function HomePage() {
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [orderMode, setOrderMode] = useState<"order" | "track">("order");
  const [showcaseSelection, setShowcaseSelection] = useState<{
    edition: HoodieEdition;
    seq: number;
  } | null>(null);
  const [footerHighlight, setFooterHighlight] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [inOrderSection, setInOrderSection] = useState(false);
  const footerRef = useRef<HTMLElement>(null);
  const orderSectionRef = useRef<HTMLElement>(null);

  const jumpToOrder = (targetMode: "order" | "track") => {
    setOrderMode(targetMode);
    if (typeof window !== "undefined") {
      window.history.replaceState(
        null,
        "",
        targetMode === "track" ? "#track" : "#order"
      );
    }
    orderSectionRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (window.location.hash === "#track") {
      setOrderMode("track");
      requestAnimationFrame(() => {
        orderSectionRef.current?.scrollIntoView({ behavior: "smooth" });
      });
    }
  }, []);

  useEffect(() => {
    const fEl = footerRef.current;
    const oEl = orderSectionRef.current;

    const fObs = fEl
      ? new IntersectionObserver(
          ([entry]) => setFooterHighlight(entry.isIntersecting),
          { threshold: 0.2 }
        )
      : null;
    if (fEl && fObs) fObs.observe(fEl);

    const oObs = oEl
      ? new IntersectionObserver(
          ([entry]) => setInOrderSection(entry.isIntersecting),
          { threshold: 0.25 }
        )
      : null;
    if (oEl && oObs) oObs.observe(oEl);

    return () => {
      fObs?.disconnect();
      oObs?.disconnect();
    };
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-[#050609]">
      <SmoothScroll />
      <SizeGuideModal
        open={sizeGuideOpen}
        onClose={() => setSizeGuideOpen(false)}
      />

      {/* Sticky Translucent Navbar */}
      <header className="fixed top-0 right-0 left-0 z-40 h-[60px] border-b border-[#e8d9c8]/10 bg-[#050609]/85 backdrop-blur-md">
        <div className="mx-auto flex h-full max-w-[1360px] items-center justify-between px-4 sm:px-8">
          <a href="#" aria-label="KU Mathematics Home">
            <BrandMark />
          </a>

          <nav className="hidden items-center gap-7 text-[#e8d9c8] md:flex">
            <SlotLink href="#showcase" label="The Drop" />
            <SlotLink href="#order" label="Order Form" />
            <SlotLink href="#contact" label="Contact" />
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-3">
            <button
              type="button"
              onClick={() => setSizeGuideOpen(true)}
              className="hidden min-h-[38px] items-center gap-1.5 px-2 text-xs font-semibold tracking-[-0.02em] text-[#e8d9c8]/80 touch-manipulation transition-colors hover:text-[#e8d9c8] sm:inline-flex"
            >
              <Ruler className="h-3.5 w-3.5 text-[#f94137]" />
              Size Guide
            </button>
            <button
              type="button"
              onClick={() => jumpToOrder("track")}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-[#e8d9c8]/30 bg-white/[0.06] px-2.5 text-[11px] font-bold whitespace-nowrap text-[#e8d9c8] touch-manipulation transition-colors hover:border-[#f94137] hover:text-[#f94137] sm:min-h-[38px] sm:px-3.5 sm:text-xs"
            >
              <Search className="h-3.5 w-3.5 text-[#f94137]" />
              Track Order
            </button>
            <SlotButton
              onClick={() => jumpToOrder("order")}
              label="Order Now"
              variant="crimson"
              className="!px-3.5 !py-2 !text-[11px] sm:!px-4 sm:!text-xs"
            />
          </div>
        </div>
      </header>

      <main>
        {/* 1. Mobile-First Hero Section: 100svh + Vivid Seamless Video */}
        <section className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden bg-[#050609] pt-[76px] pb-28 text-[#e8d9c8] md:pb-10">
          <img
            src={MEDIA_ASSETS.heroPoster}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
          />
          <video
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            poster={MEDIA_ASSETS.heroPoster}
            onCanPlay={() => setVideoReady(true)}
            className={`pointer-events-none absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-700 ${
              videoReady ? "opacity-100" : "opacity-0"
            }`}
          >
            <source src={MEDIA_ASSETS.heroVideo} type="video/mp4" />
          </video>

          {/* Subtle top & bottom edge fades only so center video stays vivid */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#050609]/75 to-transparent" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-64 bg-gradient-to-t from-[#050609] via-[#050609]/65 to-transparent" />

          {/* Top Metadata Split */}
          <div className="relative z-10 mx-auto flex w-full max-w-[1360px] flex-col justify-between gap-4 px-4 sm:flex-row sm:px-8">
            <div className="animate-appear space-y-1">
              <div className="flex items-center gap-2">
                <span className="inline-block h-3 w-1.5 rounded-l-full bg-[#f94137]" />
                <span className="text-[11px] font-bold tracking-[0.1em] text-[#f94137] uppercase sm:text-xs">
                  Khulna University
                </span>
              </div>
              <p className="text-base font-semibold tracking-[-0.04em] text-[#e8d9c8] sm:text-xl">
                Mathematics Discipline
              </p>
              <p className="text-[11px] font-medium tracking-[-0.02em] text-[#e8d9c8]/70 sm:text-xs">
                Batch &apos;23 Edition · Est. 1999
              </p>
            </div>

            <div className="animate-appear-delay-1 hidden items-start gap-4 sm:flex">
              <div className="text-right">
                <p className="text-xs font-bold tracking-[0.06em] text-[#e8d9c8]/70 uppercase">
                  + Drop 01
                </p>
                <ul className="mt-2 space-y-1 text-xs font-semibold tracking-[-0.02em] text-[#e8d9c8]/90">
                  <li>380 GSM Fleece</li>
                  <li>Geometric Chest</li>
                  <li>1999 Stamp Back</li>
                  <li>bKash · Rocket · Nagad</li>
                </ul>
              </div>
              <div className="h-24 w-[2px] bg-[#f94137]" aria-hidden="true" />
            </div>
          </div>

          {/* Bottom Perimeter Framing */}
          <div className="relative z-10 mx-auto mt-auto w-full max-w-[1360px] px-4 pt-12 sm:px-8 sm:pt-24">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end lg:gap-8">
              <h1 className="animate-appear-delay-2 text-[clamp(2.4rem,10.5vw,5.4rem)] leading-[0.92] font-bold tracking-[-0.06em] uppercase">
                <span className="block text-[#e8d9c8]">FIND YOUR</span>
                <span className="block bg-gradient-to-r from-[#f94137] via-[#f97a6e] to-[#e8d9c8] bg-clip-text text-transparent">
                  ROOTS IN
                </span>
                <span className="block text-[#e8d9c8]">EVERY THREAD</span>
              </h1>

              <div className="animate-appear-delay-3 flex items-center gap-6 lg:items-end">
                <div className="flex w-full flex-col items-start gap-3 sm:w-auto lg:items-end">
                  <p className="max-w-[280px] text-xs leading-relaxed text-[#e8d9c8]/85 sm:text-sm lg:text-right">
                    380 GSM heavyweight black fleece. Full payment or ৳100
                    pre-order per hoodie.
                  </p>
                  <div className="grid w-full grid-cols-2 gap-2.5 sm:flex sm:w-auto sm:items-center sm:gap-3">
                    <SlotButton
                      onClick={() => jumpToOrder("order")}
                      label={`Order Now · ৳${PRICING.withoutZipper}`}
                      variant="crimson"
                      className="min-h-[48px] !px-5"
                    />
                    <SlotButton
                      onClick={() => jumpToOrder("track")}
                      label="Track Order"
                      variant="light"
                      className="min-h-[48px] !px-5"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Order Now Showcase: Touch-Swipe & 3.0x Macro Zoom */}
        <HoodieStage
          onOrderNow={(edition) => {
            if (edition) {
              setShowcaseSelection((prev) => ({
                edition,
                seq: (prev?.seq ?? 0) + 1,
              }));
            }
            jumpToOrder("order");
          }}
          onTrackOrder={() => jumpToOrder("track")}
        />

        {/* 3. Order Form Section */}
        <section
          id="order"
          ref={orderSectionRef}
          className="bg-[#050609] py-16 text-[#e8d9c8] sm:py-28"
        >
          <div className="mx-auto max-w-[1360px] px-4 sm:px-8">
            <Reveal>
              <div className="mx-auto mb-8 flex max-w-3xl flex-col justify-between gap-3 sm:mb-9 sm:flex-row sm:items-end sm:gap-4">
                <div>
                  <p className="text-xs font-bold tracking-[0.1em] text-[#f94137] uppercase">
                    Order &amp; Tracking
                  </p>
                  <h2 className="mt-1.5 text-[clamp(2.2rem,9vw,4.2rem)] leading-[0.95] font-bold tracking-[-0.06em] text-[#e8d9c8] uppercase">
                    CLAIM YOURS
                  </h2>
                </div>
                <p className="max-w-xs text-xs leading-relaxed text-[#e8d9c8]/65 sm:text-sm sm:text-right">
                  Send Money only via bKash, Rocket, or Nagad, enter your TrxID,
                  download your invoice, and track anytime.
                </p>
              </div>
            </Reveal>

            <Reveal>
              <OrderConfigurator
                mode={orderMode}
                onModeChange={setOrderMode}
                onOpenSizeGuide={() => setSizeGuideOpen(true)}
                showcaseSelection={showcaseSelection}
              />
            </Reveal>
          </div>
        </section>
      </main>

      {/* 4. Spector-Inspired Editorial Footer + Direct WhatsApp Support */}
      <footer
        id="contact"
        ref={footerRef}
        className="bg-[#ffffff] pt-14 text-[#262a2d] sm:pt-16"
      >
        <div className="mx-auto max-w-[1360px] px-4 sm:px-8">
          <div className="overflow-hidden border-b border-[#262a2d]/12 pb-5 sm:pb-6">
            <p className="text-[clamp(2.6rem,11.5vw,9.5rem)] leading-[0.84] font-extrabold tracking-[-0.07em] text-[#262a2d] uppercase select-none">
              MATHEMATICS
            </p>
          </div>

          <div className="flex flex-col justify-between gap-3 border-b border-[#262a2d]/12 py-5 sm:flex-row sm:items-center sm:py-6">
            <p className="text-xs font-semibold tracking-[0.06em] text-[#616161] uppercase">
              Khulna University · Mathematics Discipline · Est. 1999
            </p>
            <p className="text-sm font-bold tracking-[-0.03em] uppercase sm:text-base">
              WE LEAVE THE WORK BETTER THAN{" "}
              <span
                className={`transition-colors duration-700 ${
                  footerHighlight ? "text-[#f94137]" : "text-[#262a2d]"
                }`}
              >
                THE EQUATION
              </span>
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 py-8 md:grid-cols-12 md:gap-8 md:py-10">
            <div className="md:col-span-4">
              <p className="text-xs font-bold tracking-[0.08em] text-[#f94137] uppercase">
                Questions &amp; Support
              </p>
              <p className="mt-2 text-lg font-bold tracking-[-0.04em] text-[#262a2d]">
                Contact via WhatsApp for sizing, payment verification, or pickup.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 md:col-span-6">
              <a
                href="https://wa.me/8801992855572"
                target="_blank"
                rel="noreferrer"
                className="group flex min-h-[64px] items-center justify-between border border-[#262a2d]/15 bg-[#f9f9f9] p-4 touch-manipulation transition-colors hover:border-[#f94137] sm:p-5"
              >
                <div>
                  <p className="text-sm font-bold text-[#262a2d] group-hover:text-[#f94137]">
                    Noman · Math &apos;23
                  </p>
                  <p className="mt-0.5 text-xs font-medium text-[#616161]">
                    +880 1992-855572
                  </p>
                </div>
                <span className="text-xs font-bold text-[#f94137]">
                  WhatsApp &rarr;
                </span>
              </a>

              <a
                href="https://wa.me/8801790761454"
                target="_blank"
                rel="noreferrer"
                className="group flex min-h-[64px] items-center justify-between border border-[#262a2d]/15 bg-[#f9f9f9] p-4 touch-manipulation transition-colors hover:border-[#f94137] sm:p-5"
              >
                <div>
                  <p className="text-sm font-bold text-[#262a2d] group-hover:text-[#f94137]">
                    Leon · Math &apos;23
                  </p>
                  <p className="mt-0.5 text-xs font-medium text-[#616161]">
                    +880 1790-761454
                  </p>
                </div>
                <span className="text-xs font-bold text-[#f94137]">
                  WhatsApp &rarr;
                </span>
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-6 text-xs font-bold tracking-[0.04em] uppercase md:col-span-2 md:flex-col md:items-end md:justify-between md:gap-2">
              <a href="#showcase" className="py-1 hover:text-[#f94137]">
                The Drop
              </a>
              <button
                type="button"
                onClick={() => jumpToOrder("order")}
                className="py-1 text-left uppercase hover:text-[#f94137] md:text-right"
              >
                Order Now
              </button>
              <button
                type="button"
                onClick={() => jumpToOrder("track")}
                className="py-1 text-left uppercase hover:text-[#f94137] md:text-right"
              >
                Track Order
              </button>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(true)}
                className="py-1 text-left uppercase hover:text-[#f94137] md:text-right"
              >
                Size Guide
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Dark Bar (padded for mobile thumb dock) */}
        <div className="bg-[#050609] pt-4 pb-24 text-[#e8d9c8] md:pb-4">
          <div className="mx-auto flex max-w-[1360px] flex-col items-center justify-between gap-3 px-4 text-xs sm:flex-row sm:px-8">
            <div className="flex flex-col items-center gap-1 text-center sm:flex-row sm:gap-3 sm:text-left">
              <p className="text-[#e8d9c8]/55">
                &copy; {new Date().getFullYear()} KU Mathematics Hoodie
              </p>
              <span className="hidden text-[#e8d9c8]/25 sm:inline">/</span>
              <p className="font-semibold text-[#e8d9c8]/85">
                Developed by{" "}
                <span className="text-[#f94137]">Mefad Ratul (231246)</span>
                <span className="mx-1.5 text-[#e8d9c8]/30">·</span>
                <span>Hoodie Design &amp; Web</span>
                <span className="mx-1.5 text-[#e8d9c8]/30">·</span>
                <a
                  href="https://wa.me/8801609568507"
                  target="_blank"
                  rel="noreferrer"
                  className="underline decoration-[#e8d9c8]/30 underline-offset-4 transition-colors hover:text-[#f94137]"
                >
                  01609568507
                </a>
              </p>
            </div>
            <button
              type="button"
              onClick={scrollToTop}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-[#e8d9c8]/20 px-4 py-1.5 font-semibold tracking-[-0.02em] text-[#e8d9c8] touch-manipulation transition-colors hover:border-[#f94137] hover:text-[#f94137]"
            >
              <ArrowUp className="h-3.5 w-3.5" />
              Scroll back to top
            </button>
          </div>
        </div>
      </footer>

      {/* Mobile-Only Floating Bottom Thumb Bar (auto-hides while inside Order Form) */}
      <div
        className={`fixed right-3 bottom-3 left-3 z-40 transition-all duration-300 md:hidden ${
          inOrderSection
            ? "pointer-events-none translate-y-24 opacity-0"
            : "translate-y-0 opacity-100"
        }`}
      >
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#e8d9c8]/15 bg-[#050609]/92 px-4 py-2.5 text-[#e8d9c8] shadow-2xl backdrop-blur-xl">
          <div>
            <p className="text-[10px] font-bold tracking-[0.08em] text-[#f94137] uppercase">
              KU Mathematics · 380 GSM
            </p>
            <p className="text-sm font-extrabold tracking-[-0.03em]">
              From ৳699{" "}
              <span className="text-[11px] font-medium text-[#e8d9c8]/60">
                (Zipper: ৳749)
              </span>
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => jumpToOrder("track")}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#e8d9c8]/25 bg-white/[0.05] px-3 text-xs font-bold text-[#e8d9c8] touch-manipulation"
            >
              <Search className="h-3.5 w-3.5 text-[#f94137]" />
              Track
            </button>
            <button
              type="button"
              onClick={() => jumpToOrder("order")}
              className="inline-flex min-h-[42px] items-center rounded-xl bg-[#f94137] px-4 text-xs font-bold text-white touch-manipulation"
            >
              Order Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
