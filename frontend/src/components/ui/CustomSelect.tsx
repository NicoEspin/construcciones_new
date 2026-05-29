"use client";

import { useState, useMemo, useEffect, type ReactElement } from "react";
import { createPortal } from "react-dom";

const triggerClass =
  "w-full rounded-xl border border-white/30 bg-white/10 backdrop-blur-sm text-white px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-muros-orange/70 focus:border-muros-orange appearance-none cursor-pointer shadow-lg flex items-center justify-between";

export interface CustomSelectOption {
  value: string;
  label: string;
}

export interface CustomSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: CustomSelectOption[];
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
}

export function CustomSelect({
  value,
  onChange,
  options,
  placeholder = "Seleccionar...",
  required,
  disabled,
  className = "",
}: CustomSelectProps) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (open) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = prev;
      };
    }
  }, [open]);

  const selectedLabel = useMemo(() => {
    const opt = options.find((o) => o.value === value);
    return opt ? opt.label : "";
  }, [options, value]);

  const portalContent = open ? (
    <>
      <div className="fixed inset-0 bg-black/60 z-[180]" onClick={() => setOpen(false)} aria-hidden />
      <div className="fixed inset-x-0 bottom-0 z-[190] flex flex-col justify-end pointer-events-none md:inset-0 md:flex md:items-center md:justify-center md:p-4">
        <div
          className="bg-gray-900 border border-white/10 rounded-t-2xl shadow-2xl w-full max-h-[70vh] overflow-hidden flex flex-col pointer-events-auto md:max-w-[320px] md:rounded-2xl md:max-h-[min(60vh,320px)]"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="p-4 border-b border-white/10 flex items-center justify-between flex-shrink-0">
            <h3 className="text-lg font-semibold text-white">{placeholder}</h3>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="p-2 text-white/70 hover:text-white hover:bg-white/10 rounded-lg"
              aria-label="Cerrar"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <div className="flex-1 min-h-0 overflow-y-auto p-2">
            {options.map((opt) => {
              const isSelected = value === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={`
                    w-full text-left px-4 py-3 rounded-xl font-medium transition
                    ${isSelected ? "bg-muros-orange/30 text-muros-orange border border-muros-orange/50" : "text-white hover:bg-white/10"}
                  `}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </>
  ) : null;

  return (
    <>
      <button
        type="button"
        onClick={() => !disabled && setOpen(true)}
        disabled={disabled}
        className={`${triggerClass} ${className}`.trim()}
      >
        <span className={selectedLabel ? "text-white" : "text-white/50"}>{selectedLabel || placeholder}</span>
        <svg className="w-5 h-5 text-white/70 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {typeof document !== "undefined" && portalContent && createPortal(portalContent, document.body)}
    </>
  );
}

/** Helper: build CustomSelect options from Select children (option elements) for gradual migration */
export function optionsFromSelectChildren(children: React.ReactNode): CustomSelectOption[] {
  const opts: CustomSelectOption[] = [];
  if (!children || !Array.isArray(children)) return opts;
  (children as ReactElement[]).forEach((child) => {
    if (child?.props?.value !== undefined)
      opts.push({ value: String(child.props.value), label: (child.props.children as string) || String(child.props.value) });
  });
  return opts;
}
