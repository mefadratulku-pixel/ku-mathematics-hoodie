"use client";

import React, { useState } from "react";

const FAQS = [
  {
    q: "What is the fabric weight and fit like?",
    a: "Each Math 23 hoodie is cut from 380 GSM 100% combed cotton fleece with a relaxed drop-shoulder fit. It holds its boxy structure without feeling stiff and is pre-shrunk so sizing stays true after washing.",
  },
  {
    q: "Will the front MATHEMATICS and back 1999 stamp prints fade?",
    a: "No. Both the bone-cream geometric chest print and the crimson Khulna University 1999 postage stamp back print are heat-cured for long-term wash durability. Wash inside-out in cold water and avoid ironing directly over the ink.",
  },
  {
    q: "How long does delivery take inside Khulna and across Bangladesh?",
    a: "Khulna University campus pickup and Khulna city delivery take 1 to 2 days (Free on campus). Dhaka deliveries arrive in 2 to 3 business days, and other districts take 3 to 5 business days via Steadfast / Pathao Courier.",
  },
  {
    q: "Can I pay via Cash on Delivery or bKash/Nagad?",
    a: "Yes. You can choose Cash on Delivery (pay when the parcel reaches your hand) or prepay via bKash / Nagad and enter your Transaction ID directly in the order form.",
  },
  {
    q: "What if I pick the wrong size?",
    a: "Check our Size Guide measurements before ordering. If you need a size swap, we offer hassle-free size exchanges within 7 days of delivery as long as the hoodie is unworn and unwashed.",
  },
];

export function FaqAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="space-y-3">
      {FAQS.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div
            key={item.q}
            className="overflow-hidden rounded-2xl bg-[#f2f2f2] transition-colors hover:bg-[#ebebeb]"
          >
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-6 px-6 py-5 text-left sm:px-8 sm:py-6"
            >
              <span className="text-base font-semibold tracking-[-0.04em] text-[#262a2d] sm:text-xl">
                {item.q}
              </span>
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center text-2xl leading-none font-normal text-[#f94137] transition-transform duration-300 ${
                  isOpen ? "rotate-45" : "rotate-0"
                }`}
                aria-hidden="true"
              >
                +
              </span>
            </button>
            <div
              className={`grid transition-[grid-template-rows] duration-300 ease-out ${
                isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
              }`}
            >
              <div className="overflow-hidden">
                <p className="px-6 pb-6 text-sm leading-[1.6] tracking-[-0.02em] text-[#616161] sm:px-8 sm:text-base">
                  {item.a}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
