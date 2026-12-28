"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth/session";

export type ActionResult = { ok: true } | { ok: false; error: string };

export async function decideRequest(
  requestId: string,
  approve: boolean,
  note: string
): Promise<ActionResult> {
  // The page is admin-only, and the database function checks the role again
  await requireRole("admin");
  const supabase = await createClient();

  const { error } = await supabase.rpc("decide_request", {
    p_request_id: requestId,
    p_approve: approve,
    p_note: note.trim().slice(0, 500),
  });

  if (error) {
    console.error("decide_request failed:", error.code, error.message);
    // Our database function raises readable messages (code P0001), so those are safe to show
    return {
      ok: false,
      error:
        error.code === "P0001" ? error.message : "Something went wrong. Please try again.",
    };
  }

  revalidatePath("/admin");
  revalidatePath("/dashboard");
  return { ok: true };
}
