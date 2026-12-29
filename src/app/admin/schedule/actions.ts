"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth/session";

export type ActionResult = { ok: true } | { ok: false; error: string };

export type ShiftInput = {
  userId: string;
  startsAt: string; // ISO timestamp
  endsAt: string;
  unit: string;
};

function friendly(error: { code?: string; message: string }): string {
  console.error("Schedule action failed:", error.code, error.message);
  // Our database functions raise readable messages (code P0001), so those are safe to show
  return error.code === "P0001" ? error.message : "Something went wrong. Please try again.";
}

const validDate = (iso: string) => !Number.isNaN(Date.parse(iso));

function refresh() {
  revalidatePath("/admin/schedule");
  revalidatePath("/dashboard");
}

export async function createShift(input: ShiftInput): Promise<ActionResult> {
  await requireRole("admin");
  if (!validDate(input.startsAt) || !validDate(input.endsAt)) {
    return { ok: false, error: "Enter a valid date and time." };
  }
  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_create_shift", {
    p_user_id: input.userId,
    p_starts_at: input.startsAt,
    p_ends_at: input.endsAt,
    p_unit: input.unit.trim().slice(0, 60),
  });
  if (error) return { ok: false, error: friendly(error) };
  refresh();
  return { ok: true };
}

export async function updateShift(shiftId: string, input: ShiftInput): Promise<ActionResult> {
  await requireRole("admin");
  if (!validDate(input.startsAt) || !validDate(input.endsAt)) {
    return { ok: false, error: "Enter a valid date and time." };
  }
  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_update_shift", {
    p_shift_id: shiftId,
    p_user_id: input.userId,
    p_starts_at: input.startsAt,
    p_ends_at: input.endsAt,
    p_unit: input.unit.trim().slice(0, 60),
  });
  if (error) return { ok: false, error: friendly(error) };
  refresh();
  return { ok: true };
}

export async function deleteShift(shiftId: string): Promise<ActionResult> {
  await requireRole("admin");
  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_delete_shift", { p_shift_id: shiftId });
  if (error) return { ok: false, error: friendly(error) };
  refresh();
  return { ok: true };
}
