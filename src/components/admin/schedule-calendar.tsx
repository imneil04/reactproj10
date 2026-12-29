"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, Pencil, Plus, Trash2 } from "lucide-react";
import MonthGrid from "@/components/calendar/month-grid";
import Banner from "@/components/ui/banner";
import { smallBtn, smallDangerBtn } from "@/components/shifts/styles";
import {
  dayKeyOf,
  dayKeyOfIso,
  formatDayLong,
  formatRange,
  formatTime,
} from "@/lib/shifts/format";
import type { ScheduleShift, StaffMember } from "@/lib/shifts/types";
import DeleteShiftDialog from "./delete-shift-dialog";
import ShiftFormDialog from "./shift-form-dialog";

type Dialog =
  | { mode: "add"; dayKey: string }
  | { mode: "edit"; shift: ScheduleShift }
  | { mode: "delete"; shift: ScheduleShift }
  | null;

const MONTH_TITLE = (year: number, month: number) =>
  new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" }).format(
    new Date(year, month - 1, 1)
  );

const navBtn =
  "inline-flex h-10 items-center justify-center rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal-700/20";

export default function ScheduleCalendar({
  year,
  month,
  shifts,
  staff,
  prevHref,
  nextHref,
  todayHref,
}: {
  year: number;
  month: number;
  shifts: ScheduleShift[];
  staff: StaffMember[];
  prevHref: string;
  nextHref: string;
  todayHref: string;
}) {
  // Dates depend on the viewer's time zone, so grouping waits until the page is in the browser
  const [mounted, setMounted] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [dialog, setDialog] = useState<Dialog>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    const now = new Date();
    const inThisMonth = now.getFullYear() === year && now.getMonth() + 1 === month;
    setSelected(dayKeyOf(inThisMonth ? now : new Date(year, month - 1, 1)));
    setMounted(true);
  }, [year, month]);

  const todayKey = mounted ? dayKeyOf(new Date()) : null;
  const names = useMemo(() => new Map(staff.map((s) => [s.id, s.full_name])), [staff]);
  const nameOf = (id: string) => names.get(id) ?? "Unknown";

  const byDay = useMemo(() => {
    const map = new Map<string, ScheduleShift[]>();
    if (!mounted) return map;
    for (const s of shifts) {
      const key = dayKeyOfIso(s.starts_at);
      map.set(key, [...(map.get(key) ?? []), s]);
    }
    return map;
  }, [shifts, mounted]);

  const daysShifts = selected ? (byDay.get(selected) ?? []) : [];

  function finish(message: string) {
    setDialog(null);
    setNotice(message);
  }

  return (
    <div className="grid items-start gap-6 lg:grid-cols-3">
      {/* Calendar */}
      <section
        aria-labelledby="calendar-heading"
        className="rounded-2xl border border-slate-200 bg-white/80 p-4 backdrop-blur-sm sm:p-6 lg:col-span-2"
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 id="calendar-heading" className="text-xl font-semibold tracking-tight text-slate-900">
            {MONTH_TITLE(year, month)}
          </h2>
          <div className="flex items-center gap-2">
            <Link href={prevHref} className={navBtn} aria-label="Previous month">
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </Link>
            <Link href={todayHref} className={navBtn}>
              Today
            </Link>
            <Link href={nextHref} className={navBtn} aria-label="Next month">
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <MonthGrid
          year={year}
          month={month}
          selectedKey={selected}
          todayKey={todayKey}
          onSelect={setSelected}
          countFor={(key) => byDay.get(key)?.length ?? 0}
          labelFor={(key, count) =>
            `${formatDayLong(key)}, ${count === 0 ? "no shifts" : count === 1 ? "1 shift" : `${count} shifts`}`
          }
          renderChips={(key) => {
            const list = byDay.get(key) ?? [];
            return (
              <>
                {list.slice(0, 3).map((s) => (
                  <span
                    key={s.id}
                    className="block truncate rounded bg-teal-100 px-1.5 py-0.5 text-xs text-teal-900"
                  >
                    {formatTime(s.starts_at)} {nameOf(s.user_id).split(" ")[0]}
                  </span>
                ))}
                {list.length > 3 && (
                  <span className="text-xs font-medium text-slate-500">+{list.length - 3} more</span>
                )}
              </>
            );
          }}
        />
      </section>

      {/* Selected day */}
      <section
        aria-labelledby="day-heading"
        className="rounded-2xl border border-slate-200 bg-white/80 p-6 backdrop-blur-sm"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-800">
            <CalendarDays className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 id="day-heading" className="text-base font-semibold text-slate-900">
            {selected ? formatDayLong(selected) : "Select a day"}
          </h2>
        </div>

        {notice && (
          <div className="mt-5">
            <Banner variant="success" message={notice} onDismiss={() => setNotice(null)} />
          </div>
        )}

        {selected && (
          <button
            type="button"
            className={`${smallBtn} mt-5`}
            onClick={() => setDialog({ mode: "add", dayKey: selected })}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add shift
          </button>
        )}

        {selected && daysShifts.length === 0 ? (
          <div className="mt-5 rounded-xl border border-dashed border-slate-300 px-4 py-8 text-center">
            <p className="text-sm font-medium text-slate-800">No shifts this day</p>
            <p className="mx-auto mt-1 max-w-xs text-sm text-slate-600">
              Use Add shift to schedule someone.
            </p>
          </div>
        ) : (
          <ul className="mt-5 space-y-3">
            {daysShifts.map((s) => {
              const started = new Date(s.starts_at).getTime() <= Date.now();
              const locked = started || s.hasActiveRequest;
              return (
                <li key={s.id} className="rounded-xl border border-slate-200 bg-white p-4">
                  <p className="text-sm font-semibold text-slate-900">{nameOf(s.user_id)}</p>
                  <p className="mt-0.5 text-sm text-slate-600">
                    {formatRange(s.starts_at, s.ends_at)}
                    {s.unit ? `, ${s.unit}` : ""}
                  </p>

                  {s.hasActiveRequest && !started && (
                    <p className="mt-2 text-sm text-amber-900">
                      Has an open swap or pickup request. Deal with it on the Admin page before
                      changing this shift.
                    </p>
                  )}
                  {started && <p className="mt-2 text-sm text-slate-500">This shift has started.</p>}

                  {!locked && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        type="button"
                        className={smallBtn}
                        onClick={() => setDialog({ mode: "edit", shift: s })}
                      >
                        <Pencil className="h-4 w-4" aria-hidden="true" />
                        Edit
                      </button>
                      <button
                        type="button"
                        className={smallDangerBtn}
                        onClick={() => setDialog({ mode: "delete", shift: s })}
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                        Remove
                      </button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {dialog?.mode === "add" && (
        <ShiftFormDialog
          staff={staff}
          defaultDate={dialog.dayKey}
          onClose={() => setDialog(null)}
          onDone={finish}
        />
      )}
      {dialog?.mode === "edit" && (
        <ShiftFormDialog
          staff={staff}
          defaultDate={dayKeyOfIso(dialog.shift.starts_at)}
          shift={dialog.shift}
          onClose={() => setDialog(null)}
          onDone={finish}
        />
      )}
      {dialog?.mode === "delete" && (
        <DeleteShiftDialog
          shift={dialog.shift}
          staffName={nameOf(dialog.shift.user_id)}
          onClose={() => setDialog(null)}
          onDone={finish}
        />
      )}
    </div>
  );
}
