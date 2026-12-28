"use client";

import { useId, useState } from "react";
import { Loader2 } from "lucide-react";
import { decideRequest } from "@/app/admin/actions";
import Banner from "@/components/ui/banner";
import Modal from "@/components/shifts/modal";
import {
  dangerBtn,
  dialogFooter,
  primaryBtn,
  secondaryBtn,
  textareaClass,
} from "@/components/shifts/styles";
import type { AdminRequest } from "@/lib/shifts/types";
import { requestTitle } from "./request-details";

export default function DecideDialog({
  request,
  approve,
  names,
  onClose,
  onDone,
}: {
  request: AdminRequest;
  approve: boolean;
  names: Record<string, string>;
  onClose: () => void;
  onDone: (message: string) => void;
}) {
  const noteId = useId();
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const noteMissing = !approve && note.trim().length === 0;

  const consequence = approve
    ? "The shifts change hands straight away and both people are notified."
    : request.type === "post"
      ? "The shift goes back on the open board. Both people are told why."
      : "Both shifts stay exactly as they are. Both people are told why.";

  async function submit() {
    if (noteMissing) return;
    setSubmitting(true);
    setError(null);
    const result = await decideRequest(request.id, approve, note);
    if (result.ok) {
      onDone(
        approve
          ? "Request approved. The schedule has been updated."
          : "Request declined. The people involved have been notified."
      );
    } else {
      setError(result.error);
      setSubmitting(false);
    }
  }

  return (
    <Modal title={approve ? "Approve this request?" : "Decline this request?"} onClose={onClose}>
      <p className="text-base font-medium text-slate-900">{requestTitle(request, names)}</p>
      <p className="mt-1 text-base text-slate-600">{consequence}</p>

      <div className="mt-5">
        <label htmlFor={noteId} className="mb-1.5 block text-sm font-medium text-slate-800">
          {approve ? (
            <>
              Note <span className="font-normal text-slate-500">(optional)</span>
            </>
          ) : (
            "Reason for declining"
          )}
        </label>
        <textarea
          id={noteId}
          rows={3}
          maxLength={500}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          aria-required={!approve}
          placeholder={
            approve ? "Anything the team should know" : "Explain why, so they can plan around it"
          }
          className={textareaClass}
        />
        {!approve && (
          <p className="mt-1.5 text-sm text-slate-500">
            Required. This note is shown to the people involved.
          </p>
        )}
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
        <button
          type="button"
          onClick={submit}
          disabled={submitting || noteMissing}
          className={approve ? primaryBtn : dangerBtn}
        >
          {submitting && (
            <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
          )}
          {submitting ? "Saving" : approve ? "Approve" : "Decline"}
        </button>
      </div>
    </Modal>
  );
}
