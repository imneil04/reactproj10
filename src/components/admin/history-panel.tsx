import { History } from "lucide-react";
import { LocalDateTime } from "@/components/shifts/local-time";
import StatusChip from "@/components/shifts/status-chip";
import type { AdminRequest } from "@/lib/shifts/types";
import RequestDetails, { requestTitle } from "./request-details";

/** Past decisions, newest first. The list scrolls once it gets long. */
export default function HistoryPanel({
  requests,
  names,
}: {
  requests: AdminRequest[];
  names: Record<string, string>;
}) {
  return (
    <section
      aria-labelledby="history-heading"
      className="rounded-2xl border border-slate-200 bg-white/80 p-6 backdrop-blur-sm"
    >
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-50 text-teal-800">
          <History className="h-[18px] w-[18px]" aria-hidden="true" />
        </div>
        <h2 id="history-heading" className="text-base font-semibold text-slate-900">
          Decision history
        </h2>
      </div>

      {requests.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed border-slate-300 px-4 py-8 text-center">
          <p className="text-sm font-medium text-slate-800">No decisions yet</p>
          <p className="mx-auto mt-1 max-w-xs text-sm text-slate-600">
            Approved and declined requests will be listed here.
          </p>
        </div>
      ) : (
        // Focusable so keyboard users can scroll it with the arrow keys
        <div
          role="region"
          aria-label="Past decisions, scrollable"
          tabIndex={0}
          className="mt-5 max-h-[32rem] overflow-y-auto rounded-xl pr-1 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal-700/25"
        >
          <ul className="space-y-3">
            {requests.map((r) => (
              <li key={r.id} className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <p className="min-w-0 text-sm font-medium text-slate-900">
                    {requestTitle(r, names)}
                  </p>
                  <StatusChip status={r.status} />
                </div>

                <RequestDetails request={r} names={names} layout="lines" />

                {r.decision_note && (
                  <p className="mt-2 text-sm text-slate-600">
                    <span className="text-slate-500">Admin note: </span>
                    {r.decision_note}
                  </p>
                )}

                <p className="mt-2 text-xs text-slate-500">
                  {r.decided_by ? `Decided by ${names[r.decided_by] ?? "an admin"}` : "Decided"}
                  {r.decided_at && (
                    <>
                      {", "}
                      <LocalDateTime iso={r.decided_at} />
                    </>
                  )}
                </p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
