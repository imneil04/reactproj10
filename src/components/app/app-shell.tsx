import Link from "next/link";
import type { ReactNode } from "react";
import LogoMark from "@/components/brand/logo-mark";
import SignOutButton from "@/components/app/sign-out-button";
import NotificationBell from "@/components/notifications/notification-bell";
import { homePathForRole, roleLabel } from "@/lib/auth/roles";
import type { CurrentUser } from "@/lib/auth/session";
import { getNotifications } from "@/lib/notifications/queries";
import { NOTIFICATIONS_ENABLED } from "@/lib/notifications/config";

const navLink =
  "rounded-md px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal-700/20";

/** Header + page container shared by every signed-in page. */
export default async function AppShell({
  user,
  children,
}: {
  user: CurrentUser;
  children: ReactNode;
}) {
  const displayName = user.fullName ?? user.email ?? "Account";
  const home = homePathForRole(user.role);
  // Admins work from the admin page; staff use the shifts dashboard
  const links =
    user.role === "admin"
      ? [{ href: "/admin", label: "Admin" }]
      : [{ href: "/dashboard", label: "Dashboard" }];
  const notifications = NOTIFICATIONS_ENABLED ? await getNotifications(user.id) : null;
  //const notifications = await getNotifications(user.id);

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-slate-50 to-emerald-50">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/80 backdrop-blur-xl">
        {/* "relative" so the notifications panel can span the header on small screens */}
        <div className="relative mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
          <div className="flex items-center gap-6">
            <Link href={home} aria-label="ShiftSwap home">
              <LogoMark />
            </Link>
            <nav className="hidden items-center gap-1 sm:flex" aria-label="Main">
              {links.map((l) => (
                <Link key={l.href} href={l.href} className={navLink}>
                  {l.label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-medium leading-tight text-slate-900">{displayName}</p>
              <p className="text-xs text-slate-500">{roleLabel(user.role)}</p>
            </div>
            {/**notification condition not here by default, to disable notification bell */}
            {notifications && (
              <NotificationBell
              initialItems={notifications.items}
              initialUnread={notifications.unread}
            />
            )}
            <SignOutButton />
          </div>
        </div>

        {/* Mobile nav */}
        <nav
          className="flex items-center gap-1 border-t border-slate-200 px-3 py-1.5 sm:hidden"
          aria-label="Main"
        >
          {links.map((l) => (
            <Link key={l.href} href={l.href} className={navLink}>
              {l.label}
            </Link>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8">{children}</main>
    </div>
  );
}
