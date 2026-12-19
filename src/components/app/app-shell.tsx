import Link from "next/link";
import type { ReactNode } from "react";
import LogoMark from "@/components/brand/logo-mark";
import SignOutButton from "@/components/app/sign-out-button";
import { roleLabel } from "@/lib/auth/roles";
import type { CurrentUser } from "@/lib/auth/session";

const navLink =
  "rounded-md px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal-700/20";

/** Header + page container shared by every signed-in page. */
export default function AppShell({
  user,
  children,
}: {
  user: CurrentUser;
  children: ReactNode;
}) {
  const displayName = user.fullName ?? user.email ?? "Account";

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-slate-50 to-emerald-50">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
          <div className="flex items-center gap-6">
            <Link href="/dashboard" aria-label="ShiftSwap home">
              <LogoMark />
            </Link>
            <nav className="hidden items-center gap-1 sm:flex" aria-label="Main">
              <Link href="/dashboard" className={navLink}>
                Dashboard
              </Link>
              {user.role === "admin" && (
                <Link href="/admin" className={navLink}>
                  Admin
                </Link>
              )}
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-medium leading-tight text-slate-900">{displayName}</p>
              <p className="text-xs text-slate-500">{roleLabel(user.role)}</p>
            </div>
            <SignOutButton />
          </div>
        </div>

        {/* Mobile nav */}
        <nav
          className="flex items-center gap-1 border-t border-slate-200 px-3 py-1.5 sm:hidden"
          aria-label="Main"
        >
          <Link href="/dashboard" className={navLink}>
            Dashboard
          </Link>
          {user.role === "admin" && (
            <Link href="/admin" className={navLink}>
              Admin
            </Link>
          )}
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8">{children}</main>
    </div>
  );
}
