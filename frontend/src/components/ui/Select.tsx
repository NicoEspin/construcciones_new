"use client";

import { forwardRef } from "react";

const baseClass =
  "w-full rounded-xl border border-white/30 bg-white/10 backdrop-blur-sm text-white px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-muros-orange/70 focus:border-muros-orange appearance-none cursor-pointer shadow-lg [color-scheme:dark]";

export interface SelectProps
  extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, "className"> {
  className?: string;
  children: React.ReactNode;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ className = "", children, ...props }, ref) => (
    <div className="relative">
      <select
        ref={ref}
        className={`${baseClass} pr-10 ${className}`.trim()}
        {...props}
      >
        {children}
      </select>
      <span
        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-white/70"
        aria-hidden
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M4 6l4 4 4-4" />
        </svg>
      </span>
    </div>
  )
);
Select.displayName = "Select";
