import { requireRole } from "@/lib/auth/session";

// Every page under /admin is admin-only
export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireRole("admin");
  return <>{children}</>;
}
