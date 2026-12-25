import { redirect } from "next/navigation";
import SignUpForm from "@/components/auth/signup-form";
import { getCurrentUser } from "@/lib/auth/session";
import { homePathForRole } from "@/lib/auth/roles";

export default async function SignUpPage() {
  // Already signed in? No need to create an account.
  const user = await getCurrentUser();
  if (user) redirect(homePathForRole(user.role));

  return <SignUpForm />;
}
