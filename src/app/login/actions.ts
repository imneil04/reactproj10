"use server";

import { createClient } from "@/lib/supabase/server";
import { homePathForRole } from "@/lib/auth/roles";

export type SignInResult =
  | { ok: true; redirectTo: string }
  | { ok: false; error: string };

export async function signInWithPassword(
  email: string,
  password: string
): Promise<SignInResult> {
  const supabase = await createClient();

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.user) {
    // One message for every failure so we don't reveal which emails exist
    return {
      ok: false,
      error: "Incorrect email or password. Check them and try again.",
    };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", data.user.id)
    .maybeSingle();

  return { ok: true, redirectTo: homePathForRole(profile?.role) };
}
