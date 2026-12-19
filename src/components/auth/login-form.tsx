"use client";

import { useId, useState, type FormEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeftRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Mail,
} from "lucide-react";
import { signInWithPassword } from "@/app/login/actions";
import LogoMark from "@/components/brand/logo-mark";
import Link from "next/link";

type FormErrors = { email?: string; password?: string; form?: string };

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
/* Left brand panel (desktop only)                                     */
/* ------------------------------------------------------------------ */
function BrandPanel() {
  return (
    <aside className="relative hidden overflow-hidden bg-teal-900 text-white lg:flex lg:flex-col lg:justify-between lg:p-12 xl:p-16">
      {/**navigate back to welcome page */}
      <Link
        href="/"
        aria-label="ShiftSwap home"
        className="w-fit rounded-xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/40"
      >
        <LogoMark onDark />
      </Link>

      <div className="relative z-10 max-w-md">
        <h2 className="text-4xl font-semibold leading-tight tracking-tight xl:text-5xl">
          Swap shifts without the phone tag.
        </h2>
        <p className="mt-4 text-base leading-relaxed text-teal-100/90">
          Request a swap, pick up an open shift, and see approvals in one place,
          so your unit stays covered.
        </p>

        {/* Product preview: a swap request, grounded in the real workflow */}
        <div className="mt-10 rounded-2xl bg-white/10 p-5 ring-1 ring-white/15">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/15">
              <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium">Night shift for day shift</p>
              <p className="text-sm text-teal-100/80">
                Fri, 7:00 pm to Sat, 7:00 am
              </p>
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-white/15 pt-4">
            <p className="text-sm text-teal-100/80">Note: covering a family event</p>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-300/20 px-2.5 py-1 text-xs font-medium text-emerald-100">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              Approved
            </span>
          </div>
        </div>
      </div>

      {/* Heartbeat line: the one memorable detail */}
      <svg
        className="pointer-events-none absolute inset-x-0 bottom-10 h-28 w-full text-teal-300/25"
        viewBox="0 0 800 120"
        preserveAspectRatio="none"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M0 60H180l14-8 14 8h40l10-6 12 6h24l12-44 20 92 14-48h26l12-8 14 8H520l14-8 14 8h40l10-6 12 6h24l12-44 20 92 14-48H800" />
      </svg>

      <p className="relative z-10 text-sm text-teal-100/70">
        Built for clinics, wards, and care teams.
      </p>
    </aside>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */
export default function LoginForm() {
    
  const router = useRouter();
  const emailId = useId();
  const passwordId = useId();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});

  function validate(): FormErrors {
    const next: FormErrors = {};
    if (!email.trim()) next.email = "Enter your work email.";
    else if (!EMAIL_PATTERN.test(email.trim()))
      next.email = "Enter a valid email address, like name@clinic.org.";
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
        setErrors({ form: result.error });
        setLoading(false);
        return;
      }
      // Keep the spinner on while we navigate to the role's home page
      router.replace(result.redirectTo);
      router.refresh();
    } catch {
      setErrors({ form: "Something went wrong on our side. Please try again." });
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
    <main
      className={`grid min-h-screen bg-slate-50 lg:grid-cols-2`}
    >
      <BrandPanel />

      <section className="relative flex items-center justify-center overflow-hidden bg-gradient-to-br from-teal-50 via-slate-50 to-emerald-100 px-5 py-10 sm:px-8">
        {/* Soft colour fields that the glass card blurs */}
        <div
          className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-teal-300/50 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-32 -right-24 h-96 w-96 rounded-full bg-emerald-300/50 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute right-1/4 top-1/3 h-64 w-64 rounded-full bg-sky-200/50 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative w-full max-w-md rounded-3xl border border-white/70 bg-white/60 p-6 shadow-xl shadow-teal-900/10 backdrop-blur-xl sm:p-8">
          {/* Mobile / tablet logo (the brand panel is hidden below lg) */}
          <div className="mb-10 lg:hidden">
            <Link
              href="/"
              aria-label="ShiftSwap home"
              className="inline-block rounded-xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal-700/30"
            >
              <LogoMark />
            </Link>
          </div>

          <header>
            <h1 className="text-3xl font-semibold tracking-tight text-slate-900">
              Sign in
            </h1>
            <p className="mt-2 text-base text-slate-600">
              Use your work email to see your schedule and swap requests.
            </p>
          </header>

          <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
            {errors.form && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-800"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <p>{errors.form}</p>
              </div>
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
                  placeholder="name@clinic.org"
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
              className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-teal-800 text-base font-semibold text-white transition-colors hover:bg-teal-900 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal-700/30 disabled:cursor-not-allowed disabled:bg-teal-800/70"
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
            Don&rsquo;t have an account? Ask your manager or scheduling
            administrator for an invite.
          </p>
        </div>
      </section>
    </main>
  );
}
