"use client";

import React from "react";
import { X } from "lucide-react";

interface SizeGuideModalProps {
  open: boolean;
  onClose: () => void;
}

const SIZE_ROWS = [
  { size: "S", chest: "40 in", length: "26.5 in", shoulder: "19.5 in", sleeve: "23.5 in" },
  { size: "M", chest: "42 in", length: "27.5 in", shoulder: "20.5 in", sleeve: "24.0 in" },
  { size: "L", chest: "44 in", length: "28.5 in", shoulder: "21.5 in", sleeve: "24.5 in" },
  { size: "XL", chest: "46 in", length: "29.5 in", shoulder: "22.5 in", sleeve: "25.0 in" },
  { size: "XXL", chest: "48 in", length: "30.5 in", shoulder: "23.5 in", sleeve: "25.5 in" },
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
      <div className="w-full max-w-xl rounded-3xl bg-[#ffffff] p-6 shadow-2xl sm:p-8">
        <div className="flex items-start justify-between gap-4 border-b border-[#262a2d]/10 pb-4">
          <div>
            <p className="text-xs font-bold tracking-[0.06em] text-[#f94137] uppercase">
              Drop-Shoulder Fit
            </p>
            <h3 className="mt-1 text-2xl font-bold tracking-[-0.05em] text-[#262a2d]">
              Size Guide (Inches)
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-[#f2f2f2] p-2 text-[#262a2d] transition-colors hover:bg-[#e5e5e5]"
            aria-label="Close size guide"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#262a2d]/10 text-xs font-bold tracking-[0.04em] text-[#616161] uppercase">
                <th className="py-3 pr-4">Size</th>
                <th className="py-3 pr-4">Chest</th>
                <th className="py-3 pr-4">Length</th>
                <th className="py-3 pr-4">Shoulder</th>
                <th className="py-3">Sleeve</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#262a2d]/10 font-medium text-[#262a2d]">
              {SIZE_ROWS.map((row) => (
                <tr key={row.size} className="hover:bg-[#f9f9f9]">
                  <td className="py-3 pr-4 font-bold text-[#f94137]">{row.size}</td>
                  <td className="py-3 pr-4">{row.chest}</td>
                  <td className="py-3 pr-4">{row.length}</td>
                  <td className="py-3 pr-4">{row.shoulder}</td>
                  <td className="py-3">{row.sleeve}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="mt-5 text-xs leading-relaxed text-[#616161]">
          Tolerance: +/- 0.5 inch. For an oversized streetwear drape, order one size up from your regular tee size.
        </p>
      </div>
    </div>
  );
}
