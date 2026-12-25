"use server";

import { createClient } from "@/lib/supabase/server";
import { homePathForRole } from "@/lib/auth/roles";

export type SignUpInput = {
  fullName: string;
  email: string;
  phone: string;
  password: string;
};

export type SignUpResult =
  | { ok: true; redirectTo: string }
  | { ok: false; error: string };

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^[+()\d\s.-]{7,20}$/;

export async function signUp(input: SignUpInput): Promise<SignUpResult> {
  // Never trust the browser: validate again on the server
  const fullName = input.fullName.trim();
  const email = input.email.trim().toLowerCase();
  const phone = input.phone.trim();
  const password = input.password;

  if (fullName.length < 2 || fullName.length > 100)
    return { ok: false, error: "Enter your full name." };
  if (!EMAIL_PATTERN.test(email))
    return { ok: false, error: "Enter a valid email address." };
  if (phone && !PHONE_PATTERN.test(phone))
    return { ok: false, error: "Enter a valid phone number, or leave it blank." };
  if (password.length < 8 || password.length > 72)
    return { ok: false, error: "Your password must be 8 to 72 characters." };

  const supabase = await createClient();

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      // Fills the "Display name" column under Authentication > Users.
      // This is for display only; roles always come from the profiles table.
      data: { display_name: fullName, full_name: fullName },
    },
  });

  if (error) {
    if (error.code === "user_already_exists")
      return { ok: false, error: "An account with this email already exists. Try signing in." };
    if (error.code === "weak_password")
      return { ok: false, error: "That password is too easy to guess. Try a longer one." };
    if (error.code === "over_email_send_rate_limit" || error.status === 429)
      return { ok: false, error: "Too many attempts. Wait a few minutes and try again." };
    return { ok: false, error: "We couldn't create your account. Please try again." };
  }

  // No session means "Confirm email" is still switched on in Supabase
  if (!data.user || !data.session) {
    return {
      ok: false,
      error:
        "Email confirmation is still on in Supabase. Turn off \"Confirm email\" under Authentication, Sign In / Providers, then try again.",
    };
  }

  // Create the profile row. The role is fixed here on the server, never taken from the form.
  // ignoreDuplicates keeps this safe if a profile row already exists.
  const { error: profileError } = await supabase.from("profiles").upsert(
    {
      id: data.user.id,
      full_name: fullName,
      email,
      phone: phone || null,
      role: "regular_user",
    },
    { onConflict: "id", ignoreDuplicates: true }
  );

  if (profileError) {
    // The account exists and defaults to the lowest access, so don't block them.
    // Check the terminal: this usually means the insert policy in rls.sql isn't applied yet.
    console.error("Could not create profile row:", profileError.message);
  }

  return { ok: true, redirectTo: homePathForRole("regular_user") };
}
