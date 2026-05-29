"use client";

import { forwardRef } from "react";

const baseClass =
  "w-full rounded-xl border border-white/30 bg-white/10 backdrop-blur-sm text-white px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-muros-orange/70 focus:border-muros-orange placeholder:text-white/50 resize-y min-h-[80px] shadow-lg [color-scheme:dark]";

export interface TextareaProps
  extends Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "className"> {
  className?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className = "", ...props }, ref) => (
    <textarea
      ref={ref}
      className={`${baseClass} ${className}`.trim()}
      {...props}
    />
  )
);
Textarea.displayName = "Textarea";
