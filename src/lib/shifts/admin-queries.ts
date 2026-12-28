import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { AdminRequest } from "./types";

const SELECT = `
  id, type, status, note, decision_note, created_at, requester_id, counterpart_id,
  decided_by, decided_at,
  shift:shifts!shift_id (id, starts_at, ends_at, unit),
  target_shift:shifts!target_shift_id (id, starts_at, ends_at, unit)
`;

export type AdminData = {
  pending: AdminRequest[];
  history: AdminRequest[];
  names: Record<string, string>;
  error: string | null;
};

/** Requests waiting for a decision, plus the most recent decisions. Admins only (enforced by the database). */
export async function getAdminRequests(): Promise<AdminData> {
  const supabase = await createClient();

  const [pendingRes, historyRes, teamRes] = await Promise.all([
    supabase
      .from("shift_requests")
      .select(SELECT)
      .eq("status", "pending_approval")
      .order("created_at", { ascending: true }) // oldest first, so nothing gets forgotten
      .limit(100),
    supabase
      .from("shift_requests")
      .select(SELECT)
      .in("status", ["approved", "rejected"])
      .order("decided_at", { ascending: false })
      .limit(50),
    supabase.rpc("team_directory"),
  ]);

  const names: Record<string, string> = {};
  for (const person of (teamRes.data ?? []) as { id: string; full_name: string | null }[]) {
    if (person.full_name) names[person.id] = person.full_name;
  }

  const failed = pendingRes.error || historyRes.error;
  if (failed) {
    console.error("Could not load admin requests:", pendingRes.error?.message, historyRes.error?.message);
  }

  return {
    pending: (pendingRes.data ?? []) as unknown as AdminRequest[],
    history: (historyRes.data ?? []) as unknown as AdminRequest[],
    names,
    error: failed ? "We couldn't load the requests. Refresh the page to try again." : null,
  };
}
