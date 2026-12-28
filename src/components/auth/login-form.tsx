"use client";

import { useEffect, useId, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Mail,
} from "lucide-react";
import { signInWithPassword } from "@/app/login/actions";
import AuthShell from "@/components/auth/auth-shell";
import Banner from "@/components/ui/banner";

type FormErrors = {
  email?: string;
  password?: string;
  banner?: { title: string; message: string };
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function AltLoginButton({
  icon,
  children,
  onClick,
  disabled,
}: {
  icon: ReactNode;
  children: ReactNode;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="flex h-11 w-full items-center justify-center gap-3 rounded-lg border border-slate-300 bg-white/70 px-4 text-base font-medium text-slate-800 transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal-700/20 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {icon}
      {children}
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */
export default function LoginForm({ signedOut = false }: { signedOut?: boolean }) {
  const router = useRouter();
  const emailId = useId();
  const passwordId = useId();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [showSignedOut, setShowSignedOut] = useState(signedOut);

  // Remove ?signedout=1 from the address bar so a refresh doesn't show the banner again
  useEffect(() => {
    if (signedOut) window.history.replaceState(null, "", "/login");
  }, [signedOut]);

  function validate(): FormErrors {
    const next: FormErrors = {};
    if (!email.trim()) next.email = "Enter your work email.";
    else if (!EMAIL_PATTERN.test(email.trim()))
      next.email = "Enter a valid email address, like name@lab.org.";
    if (!password) next.password = "Enter your password.";
    return next;
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setLoading(true);
    try {
      const result = await signInWithPassword(email.trim(), password);
      if (!result.ok) {
        setErrors({ banner: { title: result.title, message: result.message } });
        setLoading(false);
        return;
      }
      // Keep the spinner on while we navigate to the role's home page
      router.replace(result.redirectTo);
      router.refresh();
    } catch {
      setErrors({
        banner: {
          title: "Something went wrong",
          message: "We couldn't complete your sign-in. Please try again.",
        },
      });
      setLoading(false);
    }
  }

  async function handleSsoLogin() {
    setErrors({});
    // TODO (phase 1): supabase.auth.signInWithSSO({ domain })
    console.log("SSO login");
  }

  const inputBase =
    "h-11 w-full rounded-lg border bg-white/80 pl-10 text-base text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-4 disabled:bg-slate-50";
  const inputOk =
    "border-slate-300 focus:border-teal-700 focus:ring-teal-700/15";
  const inputBad =
    "border-red-600 focus:border-red-600 focus:ring-red-600/15";

  return (
    <AuthShell>
      <header>
        <h1 className="text-3xl font-semibold tracking-tight text-slate-900">
          Sign in
        </h1>
        <p className="mt-2 text-base text-slate-600">
          Use your work email to see your schedule and swap requests.
        </p>
      </header>

      {showSignedOut && (
        <div className="mt-6">
          <Banner
            variant="success"
            title="You've been signed out"
            message="Your session has ended safely. Sign in again whenever you're ready."
            onDismiss={() => setShowSignedOut(false)}
          />
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
        {errors.banner && (
          <Banner
            variant="error"
            title={errors.banner.title}
            message={errors.banner.message}
            onDismiss={() => setErrors((prev) => ({ ...prev, banner: undefined }))}
          />
        )}

        {/* Email */}
        <div>
          <label
            htmlFor={emailId}
            className="mb-1.5 block text-sm font-medium text-slate-800"
          >
            Work email
          </label>
          <div className="relative">
            <Mail
              className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id={emailId}
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="name@lab.org"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
              aria-invalid={!!errors.email}
              aria-describedby={errors.email ? `${emailId}-error` : undefined}
              className={`${inputBase} pr-3 ${errors.email ? inputBad : inputOk}`}
            />
          </div>
          {errors.email && (
            <p id={`${emailId}-error`} className="mt-1.5 text-sm text-red-700">
              {errors.email}
            </p>
          )}
        </div>

        {/* Password */}
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label
              htmlFor={passwordId}
              className="text-sm font-medium text-slate-800"
            >
              Password
            </label>
            <a
              href="/forgot-password"
              className="rounded text-sm font-medium text-teal-800 underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal-700/20"
            >
              Forgot password?
            </a>
          </div>
          <div className="relative">
            <Lock
              className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id={passwordId}
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
              aria-invalid={!!errors.password}
              aria-describedby={
                errors.password ? `${passwordId}-error` : undefined
              }
              className={`${inputBase} pr-11 ${
                errors.password ? inputBad : inputOk
              }`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              className="absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal-700/20"
            >
              {showPassword ? (
                <EyeOff className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Eye className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
          {errors.password && (
            <p
              id={`${passwordId}-error`}
              className="mt-1.5 text-sm text-red-700"
            >
              {errors.password}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="cursor-pointer flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-teal-800 text-base font-semibold text-white transition-colors hover:bg-teal-900 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal-700/30 disabled:cursor-not-allowed disabled:bg-teal-800/70"
        >
          {loading && (
            <Loader2
              className="h-4 w-4 animate-spin motion-reduce:animate-none"
              aria-hidden="true"
            />
          )}
          {loading ? "Signing in" : "Sign in"}
        </button>
      </form>

      {/* Divider */}
      <div className="my-7 flex items-center gap-4" role="separator">
        <div className="h-px flex-1 bg-slate-200" />
        <span className="text-sm text-slate-500">or</span>
        <div className="h-px flex-1 bg-slate-200" />
      </div>

      {/* Alternative options */}
      <div className="space-y-3">
        <AltLoginButton
          icon={<KeyRound className="h-5 w-5 text-slate-600" aria-hidden="true" />}
          onClick={handleSsoLogin}
          disabled={loading}
        >
          Single sign-on (SSO)
        </AltLoginButton>
      </div>

      <p className="mt-8 text-center text-sm text-slate-600">
          Don&rsquo;t have an account?{" "}
          <Link
            href="/signup"
            className="rounded font-medium text-teal-800 underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal-700/20"
          >
            Create one
          </Link>
        </p>
    </AuthShell>
  );
}
