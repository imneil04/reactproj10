"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { deleteShift } from "@/app/admin/schedule/actions";
import Banner from "@/components/ui/banner";
import Modal from "@/components/shifts/modal";
import { dangerBtn, dialogFooter, secondaryBtn } from "@/components/shifts/styles";
import { formatDayLong, formatRange, dayKeyOfIso } from "@/lib/shifts/format";
import type { ScheduleShift } from "@/lib/shifts/types";

export default function DeleteShiftDialog({
  shift,
  staffName,
  onClose,
  onDone,
}: {
  shift: ScheduleShift;
  staffName: string;
  onClose: () => void;
  onDone: (message: string) => void;
}) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    setSubmitting(true);
    setError(null);
    const result = await deleteShift(shift.id);
    if (result.ok) {
      onDone("Shift removed from the schedule.");
    } else {
      setError(result.error);
      setSubmitting(false);
    }
  }

  return (
    <Modal title="Remove this shift?" onClose={onClose}>
      <p className="text-base text-slate-900">
        <span className="font-semibold">{staffName}</span>
        {", "}
        {formatDayLong(dayKeyOfIso(shift.starts_at))}, {formatRange(shift.starts_at, shift.ends_at)}
      </p>
      <p className="mt-2 text-base text-slate-600">
        The shift comes off their schedule. Any past swap or pickup history for this shift is
        removed too.
      </p>

      {error && (
        <div className="mt-4">
          <Banner variant="error" message={error} onDismiss={() => setError(null)} />
        </div>
      )}

      <div className={dialogFooter}>
        <button type="button" onClick={onClose} className={secondaryBtn}>
          Keep shift
        </button>
        <button type="button" onClick={submit} disabled={submitting} className={dangerBtn}>
          {submitting && (
            <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
          )}
          {submitting ? "Removing" : "Remove shift"}
        </button>
      </div>
    </Modal>
  );
}
