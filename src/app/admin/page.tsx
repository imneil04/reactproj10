import AppShell from "@/components/app/app-shell";
import { requireUser } from "@/lib/auth/session";

// The admin layout already blocks non-admins; requireUser just provides the user for the header.
export default async function AdminPage() {
  const user = await requireUser();

  return (
    <AppShell user={user}>
      <header>
        <h1 className="text-3xl font-semibold tracking-tight text-slate-900">Admin</h1>
        <p className="mt-2 text-base text-slate-600">
          Manage your team and review swap requests.
        </p>
      </header>

      <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white/80 px-6 py-12 text-center">
        <p className="text-sm font-medium text-slate-800">Nothing to manage yet</p>
        <p className="mx-auto mt-1 max-w-sm text-sm text-slate-600">
          Staff management and swap approvals will appear here as we build them.
        </p>
      </div>
    </AppShell>
  );
}
