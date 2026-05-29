"use client";

import { forwardRef } from "react";

const baseClass =
  "w-full rounded-xl border border-white/30 bg-white/10 backdrop-blur-sm text-white px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-muros-orange/70 focus:border-muros-orange placeholder:text-white/50 shadow-lg [color-scheme:dark]";

export interface InputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "className"> {
  className?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className = "", ...props }, ref) => (
    <input
      ref={ref}
      className={`${baseClass} ${className}`.trim()}
      {...props}
    />
  )
);
Input.displayName = "Input";
