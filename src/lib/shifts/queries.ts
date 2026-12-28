import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { ShiftRequest, ShiftRow } from "./types";

const REQUEST_SELECT = `
  id, type, status, note, decision_note, created_at, requester_id, counterpart_id,
  shift:shifts!shift_id (id, starts_at, ends_at, unit),
  target_shift:shifts!target_shift_id (id, starts_at, ends_at, unit)
`;

export type DashboardShifts = {
  shifts: ShiftRow[];
  requests: ShiftRequest[];
  /** Shifts coworkers have posted that this user could pick up */
  openPosts: ShiftRequest[];
  /** user id -> full name, for showing who a request involves */
  names: Record<string, string>;
  error: string | null;
};

/** Everything the dashboard needs about the signed-in user's shifts. */
export async function getDashboardShifts(userId: string): Promise<DashboardShifts> {
  const supabase = await createClient();
  const nowIso = new Date().toISOString();

  const [shiftsRes, requestsRes, openRes, teamRes] = await Promise.all([
    supabase
      .from("shifts")
      .select("id, starts_at, ends_at, unit")
      .eq("user_id", userId)
      .gte("ends_at", nowIso) // includes a shift that is happening right now
      .order("starts_at", { ascending: true })
      .limit(30),
    supabase
      .from("shift_requests")
      .select(REQUEST_SELECT)
      .or(`requester_id.eq.${userId},counterpart_id.eq.${userId}`)
      .neq("status", "cancelled")
      .order("created_at", { ascending: false })
      .limit(15),
    supabase
      .from("shift_requests")
      .select(REQUEST_SELECT)
      .eq("type", "post")
      .eq("status", "open")
      .neq("requester_id", userId)
      .order("created_at", { ascending: false })
      .limit(50),
    supabase.rpc("team_directory"),
  ]);

  const names: Record<string, string> = {};
  for (const person of (teamRes.data ?? []) as { id: string; full_name: string | null }[]) {
    if (person.full_name) names[person.id] = person.full_name;
  }

  // Soonest first, and hide shifts that have already started
  const openPosts = ((openRes.data ?? []) as unknown as ShiftRequest[])
    .filter((r) => r.shift && new Date(r.shift.starts_at).getTime() > Date.now())
    .sort(
      (a, b) =>
        new Date(a.shift!.starts_at).getTime() - new Date(b.shift!.starts_at).getTime()
    );

  const failed = shiftsRes.error || requestsRes.error || openRes.error;
  if (failed) {
    console.error(
      "Could not load shifts:",
      shiftsRes.error?.message,
      requestsRes.error?.message,
      openRes.error?.message
    );
  }

  return {
    shifts: (shiftsRes.data ?? []) as ShiftRow[],
    requests: (requestsRes.data ?? []) as unknown as ShiftRequest[],
    openPosts,
    names,
    error: failed ? "We couldn't load your shifts. Refresh the page to try again." : null,
  };
}
