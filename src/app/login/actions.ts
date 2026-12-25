"use server";

import type { AuthError } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { homePathForRole } from "@/lib/auth/roles";

export type SignInResult =
  | { ok: true; redirectTo: string }
  | { ok: false; title: string; message: string };

/** Turns a Supabase auth error into a banner the person can act on. */
function bannerFor(error: AuthError | null): { title: string; message: string } {
  const code = error?.code;
  const status = error?.status;

  if (code === "over_request_rate_limit" || status === 429) {
    return {
      title: "Too many attempts",
      message: "For your security, wait a few minutes before trying again.",
    };
  }
  if (code === "user_banned") {
    return {
      title: "Account disabled",
      message: "This account can't sign in right now. Contact your administrator.",
    };
  }
  if (code === "email_not_confirmed") {
    return {
      title: "Email not confirmed",
      message: "Confirm your email address, then try signing in again.",
    };
  }
  if (
    error?.name === "AuthRetryableFetchError" ||
    status === 0 ||
    (typeof status === "number" && status >= 500)
  ) {
    return {
      title: "Can't reach the server",
      message: "Check your internet connection and try again in a moment.",
    };
  }
  // Wrong email or wrong password. One message for both, so we don't reveal which emails exist.
  return {
    title: "Incorrect email or password",
    message: "Check your details and try again.",
  };
}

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
    return { ok: false, ...bannerFor(error) };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", data.user.id)
    .maybeSingle();

  return { ok: true, redirectTo: homePathForRole(profile?.role) };
}
