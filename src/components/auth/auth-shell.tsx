import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeftRight, CheckCircle2 } from "lucide-react";
import LogoMark from "@/components/brand/logo-mark";

/* ------------------------------------------------------------------ */
/* Left brand panel (desktop only)                                     */
/* ------------------------------------------------------------------ */
function BrandPanel() {
  return (
    <aside className="relative hidden overflow-hidden bg-teal-900 text-white lg:flex lg:flex-col lg:justify-between lg:p-12 xl:p-16">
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
              <p className="text-sm font-medium">Evening shift for day shift</p>
              <p className="text-sm text-teal-100/80">
                Fri, 3:00 pm to 11:00 pm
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
/* Shared layout for the sign-in and sign-up screens                   */
/* ------------------------------------------------------------------ */
export default function AuthShell({ children }: { children: ReactNode }) {
  return (
    <main className="grid min-h-screen bg-slate-50 lg:grid-cols-2">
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

          {children}
        </div>
      </section>
    </main>
  );
}
