"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import Banner from "@/components/ui/banner";
import { cancelRequest } from "@/app/dashboard/actions";
import type { ShiftRequest } from "@/lib/shifts/types";
import Modal from "./modal";
import { dangerBtn, dialogFooter, secondaryBtn } from "./styles";

export default function CancelDialog({
  request,
  names,
  onClose,
  onDone,
}: {
  request: ShiftRequest;
  names: Record<string, string>;
  onClose: () => void;
  onDone: (message: string) => void;
}) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const other = request.counterpart_id ? names[request.counterpart_id] ?? "Your coworker" : null;

  let text: string;
  if (request.type === "swap") {
    text = `${other ?? "Your coworker"} will be told the swap is off. Both shifts stay exactly as they are.`;
  } else if (request.status === "pending_approval") {
    text = `${other ?? "The coworker who picked it up"} will be told the pickup is cancelled. The shift stays on your schedule.`;
  } else {
    text = "The shift comes off the open board and stays on your schedule.";
  }

  async function submit() {
    setSubmitting(true);
    setError(null);
    const result = await cancelRequest(request.id);
    if (result.ok) {
      onDone("Request cancelled.");
    } else {
      setError(result.error);
      setSubmitting(false);
    }
  }

  return (
    <Modal title="Cancel this request?" onClose={onClose}>
      <p className="text-base text-slate-600">{text}</p>

      {error && (
        <div className="mt-4">
          <Banner variant="error" message={error} onDismiss={() => setError(null)} />
        </div>
      )}

      <div className={dialogFooter}>
        <button type="button" onClick={onClose} className={secondaryBtn}>
          Keep request
        </button>
        <button type="button" onClick={submit} disabled={submitting} className={dangerBtn}>
          {submitting && (
            <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
          )}
          {submitting ? "Cancelling" : "Cancel request"}
        </button>
      </div>
    </Modal>
  );
}
