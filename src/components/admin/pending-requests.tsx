"use client";

import { useState } from "react";
import { Check, ClipboardCheck, X } from "lucide-react";
import Banner from "@/components/ui/banner";
import { smallBtn, smallDangerBtn } from "@/components/shifts/styles";
import type { AdminRequest } from "@/lib/shifts/types";
import DecideDialog from "./decide-dialog";
import RequestDetails, { requestTitle } from "./request-details";

type Choice = { request: AdminRequest; approve: boolean } | null;

/** The approvals queue: everything waiting for an admin decision. */
export default function PendingRequests({
  requests,
  names,
}: {
  requests: AdminRequest[];
  names: Record<string, string>;
}) {
  const [choice, setChoice] = useState<Choice>(null);
  const [notice, setNotice] = useState<string | null>(null);

  function finish(message: string) {
    setChoice(null);
    setNotice(message);
  }

  return (
    <section
      aria-labelledby="pending-heading"
      className="rounded-2xl border border-slate-200 bg-white/80 p-6 backdrop-blur-sm"
    >
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-50 text-teal-800">
          <ClipboardCheck className="h-5 w-5" aria-hidden="true" />
        </div>
        <h2 id="pending-heading" className="text-base font-semibold text-slate-900">
          Waiting for approval
        </h2>
        {requests.length > 0 && (
          <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-900">
            {requests.length}
          </span>
        )}
      </div>

      {notice && (
        <div className="mt-5">
          <Banner variant="success" message={notice} onDismiss={() => setNotice(null)} />
        </div>
      )}

      {requests.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed border-slate-300 px-4 py-10 text-center">
          <p className="text-sm font-medium text-slate-800">Nothing waiting</p>
          <p className="mx-auto mt-1 max-w-xs text-sm text-slate-600">
            New swaps and pickups show up here for you to approve or decline.
          </p>
        </div>
      ) : (
        <ul className="mt-5 space-y-4">
          {requests.map((r) => (
            <li key={r.id} className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-sm font-semibold text-slate-900">{requestTitle(r, names)}</p>

              <RequestDetails request={r} names={names} layout="cards" />

              {r.note && (
                <p className="mt-3 text-sm text-slate-600">
                  <span className="text-slate-500">Note from {names[r.requester_id] ?? "requester"}: </span>
                  {r.note}
                </p>
              )}

              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  className={smallBtn}
                  onClick={() => setChoice({ request: r, approve: true })}
                >
                  <Check className="h-4 w-4" aria-hidden="true" />
                  Approve
                </button>
                <button
                  type="button"
                  className={smallDangerBtn}
                  onClick={() => setChoice({ request: r, approve: false })}
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                  Decline
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {choice && (
        <DecideDialog
          request={choice.request}
          approve={choice.approve}
          names={names}
          onClose={() => setChoice(null)}
          onDone={finish}
        />
      )}
    </section>
  );
}
