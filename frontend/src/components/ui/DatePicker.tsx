"use client";

import { useState, useMemo, useEffect } from "react";
import { createPortal } from "react-dom";

const triggerClass =
  "w-full rounded-xl border border-white/30 bg-white/10 backdrop-blur-sm text-white px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-muros-orange/70 focus:border-muros-orange placeholder:text-white/50 shadow-lg cursor-pointer text-left flex items-center justify-between";

const DAYS_ES = ["LU", "MA", "MI", "JU", "VI", "SA", "DO"];
const MONTHS_ES = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
];

function formatDisplay(dateStr: string): string {
  if (!dateStr) return "";
  const [y, m, d] = dateStr.split("-").map(Number);
  return `${d.toString().padStart(2, "0")}/${m.toString().padStart(2, "0")}/${y}`;
}

export interface DatePickerProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  min?: string;
  max?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
}

export function DatePicker({
  value,
  onChange,
  placeholder = "dd/mm/aaaa",
  min,
  max,
  required,
  disabled,
  className = "",
}: DatePickerProps) {
  const [open, setOpen] = useState(false);

  // Evitar scroll en body cuando el modal está abierto; scroll solo dentro del modal
  useEffect(() => {
    if (open) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = prev;
      };
    }
  }, [open]);

  const viewDate = useMemo(() => {
    if (value) {
      const [y, m] = value.split("-").map(Number);
      return new Date(y, m - 1, 1);
    }
    return new Date();
  }, [value]);

  const [currentMonth, setCurrentMonth] = useState(viewDate);
  useEffect(() => {
    if (open) setCurrentMonth(viewDate);
  }, [open, viewDate]);

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const adjustedFirst = firstDay === 0 ? 6 : firstDay - 1;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const days: (number | null)[] = [];
  for (let i = 0; i < adjustedFirst; i++) days.push(null);
  for (let d = 1; d <= daysInMonth; d++) days.push(d);

  const today = new Date();
  const todayStr = `${today.getFullYear()}-${(today.getMonth() + 1).toString().padStart(2, "0")}-${today.getDate().toString().padStart(2, "0")}`;

  const handleSelect = (day: number) => {
    const dateStr = `${year}-${(month + 1).toString().padStart(2, "0")}-${day.toString().padStart(2, "0")}`;
    if (min && dateStr < min) return;
    if (max && dateStr > max) return;
    onChange(dateStr);
    setOpen(false);
  };

  const handlePrevMonth = () => setCurrentMonth((d) => new Date(d.getFullYear(), d.getMonth() - 1));
  const handleNextMonth = () => setCurrentMonth((d) => new Date(d.getFullYear(), d.getMonth() + 1));

  const handleHoy = () => {
    onChange(todayStr);
    setOpen(false);
  };

  const portalContent = open ? (
    <>
      <div className="fixed inset-0 bg-black/60 z-[180]" onClick={() => setOpen(false)} aria-hidden />
      <div className="fixed inset-x-0 bottom-0 z-[190] flex flex-col justify-end pointer-events-none md:inset-0 md:flex md:items-center md:justify-center md:p-4">
        <div
          className="bg-gray-900 border border-white/10 rounded-t-2xl shadow-2xl w-full max-h-[85vh] overflow-hidden flex flex-col pointer-events-auto md:max-w-[320px] md:rounded-2xl md:max-h-[min(90vh,500px)]"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="p-4 border-b border-white/10 flex items-center justify-between flex-shrink-0">
            <h3 className="text-lg font-semibold text-white">Elegir fecha</h3>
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
          <div className="p-4 overflow-y-auto flex-1 min-h-0">
            <div className="flex items-center justify-between mb-4">
              <button
                type="button"
                onClick={handlePrevMonth}
                className="p-2 text-white/80 hover:text-white hover:bg-white/10 rounded-lg"
                aria-label="Mes anterior"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <span className="text-base font-semibold text-white capitalize">
                {MONTHS_ES[month]} {year}
              </span>
              <button
                type="button"
                onClick={handleNextMonth}
                className="p-2 text-white/80 hover:text-white hover:bg-white/10 rounded-lg"
                aria-label="Mes siguiente"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
            <div className="grid grid-cols-7 gap-1 mb-2">
              {DAYS_ES.map((d) => (
                <div key={d} className="text-center text-xs font-medium text-white/60 py-1">
                  {d}
                </div>
              ))}
              {days.map((day, i) => {
                if (day === null) return <div key={`e-${i}`} />;
                const dateStr = `${year}-${(month + 1).toString().padStart(2, "0")}-${day.toString().padStart(2, "0")}`;
                const isSelected = value === dateStr;
                const isToday = dateStr === todayStr;
                const isDisabled = (min && dateStr < min) || (max && dateStr > max);
                return (
                  <button
                    key={dateStr}
                    type="button"
                    onClick={() => !isDisabled && handleSelect(day)}
                    disabled={isDisabled}
                    className={`
                      aspect-square flex items-center justify-center rounded-lg text-sm font-medium transition
                      ${isDisabled ? "text-white/30 cursor-not-allowed" : "hover:bg-white/10"}
                      ${isSelected ? "bg-muros-orange text-white" : isToday ? "bg-muros-orange/30 text-white ring-1 ring-muros-orange/50" : "text-white"}
                    `}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
            <div className="flex gap-2 pt-2 border-t border-white/10">
              <button
                type="button"
                onClick={handleHoy}
                className="flex-1 py-2.5 rounded-xl bg-muros-orange/20 text-muros-orange font-medium hover:bg-muros-orange/30 transition"
              >
                Hoy
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="flex-1 py-2.5 rounded-xl border border-white/20 text-white/80 font-medium hover:bg-white/10 transition"
              >
                Cerrar
              </button>
            </div>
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
        <span className={value ? "text-white" : "text-white/50"}>{value ? formatDisplay(value) : placeholder}</span>
        <svg className="w-5 h-5 text-white/70 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      </button>
      {typeof document !== "undefined" && portalContent && createPortal(portalContent, document.body)}
    </>
  );
}
