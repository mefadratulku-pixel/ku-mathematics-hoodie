"use client";

import React from "react";
import { X } from "lucide-react";

interface SizeGuideModalProps {
  open: boolean;
  onClose: () => void;
}

const SIZE_ROWS = [
  { size: "XS", chest: "32\"", length: "24.5\"" },
  { size: "S", chest: "36\"", length: "26\"" },
  { size: "M", chest: "38\"", length: "27\"" },
  { size: "L", chest: "40\"", length: "28\"" },
  { size: "XL", chest: "42\"", length: "29\"" },
  { size: "XXL", chest: "44\"", length: "30\"" },
  { size: "XXXL", chest: "46\"", length: "31\"" },
];

export function SizeGuideModal({ open, onClose }: SizeGuideModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="KU Mathematics Hoodie Size Guide"
    >
      <div className="w-full max-w-lg rounded-3xl bg-[#ffffff] p-6 shadow-2xl sm:p-8">
        <div className="flex items-start justify-between gap-4 border-b border-[#262a2d]/10 pb-4">
          <div>
            <p className="text-xs font-bold tracking-[0.06em] text-[#f94137] uppercase">
              Exact Measurements
            </p>
            <h3 className="mt-1 text-2xl font-bold tracking-[-0.05em] text-[#262a2d]">
              Size Chart (Inches)
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f2f2f2] text-[#262a2d] touch-manipulation transition-colors hover:bg-[#e5e5e5]"
            aria-label="Close size guide"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Clean SVG Measurement Diagram (Chest & Length) */}
        <div className="mt-4 flex items-center justify-center rounded-2xl bg-[#f9f9f9] py-4">
          <svg
            viewBox="0 0 260 120"
            className="h-24 w-auto"
            fill="none"
            aria-hidden="true"
          >
            {/* Front outline */}
            <path
              d="M42 22 L62 14 C68 18 76 18 82 14 L102 22 L116 42 L106 98 L95 98 L95 54 L94 104 L50 104 L49 54 L49 98 L38 98 L28 42 Z"
              stroke="#262a2d"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            {/* Chest arrow */}
            <line x1="52" y1="54" x2="92" y2="54" stroke="#f94137" strokeWidth="1.8" strokeDasharray="3 2" />
            <text x="72" y="49" textAnchor="middle" fill="#f94137" fontSize="8.5" fontWeight="700">
              CHEST
            </text>
            {/* Length arrow */}
            <line x1="126" y1="16" x2="126" y2="104" stroke="#f94137" strokeWidth="1.8" strokeDasharray="3 2" />
            <text x="148" y="63" textAnchor="middle" fill="#f94137" fontSize="8.5" fontWeight="700">
              LENGTH
            </text>

            {/* Back outline */}
            <path
              d="M178 22 L198 14 C204 17 212 17 218 14 L238 22 L250 42 L240 98 L230 98 L230 54 L229 104 L187 104 L186 54 L186 98 L176 98 L166 42 Z"
              stroke="#262a2d"
              strokeOpacity="0.45"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#262a2d]/12 text-xs font-bold tracking-[0.06em] text-[#616161] uppercase">
                <th className="py-3 pr-4">Size</th>
                <th className="py-3 pr-4">Chest</th>
                <th className="py-3">Length</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#262a2d]/10 font-semibold text-[#262a2d]">
              {SIZE_ROWS.map((row) => (
                <tr key={row.size} className="hover:bg-[#f9f9f9]">
                  <td className="py-2.5 pr-4 font-extrabold text-[#f94137]">
                    {row.size}
                  </td>
                  <td className="py-2.5 pr-4">{row.chest}</td>
                  <td className="py-2.5">{row.length}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="mt-4 text-xs leading-relaxed text-[#616161]">
          Tolerance: +/- 0.5 inch. Choose one size up if you prefer a looser
          fit.
        </p>
      </div>
    </div>
  );
}
