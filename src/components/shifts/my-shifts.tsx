"use client";

import { useState } from "react";
import { ArrowLeftRight, CalendarDays, Megaphone } from "lucide-react";
import Banner from "@/components/ui/banner";
import { isActive, type ShiftRequest, type ShiftRow } from "@/lib/shifts/types";
import CancelDialog from "./cancel-dialog";
import { ShiftWhen } from "./local-time";
import PostDialog from "./post-dialog";
import StatusChip from "./status-chip";
import { smallBtn, smallDangerBtn } from "./styles";
import SwapDialog from "./swap-dialog";

type Dialog =
  | { mode: "swap"; shift: ShiftRow }
  | { mode: "post"; shift: ShiftRow }
  | { mode: "cancel"; request: ShiftRequest }
  | null;

export default function MyShifts({
  shifts,
  requests,
  userId,
  names,
}: {
  shifts: ShiftRow[];
  requests: ShiftRequest[];
  userId: string;
  names: Record<string, string>;
}) {
  const [dialog, setDialog] = useState<Dialog>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Which of my shifts are already part of an open or pending request
  const activeByShift = new Map<string, ShiftRequest>();
  for (const r of requests) {
    if (!isActive(r.status)) continue;
    if (r.shift) activeByShift.set(r.shift.id, r);
    if (r.target_shift) activeByShift.set(r.target_shift.id, r);
  }

  function finish(message: string) {
    setDialog(null);
    setNotice(message);
  }

  return (
    <section
      aria-labelledby="my-shifts-heading"
      className="rounded-2xl border border-slate-200 bg-white/80 p-6 backdrop-blur-sm"
    >
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-50 text-teal-800">
          <CalendarDays className="h-5 w-5" aria-hidden="true" />
        </div>
        <h2 id="my-shifts-heading" className="text-base font-semibold text-slate-900">
          My shifts
        </h2>
      </div>

      {notice && (
        <div className="mt-5">
          <Banner variant="success" message={notice} onDismiss={() => setNotice(null)} />
        </div>
      )}

      {shifts.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed border-slate-300 px-4 py-8 text-center">
          <p className="text-sm font-medium text-slate-800">No upcoming shifts</p>
          <p className="mx-auto mt-1 max-w-xs text-sm text-slate-600">
            When your schedule is published, your shifts will show here.
          </p>
        </div>
      ) : (
        <ul className="mt-5 space-y-3">
          {shifts.map((shift) => {
            const active = activeByShift.get(shift.id);
            const iAmRequester = active?.requester_id === userId;
            const requesterName = active ? names[active.requester_id] ?? "A coworker" : "";

            return (
              <li
                key={shift.id}
                className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <ShiftWhen startsAt={shift.starts_at} endsAt={shift.ends_at} />
                  {shift.unit && <p className="mt-1 text-sm text-slate-600">{shift.unit}</p>}
                  {active && (
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <StatusChip status={active.status} />
                      <span className="text-sm text-slate-600">
                        {iAmRequester
                          ? active.type === "swap"
                            ? "Swap requested"
                            : active.status === "open"
                              ? "Posted for pickup"
                              : `Picked up by ${names[active.counterpart_id ?? ""] ?? "a coworker"}`
                          : `${requesterName} asked to swap with this shift`}
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  {!active && (
                    <>
                      <button
                        type="button"
                        className={smallBtn}
                        onClick={() => setDialog({ mode: "swap", shift })}
                      >
                        <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
                        Swap
                      </button>
                      <button
                        type="button"
                        className={smallBtn}
                        onClick={() => setDialog({ mode: "post", shift })}
                      >
                        <Megaphone className="h-4 w-4" aria-hidden="true" />
                        Post for pickup
                      </button>
                    </>
                  )}
                  {active && iAmRequester && (
                    <button
                      type="button"
                      className={smallDangerBtn}
                      onClick={() => setDialog({ mode: "cancel", request: active })}
                    >
                      Cancel request
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {dialog?.mode === "swap" && (
        <SwapDialog shift={dialog.shift} onClose={() => setDialog(null)} onDone={finish} />
      )}
      {dialog?.mode === "post" && (
        <PostDialog shift={dialog.shift} onClose={() => setDialog(null)} onDone={finish} />
      )}
      {dialog?.mode === "cancel" && (
        <CancelDialog
          request={dialog.request}
          names={names}
          onClose={() => setDialog(null)}
          onDone={finish}
        />
      )}
    </section>
  );
}
