import type { ReactNode } from "react";
import { ShiftWhen } from "@/components/shifts/local-time";
import type { AdminRequest, ShiftRow } from "@/lib/shifts/types";

function who(id: string | null, names: Record<string, string>) {
  return (id && names[id]) || "A coworker";
}

/** One-line description of what the request is. */
export function requestTitle(r: AdminRequest, names: Record<string, string>): string {
  const requester = who(r.requester_id, names);
  const other = who(r.counterpart_id, names);
  return r.type === "swap"
    ? `Swap: ${requester} and ${other}`
    : `Pickup: ${requester}'s shift, picked up by ${other}`;
}

function Card({ label, shift }: { label: string; shift: ShiftRow | null }) {
  return (
    <div className="rounded-xl bg-slate-50 p-3">
      <p className="text-sm text-slate-500">{label}</p>
      {shift ? (
        <div className="mt-1">
          <ShiftWhen startsAt={shift.starts_at} endsAt={shift.ends_at} />
          {shift.unit && <p className="mt-0.5 text-sm text-slate-600">{shift.unit}</p>}
        </div>
      ) : (
        <p className="mt-1 text-sm text-slate-500">Shift unavailable</p>
      )}
    </div>
  );
}

function Line({ label, shift }: { label: ReactNode; shift: ShiftRow | null }) {
  if (!shift) return null;
  return (
    <p className="mt-1.5 text-sm">
      <span className="text-slate-500">{label} </span>
      <ShiftWhen startsAt={shift.starts_at} endsAt={shift.ends_at} layout="inline" />
    </p>
  );
}

/**
 * Who gives which shift.
 * "cards" for the roomy pending queue, "lines" for the narrow history column.
 */
export default function RequestDetails({
  request: r,
  names,
  layout,
}: {
  request: AdminRequest;
  names: Record<string, string>;
  layout: "cards" | "lines";
}) {
  const requester = who(r.requester_id, names);
  const other = who(r.counterpart_id, names);
  // For a swap the second person gives the target shift; for a pickup they only receive
  const otherShift = r.type === "swap" ? r.target_shift : null;

  if (layout === "lines") {
    return (
      <div>
        <Line label={`${requester} gives:`} shift={r.shift} />
        {otherShift && <Line label={`${other} gives:`} shift={otherShift} />}
      </div>
    );
  }

  return (
    <div className="mt-3 grid gap-3 sm:grid-cols-2">
      <Card label={`${requester} gives`} shift={r.shift} />
      {r.type === "swap" ? (
        <Card label={`${other} gives`} shift={otherShift} />
      ) : (
        <div className="flex items-center rounded-xl border border-dashed border-slate-300 p-3">
          <p className="text-sm text-slate-600">
            <span className="font-medium text-slate-900">{other}</span> picked this shift up.
          </p>
        </div>
      )}
    </div>
  );
}
