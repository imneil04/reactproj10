import { ClipboardList } from "lucide-react";
import AppShell from "@/components/app/app-shell";
import Banner from "@/components/ui/banner";
import MyShifts from "@/components/shifts/my-shifts";
import RequestsPanel from "@/components/shifts/requests-panel";
import { requireUser } from "@/lib/auth/session";
import { getDashboardShifts } from "@/lib/shifts/queries";

export default async function DashboardPage() {
  // Route protection: signed-out visitors are sent to /login
  const user = await requireUser();
  const firstName = user.fullName?.split(" ")[0];
  const { shifts, requests, names, error } = await getDashboardShifts(user.id);

  return (
    <AppShell user={user}>
      <header>
        <h1 className="text-3xl font-semibold tracking-tight text-slate-900">
          Welcome back{firstName ? `, ${firstName}` : ""}
        </h1>
        <p className="mt-2 text-base text-slate-600">
          Your shifts, swap requests, and open shifts in one place.
        </p>
      </header>

      {error && (
        <div className="mt-6">
          <Banner variant="error" title="Couldn't load your shifts" message={error} />
        </div>
      )}

      <div className="mt-8 grid items-start gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <MyShifts shifts={shifts} requests={requests} userId={user.id} names={names} />
        </div>

        <div className="space-y-6">
          <RequestsPanel requests={requests} userId={user.id} names={names} />

          {/* Coming next: the open board where coworkers pick up posted shifts */}
          <section className="rounded-2xl border border-slate-200 bg-white/80 p-6 backdrop-blur-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-50 text-teal-800">
                <ClipboardList className="h-[18px] w-[18px]" aria-hidden="true" />
              </div>
              <h2 className="text-base font-semibold text-slate-900">Open shifts</h2>
            </div>
            <div className="mt-6 rounded-xl border border-dashed border-slate-300 px-4 py-8 text-center">
              <p className="text-sm font-medium text-slate-800">No open shifts right now</p>
              <p className="mx-auto mt-1 max-w-xs text-sm text-slate-600">
                Shifts that need cover will be listed here so you can pick them up.
              </p>
            </div>
          </section>
        </div>
      </div>
    </AppShell>
  );
}






/**REFRACTORED CODE */
/*import { ArrowLeftRight, CalendarDays, ClipboardList } from "lucide-react";
import type { ComponentType, SVGProps } from "react";
import AppShell from "@/components/app/app-shell";
import { requireUser } from "@/lib/auth/session";

function Panel({
  icon: Icon,
  title,
  emptyTitle,
  emptyText,
}: {
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  title: string;
  emptyTitle: string;
  emptyText: string;
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white/80 p-6 backdrop-blur-sm">
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-50 text-teal-800">
          <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
        </div>
        <h2 className="text-base font-semibold text-slate-900">{title}</h2>
      </div>
      <div className="mt-6 rounded-xl border border-dashed border-slate-300 px-4 py-8 text-center">
        <p className="text-sm font-medium text-slate-800">{emptyTitle}</p>
        <p className="mx-auto mt-1 max-w-xs text-sm text-slate-600">{emptyText}</p>
      </div>
    </section>
  );
}

export default async function DashboardPage() {
  // Route protection: signed-out visitors are sent to /login
  const user = await requireUser();
  const firstName = user.fullName?.split(" ")[0];

  return (
    <AppShell user={user}>
      <header>
        <h1 className="text-3xl font-semibold tracking-tight text-slate-900">
          Welcome back{firstName ? `, ${firstName}` : ""}
        </h1>
        <p className="mt-2 text-base text-slate-600">
          Your shifts, swap requests, and open shifts in one place.
        </p>
      </header>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <Panel
          icon={CalendarDays}
          title="Upcoming shifts"
          emptyTitle="No shifts scheduled"
          emptyText="Once your schedule is published, your next shifts will show here."
        />
        <Panel
          icon={ArrowLeftRight}
          title="Swap requests"
          emptyTitle="No swap requests"
          emptyText="Requests you send or receive will appear here for you to review."
        />
        <Panel
          icon={ClipboardList}
          title="Open shifts"
          emptyTitle="No open shifts right now"
          emptyText="Shifts that need cover will be listed here so you can pick them up."
        />
      </div>
    </AppShell>
  );
} */
