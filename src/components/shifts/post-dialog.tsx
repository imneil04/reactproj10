"use client";

import { useId, useState } from "react";
import { Loader2 } from "lucide-react";
import Banner from "@/components/ui/banner";
import { postShift } from "@/app/dashboard/actions";
import type { ShiftRow } from "@/lib/shifts/types";
import Modal from "./modal";
import { ShiftWhen } from "./local-time";
import { dialogFooter, primaryBtn, secondaryBtn, textareaClass } from "./styles";

export default function PostDialog({
  shift,
  onClose,
  onDone,
}: {
  shift: ShiftRow;
  onClose: () => void;
  onDone: (message: string) => void;
}) {
  const noteId = useId();
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    setSubmitting(true);
    setError(null);
    const result = await postShift(shift.id, note);
    if (result.ok) {
      onDone("Your shift is on the open board. You will be notified when someone picks it up.");
    } else {
      setError(result.error);
      setSubmitting(false);
    }
  }

  return (
    <Modal title="Post this shift for pickup" onClose={onClose}>
      <div className="rounded-xl bg-slate-50 p-4">
        <ShiftWhen startsAt={shift.starts_at} endsAt={shift.ends_at} layout="inline" />
        {shift.unit && <p className="mt-0.5 text-sm text-slate-600">{shift.unit}</p>}
      </div>

      <p className="mt-4 text-base text-slate-600">
        Coworkers will see this shift on the open board. When someone picks it up, you
        are notified and an admin approves the change. Until then, the shift stays yours.
      </p>

      <div className="mt-5">
        <label htmlFor={noteId} className="mb-1.5 block text-sm font-medium text-slate-800">
          Note <span className="font-normal text-slate-500">(optional)</span>
        </label>
        <textarea
          id={noteId}
          rows={2}
          maxLength={500}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Anything people should know before picking it up"
          className={textareaClass}
        />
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
          {submitting ? "Posting" : "Post shift"}
        </button>
      </div>
    </Modal>
  );
}
