"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import Banner from "@/components/ui/banner";
import { pickUpShift } from "@/app/dashboard/actions";
import type { ShiftRequest } from "@/lib/shifts/types";
import Modal from "./modal";
import { ShiftWhen } from "./local-time";
import { dialogFooter, primaryBtn, secondaryBtn } from "./styles";

export default function PickUpDialog({
  post,
  posterName,
  onClose,
  onDone,
}: {
  post: ShiftRequest;
  posterName: string;
  onClose: () => void;
  onDone: (message: string) => void;
}) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const shift = post.shift;

  async function submit() {
    setSubmitting(true);
    setError(null);
    const result = await pickUpShift(post.id);
    if (result.ok) {
      onDone(`Pickup requested. ${posterName} has been told, and an admin will review it.`);
    } else {
      setError(result.error);
      setSubmitting(false);
    }
  }

  return (
    <Modal title="Pick up this shift?" onClose={onClose}>
      {shift && (
        <div className="rounded-xl bg-slate-50 p-4">
          <p className="text-sm text-slate-500">Posted by {posterName}</p>
          <div className="mt-1">
            <ShiftWhen startsAt={shift.starts_at} endsAt={shift.ends_at} layout="inline" />
          </div>
          {shift.unit && <p className="mt-0.5 text-sm text-slate-600">{shift.unit}</p>}
          {post.note && (
            <p className="mt-2 text-sm text-slate-600">
              <span className="text-slate-500">Note: </span>
              {post.note}
            </p>
          )}
        </div>
      )}

      <p className="mt-4 text-base text-slate-600">
        The shift is not yours until an admin approves it. {posterName} is notified
        as soon as you pick it up.
      </p>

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
          {submitting ? "Requesting" : "Pick up shift"}
        </button>
      </div>
    </Modal>
  );
}
