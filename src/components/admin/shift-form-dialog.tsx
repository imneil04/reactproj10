"use client";

import { useId, useState } from "react";
import { Loader2 } from "lucide-react";
import { createShift, updateShift } from "@/app/admin/schedule/actions";
import Banner from "@/components/ui/banner";
import Modal from "@/components/shifts/modal";
import { dialogFooter, primaryBtn, secondaryBtn } from "@/components/shifts/styles";
import { combineLocal, formatTime, toDateInput, toTimeInput } from "@/lib/shifts/format";
import type { ScheduleShift, StaffMember } from "@/lib/shifts/types";

const PRESETS = [
  { label: "Day", hint: "7 am to 3 pm", start: "07:00", end: "15:00" },
  { label: "Evening", hint: "3 pm to 11 pm", start: "15:00", end: "23:00" },
  { label: "Night", hint: "11 pm to 7 am", start: "23:00", end: "07:00" },
];

const UNIT_SUGGESTIONS = ["Emergency", "ICU", "Medical-Surgical", "Pediatrics"];

const fieldClass =
  "h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-base text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-4 focus:ring-teal-700/15";

/** Adds a shift (when `shift` is empty) or edits one. */
export default function ShiftFormDialog({
  staff,
  defaultDate,
  shift,
  onClose,
  onDone,
}: {
  staff: StaffMember[];
  /** "YYYY-MM-DD", the day that was selected on the calendar */
  defaultDate: string;
  shift?: ScheduleShift;
  onClose: () => void;
  onDone: (message: string) => void;
}) {
  const ids = { staff: useId(), date: useId(), start: useId(), end: useId(), unit: useId(), units: useId() };

  const [staffId, setStaffId] = useState(shift?.user_id ?? "");
  const [date, setDate] = useState(shift ? toDateInput(shift.starts_at) : defaultDate);
  const [start, setStart] = useState(shift ? toTimeInput(shift.starts_at) : PRESETS[0].start);
  const [end, setEnd] = useState(shift ? toTimeInput(shift.ends_at) : PRESETS[0].end);
  const [unit, setUnit] = useState(shift?.unit ?? "");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // End at or before the start means the shift runs past midnight into the next day
  const startsAt = combineLocal(date, start);
  let endsAt = combineLocal(date, end);
  const overnight = !!startsAt && !!endsAt && endsAt <= startsAt;
  if (startsAt && endsAt && overnight) {
    endsAt = new Date(endsAt.getTime());
    endsAt.setDate(endsAt.getDate() + 1);
  }

  async function submit() {
    if (!staffId) return setError("Choose a staff member.");
    if (!startsAt || !endsAt) return setError("Enter the date and both times.");
    if (endsAt.getTime() - startsAt.getTime() > 16 * 60 * 60 * 1000)
      return setError("Shifts can be at most 16 hours long.");
    if (startsAt.getTime() <= Date.now()) return setError("Choose a start time in the future.");

    setSubmitting(true);
    setError(null);
    const input = {
      userId: staffId,
      startsAt: startsAt.toISOString(),
      endsAt: endsAt.toISOString(),
      unit,
    };
    const result = shift ? await updateShift(shift.id, input) : await createShift(input);
    if (result.ok) {
      onDone(shift ? "Shift updated." : "Shift added to the schedule.");
    } else {
      setError(result.error);
      setSubmitting(false);
    }
  }

  return (
    <Modal title={shift ? "Edit shift" : "Add a shift"} onClose={onClose}>
      <div className="space-y-4">
        <div>
          <label htmlFor={ids.staff} className="mb-1.5 block text-sm font-medium text-slate-800">
            Staff member
          </label>
          <select
            id={ids.staff}
            value={staffId}
            onChange={(e) => setStaffId(e.target.value)}
            className={fieldClass}
          >
            <option value="">Choose someone</option>
            {staff.map((s) => (
              <option key={s.id} value={s.id}>
                {s.full_name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor={ids.date} className="mb-1.5 block text-sm font-medium text-slate-800">
            Date
          </label>
          <input
            id={ids.date}
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className={fieldClass}
          />
        </div>

        <fieldset>
          <legend className="mb-1.5 text-sm font-medium text-slate-800">Shift times</legend>
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((p) => {
              const active = start === p.start && end === p.end;
              return (
                <button
                  key={p.label}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setStart(p.start);
                    setEnd(p.end);
                  }}
                  className={`rounded-lg border px-3 py-1.5 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal-700/25 ${
                    active
                      ? "border-teal-700 bg-teal-50 text-teal-900"
                      : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <span className="block font-medium">{p.label}</span>
                  <span className="block text-xs text-slate-500">{p.hint}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-3 grid grid-cols-2 gap-3">
            <div>
              <label htmlFor={ids.start} className="mb-1.5 block text-sm text-slate-600">
                Starts
              </label>
              <input
                id={ids.start}
                type="time"
                value={start}
                onChange={(e) => setStart(e.target.value)}
                className={fieldClass}
              />
            </div>
            <div>
              <label htmlFor={ids.end} className="mb-1.5 block text-sm text-slate-600">
                Ends
              </label>
              <input
                id={ids.end}
                type="time"
                value={end}
                onChange={(e) => setEnd(e.target.value)}
                className={fieldClass}
              />
            </div>
          </div>

          {overnight && endsAt && (
            <p className="mt-2 text-sm text-slate-600">
              Runs overnight and ends the next day at {formatTime(endsAt.toISOString())}.
            </p>
          )}
        </fieldset>

        <div>
          <label htmlFor={ids.unit} className="mb-1.5 block text-sm font-medium text-slate-800">
            Unit <span className="font-normal text-slate-500">(optional)</span>
          </label>
          <input
            id={ids.unit}
            list={ids.units}
            value={unit}
            maxLength={60}
            onChange={(e) => setUnit(e.target.value)}
            placeholder="For example, ICU"
            className={fieldClass}
          />
          <datalist id={ids.units}>
            {UNIT_SUGGESTIONS.map((u) => (
              <option key={u} value={u} />
            ))}
          </datalist>
        </div>
      </div>

      {error && (
        <div className="mt-4">
          <Banner variant="error" message={error} onDismiss={() => setError(null)} />
        </div>
      )}

      <div className={dialogFooter}>
        <button type="button" onClick={onClose} className={secondaryBtn}>
          Cancel
        </button>
        <button type="button" onClick={submit} disabled={submitting} className={primaryBtn}>
          {submitting && (
            <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
          )}
          {submitting ? "Saving" : shift ? "Save changes" : "Add shift"}
        </button>
      </div>
    </Modal>
  );
}
