"use client";

import { useId, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  Phone,
  User, ChevronDown
} from "lucide-react";
import AuthShell from "@/components/auth/auth-shell";
import Banner from "@/components/ui/banner";
import { signUp } from "@/app/signup/actions";

type FieldName = "fullName" | "email" | "phone" | "password";
type FormErrors = Partial<Record<FieldName | "form", string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^[+()\d\s.-]{7,20}$/;

const inputBase =
  "h-11 w-full rounded-lg border bg-white/80 pl-10 text-base text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-4 disabled:bg-slate-50";
const inputOk = "border-slate-300 focus:border-teal-700 focus:ring-teal-700/15";
const inputBad = "border-red-600 focus:border-red-600 focus:ring-red-600/15";

function Field({
  id,
  label,
  hint,
  error,
  icon,
  children,
}: {
  id: string;
  label: ReactNode;
  hint?: string;
  error?: string;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-slate-800">
        {label}
      </label>
      <div className="relative">
        <span
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        >
          {icon}
        </span>
        {children}
      </div>
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-sm text-red-700">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-sm text-slate-500">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export default function SignUpForm() {
  const router = useRouter();
  const nameId = useId();
  const emailId = useId();
  const phoneId = useId();
  const passwordId = useId();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});

  function validate(): FormErrors {
    const next: FormErrors = {};
    if (fullName.trim().length < 2) next.fullName = "Enter your full name.";
    if (!email.trim()) next.email = "Enter your work email.";
    else if (!EMAIL_PATTERN.test(email.trim()))
      next.email = "Enter a valid email address, like name@clinic.org.";
    if (phone.trim() && !PHONE_PATTERN.test(phone.trim()))
      next.phone = "Enter a valid phone number, or leave it blank.";
    if (password.length < 8) next.password = "Use at least 8 characters.";
    return next;
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setLoading(true);
    try {
      const result = await signUp({ fullName, email, phone, password });

      if (!result.ok) {
        setErrors({ form: result.error });
        setLoading(false);
        return;
      }

      // They're signed in straight away
      router.replace(result.redirectTo);
      router.refresh();
    } catch {
      setErrors({ form: "Something went wrong on our side. Please try again." });
      setLoading(false);
    }
  }

  const ring = (field: FieldName) => (errors[field] ? inputBad : inputOk);
  const describedBy = (id: string, field: FieldName, hasHint = false) =>
    errors[field] ? `${id}-error` : hasHint ? `${id}-hint` : undefined;

  return (
    <>
      <AuthShell>
        <div>
          <details className="group mx-auto mt-2 mb-2 rounded-2xl border border-emerald-200 bg-emerald-50">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-2 p-4 [&::-webkit-details-marker]:hidden">
              <h3 className="font-semibold text-emerald-900">Registration Temporarily Unavailable</h3>
              <ChevronDown className="h-5 w-5 shrink-0 text-emerald-700 transition-transform group-open:rotate-180" />
            </summary>

            <p className="px-4 pb-4 text-sm leading-6 text-slate-700 group-open:animate-dropdown motion-reduce:animate-none">
              New account registration is currently disabled. Please check back soon.
            </p>
          </details>
        </div>
        <header>
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900">
            Create your account
          </h1>
          <p className="mt-2 text-base text-slate-600">
            Use your work email to join your team&rsquo;s schedule.
          </p>
        </header>

        <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
          {errors.form && (
            <Banner
              variant="error"
              title="We couldn't create your account"
              message={errors.form}
              onDismiss={() => setErrors((prev) => ({ ...prev, form: undefined }))}
            />
          )}

          <Field
            id={nameId}
            label="Full name"
            error={errors.fullName}
            icon={<User className="h-5 w-5" />}
          >
            {/**disabled={loading} */}
            <input
              id={nameId}
              type="text"
              autoComplete="name"
              placeholder="Jordan Lee"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              disabled={true}
              aria-invalid={!!errors.fullName}
              aria-describedby={describedBy(nameId, "fullName")}
              className={`${inputBase} pr-3 ${ring("fullName")}`}
            />
          </Field>

          <Field
            id={emailId}
            label="Work email"
            error={errors.email}
            icon={<Mail className="h-5 w-5" />}
          >
            {/**disabled={loading} */}
            <input
              id={emailId}
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="name@clinic.org"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={true}
              aria-invalid={!!errors.email}
              aria-describedby={describedBy(emailId, "email")}
              className={`${inputBase} pr-3 ${ring("email")}`}
            />
          </Field>

          <Field
            id={phoneId}
            label={
              <>
                Phone <span className="font-normal text-slate-500">(optional)</span>
              </>
            }
            error={errors.phone}
            icon={<Phone className="h-5 w-5" />}
          >
            {/**disabled={loading} */}
            <input
              id={phoneId}
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="(555) 123-4567"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              disabled={true}
              aria-invalid={!!errors.phone}
              aria-describedby={describedBy(phoneId, "phone")}
              className={`${inputBase} pr-3 ${ring("phone")}`}
            />
          </Field>

          <Field
            id={passwordId}
            label="Password"
            hint="At least 8 characters."
            error={errors.password}
            icon={<Lock className="h-5 w-5" />}
          >
            {/**disabled={loading} */}
            <input
              id={passwordId}
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Create a password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={true}
              aria-invalid={!!errors.password}
              aria-describedby={describedBy(passwordId, "password", true)}
              className={`${inputBase} pr-11 ${ring("password")}`}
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
          </Field>

          {/**disabled={loading} */}
          <button
            type="submit"
            disabled={true}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-teal-800 text-base font-semibold text-white transition-colors hover:bg-teal-900 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal-700/30 disabled:cursor-not-allowed disabled:bg-teal-800/70"
          >
            {loading && (
              <Loader2
                className="h-4 w-4 animate-spin motion-reduce:animate-none"
                aria-hidden="true"
              />
            )}
            {loading ? "Creating account" : "Create account"}
          </button>
        </form>

        <p className="mt-8 text-center text-sm text-slate-600">
          Already have an account?{" "}
          <Link
            href="/login"
            className="rounded font-medium text-teal-800 underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal-700/20"
          >
            Sign in
          </Link>
        </p>
      </AuthShell>
    </>
  );
}
