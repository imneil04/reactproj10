"use client";

import { useEffect, useId, useState } from "react";
import { Loader2 } from "lucide-react";
import Banner from "@/components/ui/banner";
import { getSwapOptions, requestSwap } from "@/app/dashboard/actions";
import type { ShiftRow, SwapOption } from "@/lib/shifts/types";
import Modal from "./modal";
import { ShiftWhen } from "./local-time";
import { dialogFooter, primaryBtn, secondaryBtn, textareaClass } from "./styles";

export default function SwapDialog({
  shift,
  onClose,
  onDone,
}: {
  shift: ShiftRow;
  onClose: () => void;
  onDone: (message: string) => void;
}) {
  const noteId = useId();
  const [options, setOptions] = useState<SwapOption[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    getSwapOptions().then((result) => {
      if (cancelled) return;
      if (result.ok) setOptions(result.options);
      else setLoadError(result.error);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  async function submit() {
    if (!selected) return;
    setSubmitting(true);
    setError(null);
    const result = await requestSwap(shift.id, selected, note);
    if (result.ok) {
      onDone("Swap request sent. It is waiting for admin approval.");
    } else {
      setError(result.error);
      setSubmitting(false);
    }
  }

  return (
    <Modal title="Swap this shift" onClose={onClose}>
      <div className="rounded-xl bg-slate-50 p-4">
        <p className="text-sm text-slate-500">Your shift</p>
        <div className="mt-1">
          <ShiftWhen startsAt={shift.starts_at} endsAt={shift.ends_at} layout="inline" />
        </div>
        {shift.unit && <p className="mt-0.5 text-sm text-slate-600">{shift.unit}</p>}
      </div>

      <fieldset className="mt-5">
        <legend className="text-sm font-medium text-slate-800">
          Choose a coworker&rsquo;s shift to trade for
        </legend>

        <div className="mt-2">
          {loadError ? (
            <Banner variant="error" message={loadError} />
          ) : options === null ? (
            <div className="space-y-2" aria-busy="true">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="h-16 animate-pulse rounded-xl bg-slate-100 motion-reduce:animate-none"
                />
              ))}
            </div>
          ) : options.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-300 px-4 py-6 text-center text-sm text-slate-600">
              No coworker shifts are available to swap with right now.
            </p>
          ) : (
            <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
              {options.map((option) => {
                const checked = selected === option.id;
                return (
                  <label
                    key={option.id}
                    className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition-colors ${
                      checked
                        ? "border-teal-700 bg-teal-50"
                        : "border-slate-200 bg-white hover:bg-slate-50"
                    }`}
                  >
                    <input
                      type="radio"
                      name="swap-target"
                      value={option.id}
                      checked={checked}
                      onChange={() => setSelected(option.id)}
                      className="mt-1 h-4 w-4 accent-teal-700"
                    />
                    <span className="min-w-0 text-sm">
                      <span className="block font-semibold text-slate-900">
                        {option.owner_name}
                      </span>
                      <ShiftWhen
                        startsAt={option.starts_at}
                        endsAt={option.ends_at}
                        layout="inline"
                      />
                      {option.unit && (
                        <span className="block text-slate-600">{option.unit}</span>
                      )}
                    </span>
                  </label>
                );
              })}
            </div>
          )}
        </div>
      </fieldset>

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
          placeholder="Anything your coworker and the admin should know"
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
        <button
          type="button"
          onClick={submit}
          disabled={!selected || submitting}
          className={primaryBtn}
        >
          {submitting && (
            <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
          )}
          {submitting ? "Sending" : "Send swap request"}
        </button>
      </div>
    </Modal>
  );
}
