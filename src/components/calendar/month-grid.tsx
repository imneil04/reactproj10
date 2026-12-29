"use client";

import type { ReactNode } from "react";
import { pad } from "@/lib/shifts/format";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/**
 * A month calendar. It only draws the grid: the page decides what goes in each day
 * (so the admin schedule and the employee calendar can share it).
 */
export default function MonthGrid({
  year,
  month, // 1 to 12
  selectedKey,
  todayKey,
  onSelect,
  renderChips,
  countFor,
  labelFor,
}: {
  year: number;
  month: number;
  selectedKey: string | null;
  /** null until the page has loaded in the browser (the server doesn't know the viewer's date) */
  todayKey: string | null;
  onSelect: (dayKey: string) => void;
  /** Chips shown inside a day on larger screens */
  renderChips: (dayKey: string) => ReactNode;
  /** How many shifts a day has */
  countFor: (dayKey: string) => number;
  /** Accessible name for a day button */
  labelFor: (dayKey: string, count: number) => string;
}) {
  const daysInMonth = new Date(year, month, 0).getDate();
  const leading = new Date(year, month - 1, 1).getDay();
  const cells: (number | null)[] = [
    ...Array.from({ length: leading }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  return (
    <div>
      <div className="grid grid-cols-7 gap-1 pb-1 text-center text-xs font-medium text-slate-500" aria-hidden="true">
        {WEEKDAYS.map((d) => (
          <div key={d}>{d}</div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {cells.map((day, i) => {
          if (day === null) return <div key={`blank-${i}`} aria-hidden="true" />;

          const key = `${year}-${pad(month)}-${pad(day)}`;
          const count = countFor(key);
          const isSelected = key === selectedKey;
          const isToday = key === todayKey;

          return (
            <button
              key={key}
              type="button"
              onClick={() => onSelect(key)}
              aria-pressed={isSelected}
              aria-current={isToday ? "date" : undefined}
              aria-label={labelFor(key, count)}
              className={`cursor-pointer flex min-h-14 flex-col items-center rounded-lg border p-1 text-left transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal-700/25 sm:min-h-24 sm:items-stretch sm:p-1.5 ${
                isSelected
                  ? "border-teal-700 bg-teal-50"
                  : "border-slate-200 bg-white hover:bg-slate-50"
              }`}
            >
              <span
                className={`flex h-6 w-6 items-center justify-center rounded-full text-sm font-medium ${
                  isToday ? "bg-teal-800 text-white" : "text-slate-800"
                }`}
              >
                {day}
              </span>

              {/* Small screens: just a count. Larger screens: the shifts themselves. */}
              {count > 0 && (
                <span className="mt-1 rounded-full bg-teal-100 px-1.5 text-xs font-semibold text-teal-900 sm:hidden">
                  {count}
                </span>
              )}
              <span className="mt-1 hidden min-w-0 flex-col gap-1 sm:flex">{renderChips(key)}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
