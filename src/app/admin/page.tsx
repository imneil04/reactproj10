import AppShell from "@/components/app/app-shell";
import HistoryPanel from "@/components/admin/history-panel";
import PendingRequests from "@/components/admin/pending-requests";
import Banner from "@/components/ui/banner";
import { requireUser } from "@/lib/auth/session";
import { getAdminRequests } from "@/lib/shifts/admin-queries";

// The admin layout already blocks non-admins; requireUser just provides the user for the header.
export default async function AdminPage() {
  const user = await requireUser();
  const { pending, history, names, error } = await getAdminRequests();

  return (
    <AppShell user={user}>
      <header>
        <h1 className="text-3xl font-semibold tracking-tight text-slate-900">Admin</h1>
        <p className="mt-2 text-base text-slate-600">
          Review swap requests and shift pickups.
        </p>
      </header>

      {error && (
        <div className="mt-6">
          <Banner variant="error" title="Couldn't load requests" message={error} />
        </div>
      )}

      <div className="mt-8 grid items-start gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <PendingRequests requests={pending} names={names} />
        </div>
        <HistoryPanel requests={history} names={names} />
      </div>
    </AppShell>
  );
}
