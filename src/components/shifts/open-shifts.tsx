"use client";

import { useState } from "react";
import { CalendarPlus, ClipboardList } from "lucide-react";
import Banner from "@/components/ui/banner";
import type { ShiftRequest } from "@/lib/shifts/types";
import { ShiftWhen } from "./local-time";
import PickUpDialog from "./pickup-dialog";
import { smallBtn } from "./styles";

/** The open board: shifts coworkers have posted that anyone can pick up. */
export default function OpenShifts({
  posts,
  names,
}: {
  posts: ShiftRequest[];
  names: Record<string, string>;
}) {
  const [selected, setSelected] = useState<ShiftRequest | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  function finish(message: string) {
    setSelected(null);
    setNotice(message);
  }

  return (
    <section
      aria-labelledby="open-shifts-heading"
      className="rounded-2xl border border-slate-200 bg-white/80 p-6 backdrop-blur-sm"
    >
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-50 text-teal-800">
          <ClipboardList className="h-[18px] w-[18px]" aria-hidden="true" />
        </div>
        <h2 id="open-shifts-heading" className="text-base font-semibold text-slate-900">
          Open shifts
        </h2>
      </div>

      {notice && (
        <div className="mt-5">
          <Banner variant="success" message={notice} onDismiss={() => setNotice(null)} />
        </div>
      )}

      {posts.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed border-slate-300 px-4 py-8 text-center">
          <p className="text-sm font-medium text-slate-800">No open shifts right now</p>
          <p className="mx-auto mt-1 max-w-xs text-sm text-slate-600">
            Shifts that need cover will be listed here so you can pick them up.
          </p>
        </div>
      ) : (
        <ul className="mt-5 space-y-3">
          {posts.map((post) => {
            const shift = post.shift;
            if (!shift) return null;
            const posterName = names[post.requester_id] ?? "A coworker";

            return (
              <li key={post.id} className="rounded-xl border border-slate-200 bg-white p-4">
                <p className="text-sm font-medium text-slate-500">Posted by {posterName}</p>
                <div className="mt-1">
                  <ShiftWhen startsAt={shift.starts_at} endsAt={shift.ends_at} />
                </div>
                {shift.unit && <p className="mt-1 text-sm text-slate-600">{shift.unit}</p>}
                {post.note && (
                  <p className="mt-2 text-sm text-slate-600">
                    <span className="text-slate-500">Note: </span>
                    {post.note}
                  </p>
                )}
                <button
                  type="button"
                  className={`${smallBtn} mt-3`}
                  onClick={() => setSelected(post)}
                >
                  <CalendarPlus className="h-4 w-4" aria-hidden="true" />
                  Pick up
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {selected && (
        <PickUpDialog
          post={selected}
          posterName={names[selected.requester_id] ?? "A coworker"}
          onClose={() => setSelected(null)}
          onDone={finish}
        />
      )}
    </section>
  );
}
