import Link from "next/link";
import {
  ArrowLeftRight,
  CalendarCheck,
  CheckCircle2,
  ClipboardCheck,
  Send,
} from "lucide-react";
import LogoMark from "@/components/brand/logo-mark";
import { getCurrentUser } from "@/lib/auth/session";
import { homePathForRole } from "@/lib/auth/roles";
import NoticeBanner from "./NoticeBannerHome"; //highlight what project is about

const STEPS = [
  {
    icon: Send,
    title: "Request a swap",
    text: "Pick the shift you want to trade and send it to a coworker who can cover it.",
  },
  {
    icon: ClipboardCheck,
    title: "Get it approved",
    text: "Your manager reviews the swap, so every change is on the record.",
  },
  {
    icon: CalendarCheck,
    title: "Stay covered",
    text: "Both schedules update and your unit stays fully staffed.",
  },
];

export default async function HomePage() {
  // Signed-in visitors get a shortcut to their dashboard instead of "Sign in"
  const user = await getCurrentUser();
  const ctaHref = user ? homePathForRole(user.role) : "/login";
  const ctaLabel = user
    ? user.role === "admin"
      ? "Go to admin"
      : "Go to dashboard"
    : "Sign in";

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-teal-50 via-slate-50 to-emerald-100">
      {/* Soft colour fields behind the glass */}
      <div
        className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-teal-300/50 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-24 top-1/3 h-96 w-96 rounded-full bg-emerald-300/40 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-sky-200/50 blur-3xl"
        aria-hidden="true"
      />

      {/* Header / navigation */}
      <header className="relative z-10">
        <div className="mx-auto flex h-20 max-w-6xl items-center justify-between px-5 sm:px-8">
          <Link href="/" aria-label="Placeholder">
            <LogoMark />
          </Link>
          <nav className="flex items-center gap-2 sm:gap-4" aria-label="Main">
            <a
              href="#how-it-works"
              className="hidden rounded-md px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:text-slate-900 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal-700/20 sm:inline-block"
            >
              How it works
            </a>
            {!user && (
              <Link
                href="/signup"
                className="hidden rounded-md px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:text-slate-900 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal-700/20 sm:inline-block"
              >
                Create account
              </Link>
            )}
            <Link
              href={ctaHref}
              className="inline-flex h-10 items-center rounded-lg bg-teal-800 px-4 text-sm font-semibold text-white transition-colors hover:bg-teal-900 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal-700/30"
            >
              {ctaLabel}
            </Link>
          </nav>
        </div>
      </header>

      <NoticeBanner />
      <main className="relative z-10">
        {/* Hero */}
        <section className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 pb-24 pt-10 sm:px-8 lg:grid-cols-2 lg:pt-20">
          <div>
            <h1 className="text-4xl font-semibold leading-tight tracking-tight text-teal-950 sm:text-5xl">
              Welcome to Placeholder
            </h1>
            <p className="mt-5 max-w-lg text-lg leading-relaxed text-slate-600">
              Swap shifts without the phone tag. Request a swap, pick up an open
              shift, and see approvals in one place, so your unit stays covered.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href={ctaHref}
                className="inline-flex h-12 items-center rounded-lg bg-teal-800 px-6 text-base font-semibold text-white transition-colors hover:bg-teal-900 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal-700/30"
              >
                {ctaLabel}
              </Link>
              <a
                href="#how-it-works"
                className="inline-flex h-12 items-center rounded-lg border border-slate-300 bg-white/70 px-6 text-base font-medium text-slate-800 transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal-700/20"
              >
                See how it works
              </a>
            </div>
          </div>

          {/* Product preview on a glass card */}
          <div className="relative">
            <div className="rounded-3xl border border-white/70 bg-white/60 p-6 shadow-xl shadow-teal-900/10 backdrop-blur-xl sm:p-8">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-slate-900">Swap request</h2>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-medium text-emerald-800">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Approved
                </span>
              </div>

              <div className="mt-6 space-y-3">
                <div className="rounded-xl bg-white/80 p-4">
                  <p className="text-sm text-slate-500">You give</p>
                  <p className="mt-0.5 text-base font-medium text-slate-900">
                    Evening shift, Fri 3:00 pm to 11:00 pm
                  </p>
                </div>
                <div className="flex justify-center text-teal-800">
                  <ArrowLeftRight className="h-5 w-5 rotate-90" aria-hidden="true" />
                </div>
                <div className="rounded-xl bg-white/80 p-4">
                  <p className="text-sm text-slate-500">You get</p>
                  <p className="mt-0.5 text-base font-medium text-slate-900">
                    Day shift, Sun 7:00 am to 3:00 pm
                  </p>
                </div>
              </div>
            </div>

            {/* Heartbeat line: the one memorable detail */}
            <svg
              className="pointer-events-none absolute -bottom-14 left-1/2 hidden h-20 w-[140%] -translate-x-1/2 text-teal-700/20 lg:block"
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
          </div>
        </section>

        {/* How it works: a real sequence, so an ordered list */}
        <section id="how-it-works" className="mx-auto max-w-6xl scroll-mt-8 px-5 pb-24 sm:px-8">
          <h2 className="text-2xl font-semibold tracking-tight text-teal-950 sm:text-3xl">
            How it works
          </h2>
          <ol className="mt-8 grid gap-5 md:grid-cols-3">
            {STEPS.map(({ icon: Icon, title, text }) => (
              <li
                key={title}
                className="rounded-2xl border border-white/70 bg-white/60 p-6 backdrop-blur-xl"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-800 text-white">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 text-base font-semibold text-slate-900">{title}</h3>
                <p className="mt-1.5 text-base leading-relaxed text-slate-600">{text}</p>
              </li>
            ))}
          </ol>
        </section>
      </main>

      <footer className="relative z-10 border-t border-slate-200/80">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-6 text-sm text-slate-600 sm:px-8">
          <p>{new Date().getFullYear()} Web app project - Mark Del Rosario</p>
          <p>Built for clinics, labs, and care teams.</p>
        </div>
      </footer>
    </div>
  );
}

