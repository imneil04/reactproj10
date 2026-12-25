import { ArrowLeftRight } from "lucide-react";
import type { ReactNode } from "react";
import type { ShiftRequest, ShiftRow } from "@/lib/shifts/types";
import { ShiftWhen } from "./local-time";
import StatusChip from "./status-chip";

function Line({ label, shift }: { label: string; shift: ShiftRow | null }) {
  if (!shift) return null;
  return (
    <p className="mt-2 text-sm">
      <span className="text-slate-500">{label}: </span>
      <ShiftWhen startsAt={shift.starts_at} endsAt={shift.ends_at} layout="inline" />
    </p>
  );
}

function summary(r: ShiftRequest, userId: string, names: Record<string, string>): ReactNode {
  const requester = names[r.requester_id] ?? "A coworker";
  const counterpart = r.counterpart_id ? names[r.counterpart_id] ?? "A coworker" : null;
  const mine = r.requester_id === userId;

  if (r.type === "swap") {
    return mine
      ? `You asked ${counterpart} to swap shifts`
      : `${requester} asked to swap shifts with you`;
  }
  if (mine) {
    if (r.status === "open") return "You posted a shift for pickup";
    if (r.status === "pending_approval") return `${counterpart} picked up your shift`;
    if (r.status === "approved") return `${counterpart} took over your shift`;
    return `${counterpart}'s pickup of your shift was declined`;
  }
  return `You picked up ${requester}'s shift`;
}

/** Requests the signed-in user made or is part of, newest first. */
export default function RequestsPanel({
  requests,
  userId,
  names,
}: {
  requests: ShiftRequest[];
  userId: string;
  names: Record<string, string>;
}) {
  return (
    <section
      aria-labelledby="requests-heading"
      className="rounded-2xl border border-slate-200 bg-white/80 p-6 backdrop-blur-sm"
    >
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-50 text-teal-800">
          <ArrowLeftRight className="h-[18px] w-[18px]" aria-hidden="true" />
        </div>
        <h2 id="requests-heading" className="text-base font-semibold text-slate-900">
          Your requests
        </h2>
      </div>

      {requests.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed border-slate-300 px-4 py-8 text-center">
          <p className="text-sm font-medium text-slate-800">No requests yet</p>
          <p className="mx-auto mt-1 max-w-xs text-sm text-slate-600">
            Swaps and posted shifts you are part of will show here with their status.
          </p>
        </div>
      ) : (
        <ul className="mt-5 space-y-3">
          {requests.map((r) => {
            const mine = r.requester_id === userId;
            // Show shifts from the viewer's point of view: what they give and what they get
            const giving = r.type === "swap" ? (mine ? r.shift : r.target_shift) : mine ? r.shift : null;
            const getting = r.type === "swap" ? (mine ? r.target_shift : r.shift) : mine ? null : r.shift;

            return (
              <li key={r.id} className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-medium text-slate-900">{summary(r, userId, names)}</p>
                  <StatusChip status={r.status} />
                </div>

                <Line label="Giving" shift={giving} />
                <Line label="Getting" shift={getting} />

                {r.note && (
                  <p className="mt-2 text-sm text-slate-600">
                    <span className="text-slate-500">Note: </span>
                    {r.note}
                  </p>
                )}
                {r.status === "rejected" && r.decision_note && (
                  <p className="mt-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-900">
                    <span className="font-medium">Admin note: </span>
                    {r.decision_note}
                  </p>
                )}
                {r.status === "rejected" && r.type === "post" && mine && (
                  <p className="mt-2 text-sm text-slate-600">
                    Your shift went back on the open board.
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
