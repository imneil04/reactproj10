import AppShell from "@/components/app/app-shell";
import ScheduleCalendar from "@/components/admin/schedule-calendar";
import Banner from "@/components/ui/banner";
import { requireUser } from "@/lib/auth/session";
import { getSchedule } from "@/lib/shifts/schedule-queries";

const monthParam = (year: number, month: number) =>
  `/admin/schedule?month=${year}-${String(month).padStart(2, "0")}`;

// The admin layout already blocks non-admins; requireUser just provides the user for the header.
export default async function SchedulePage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string }>;
}) {
  const user = await requireUser();
  const { month: monthQuery } = await searchParams;

  // ?month=2026-12, falling back to the current month
  const now = new Date();
  let year = now.getUTCFullYear();
  let month = now.getUTCMonth() + 1;
  const match = monthQuery?.match(/^(\d{4})-(0[1-9]|1[0-2])$/);
  if (match) {
    year = Number(match[1]);
    month = Number(match[2]);
  }

  const prev = month === 1 ? { y: year - 1, m: 12 } : { y: year, m: month - 1 };
  const next = month === 12 ? { y: year + 1, m: 1 } : { y: year, m: month + 1 };

  const { shifts, staff, error } = await getSchedule(year, month);

  return (
    <AppShell user={user}>
      <header>
        <h1 className="text-3xl font-semibold tracking-tight text-slate-900">Schedule</h1>
        <p className="mt-2 text-base text-slate-600">
          Pick a day to see who is working, or to add and change shifts.
        </p>
      </header>

      {error && (
        <div className="mt-6">
          <Banner variant="error" title="Couldn't load the schedule" message={error} />
        </div>
      )}

      {staff.length === 0 && !error && (
        <div className="mt-6">
          <Banner
            variant="info"
            title="No staff to schedule yet"
            message="Staff accounts appear here once people have signed up."
          />
        </div>
      )}

      <div className="mt-8">
        {/* The key resets the selected day when you change month */}
        <ScheduleCalendar
          key={`${year}-${month}`}
          year={year}
          month={month}
          shifts={shifts}
          staff={staff}
          prevHref={monthParam(prev.y, prev.m)}
          nextHref={monthParam(next.y, next.m)}
          todayHref="/admin/schedule"
        />
      </div>
    </AppShell>
  );
}
