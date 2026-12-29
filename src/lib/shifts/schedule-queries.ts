import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { ScheduleShift, StaffMember } from "./types";

export type ScheduleData = {
  shifts: ScheduleShift[];
  staff: StaffMember[];
  error: string | null;
};

/**
 * Everyone's shifts for a month, plus the staff list for the "add shift" form.
 * The range is padded by a day on each side because the browser groups shifts by
 * the viewer's local date, which can differ from UTC.
 */
export async function getSchedule(year: number, month: number): Promise<ScheduleData> {
  const supabase = await createClient();

  const DAY = 24 * 60 * 60 * 1000;
  const from = new Date(Date.UTC(year, month - 1, 1) - DAY).toISOString();
  const to = new Date(Date.UTC(year, month, 1) + DAY).toISOString();

  const [shiftsRes, requestsRes, staffRes] = await Promise.all([
    supabase
      .from("shifts")
      .select("id, user_id, starts_at, ends_at, unit")
      .gte("starts_at", from)
      .lt("starts_at", to)
      .order("starts_at", { ascending: true })
      .limit(1000),
    supabase
      .from("shift_requests")
      .select("shift_id, target_shift_id")
      .in("status", ["open", "pending_approval"]),
    supabase
      .from("profiles")
      .select("id, full_name")
      .eq("role", "regular_user")
      .order("full_name", { ascending: true }),
  ]);

  const failed = shiftsRes.error || requestsRes.error || staffRes.error;
  if (failed) {
    console.error(
      "Could not load the schedule:",
      shiftsRes.error?.message,
      requestsRes.error?.message,
      staffRes.error?.message
    );
  }

  const busy = new Set<string>();
  for (const r of (requestsRes.data ?? []) as { shift_id: string; target_shift_id: string | null }[]) {
    busy.add(r.shift_id);
    if (r.target_shift_id) busy.add(r.target_shift_id);
  }

  const shifts = ((shiftsRes.data ?? []) as Omit<ScheduleShift, "hasActiveRequest">[]).map((s) => ({
    ...s,
    hasActiveRequest: busy.has(s.id),
  }));

  const staff = ((staffRes.data ?? []) as { id: string; full_name: string | null }[]).map((p) => ({
    id: p.id,
    full_name: p.full_name ?? "Unnamed staff member",
  }));

  return {
    shifts,
    staff,
    error: failed ? "We couldn't load the schedule. Refresh the page to try again." : null,
  };
}
