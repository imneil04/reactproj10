import { redirect } from "next/navigation";
import LoginForm from "@/components/auth/login-form";
import { getCurrentUser } from "@/lib/auth/session";
import { homePathForRole } from "@/lib/auth/roles";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ signedout?: string }>;
}) {
  // Already signed in? Skip the form.
  const user = await getCurrentUser();
  if (user) redirect(homePathForRole(user.role));

  const { signedout } = await searchParams;

  return <LoginForm signedOut={signedout === "1"} />;
}

/*import { redirect } from "next/navigation";
import LoginForm from "@/components/auth/login-form";
import { getCurrentUser } from "@/lib/auth/session";
import { homePathForRole } from "@/lib/auth/roles";

export default async function LoginPage() {
  // Already signed in? Skip the form.
  const user = await getCurrentUser();
  if (user) redirect(homePathForRole(user.role));

  return <LoginForm />;
} */