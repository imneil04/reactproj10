"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/auth/session";
import type { SwapOption } from "@/lib/shifts/types";

export type ActionResult = { ok: true } | { ok: false; error: string };

type DbError = { code?: string; message: string };

/**
 * Our database functions raise readable messages (error code P0001),
 * so those are safe to show. Anything else gets a generic message.
 */
function friendly(error: DbError): string {
  console.error("Shift action failed:", error.code, error.message);
  return error.code === "P0001"
    ? error.message
    : "Something went wrong. Please try again.";
}

const cleanNote = (note: string) => note.trim().slice(0, 500);

/** Coworkers' upcoming shifts that the user could offer to swap for. */
export async function getSwapOptions(): Promise<
  { ok: true; options: SwapOption[] } | { ok: false; error: string }
> {
  const user = await requireUser();
  const supabase = await createClient();

  const [shiftsRes, teamRes] = await Promise.all([
    supabase
      .from("shifts")
      .select("id, user_id, starts_at, ends_at, unit")
      .neq("user_id", user.id)
      .gt("starts_at", new Date().toISOString())
      .order("starts_at", { ascending: true })
      .limit(60),
    supabase.rpc("team_directory"),
  ]);

  if (shiftsRes.error) return { ok: false, error: friendly(shiftsRes.error) };

  const names = new Map<string, string>();
  for (const p of (teamRes.data ?? []) as { id: string; full_name: string | null }[]) {
    if (p.full_name) names.set(p.id, p.full_name);
  }

  const options = (shiftsRes.data ?? []).map((s) => ({
    ...s,
    owner_name: names.get(s.user_id) ?? "A coworker",
  })) as SwapOption[];

  return { ok: true, options };
}

export async function requestSwap(
  shiftId: string,
  targetShiftId: string,
  note: string
): Promise<ActionResult> {
  await requireUser();
  const supabase = await createClient();
  const { error } = await supabase.rpc("request_swap", {
    p_shift_id: shiftId,
    p_target_shift_id: targetShiftId,
    p_note: cleanNote(note),
  });
  if (error) return { ok: false, error: friendly(error) };
  revalidatePath("/dashboard");
  return { ok: true };
}

export async function postShift(shiftId: string, note: string): Promise<ActionResult> {
  await requireUser();
  const supabase = await createClient();
  const { error } = await supabase.rpc("post_shift", {
    p_shift_id: shiftId,
    p_note: cleanNote(note),
  });
  if (error) return { ok: false, error: friendly(error) };
  revalidatePath("/dashboard");
  return { ok: true };
}

export async function cancelRequest(requestId: string): Promise<ActionResult> {
  await requireUser();
  const supabase = await createClient();
  const { error } = await supabase.rpc("cancel_request", { p_request_id: requestId });
  if (error) return { ok: false, error: friendly(error) };
  revalidatePath("/dashboard");
  return { ok: true };
}

export async function pickUpShift(requestId: string): Promise<ActionResult> {
  await requireUser();
  const supabase = await createClient();
  const { error } = await supabase.rpc("pick_up_shift", { p_request_id: requestId });
  if (error) return { ok: false, error: friendly(error) };
  revalidatePath("/dashboard");
  return { ok: true };
}
