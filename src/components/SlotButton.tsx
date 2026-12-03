"use client";

import React from "react";

interface SlotLinkProps {
  href: string;
  label: string;
  className?: string;
}

export function SlotLink({ href, label, className = "" }: SlotLinkProps) {
  return (
    <a
      href={href}
      className={`group relative inline-flex overflow-hidden py-0.5 text-sm leading-none font-semibold tracking-[-0.04em] whitespace-nowrap ${className}`}
    >
      <span className="block transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-[140%]">
        {label}
      </span>
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0.5 block translate-y-[140%] text-[#f94137] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0"
      >
        {label}
      </span>
    </a>
  );
}

interface SlotButtonProps {
  href?: string;
  onClick?: () => void;
  label: string;
  variant?: "dark" | "light" | "crimson";
  className?: string;
  type?: "button" | "submit";
  disabled?: boolean;
}

export function SlotButton({
  href,
  onClick,
  label,
  variant = "crimson",
  className = "",
  type = "button",
  disabled = false,
}: SlotButtonProps) {
  const palette =
    variant === "crimson"
      ? "bg-[#f94137] text-white hover:bg-[#e13229]"
      : variant === "dark"
      ? "bg-[#050609] text-[#e8d9c8] hover:bg-[#161920]"
      : "bg-[#e8d9c8] text-[#050609] hover:bg-white";

  const inner = (
    <span className="relative inline-flex items-center justify-center overflow-hidden py-0.5 leading-none whitespace-nowrap">
      <span className="block transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-[140%]">
        {label}
      </span>
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0.5 block translate-y-[140%] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0"
      >
        {label}
      </span>
    </span>
  );

  const base = `group inline-flex items-center justify-center rounded-full px-6 py-3.5 text-sm font-semibold tracking-[-0.03em] transition-colors duration-300 disabled:opacity-50 ${palette} ${className}`;

  if (href) {
    return (
      <a href={href} className={base}>
        {inner}
      </a>
    );
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={base}
    >
      {inner}
    </button>
  );
}
