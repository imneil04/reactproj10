import type { RequestStatus } from "@/lib/shifts/types";

const STATUS: Record<RequestStatus, { label: string; className: string }> = {
  open: { label: "On the open board", className: "bg-sky-100 text-sky-800" },
  pending_approval: { label: "Pending approval", className: "bg-amber-100 text-amber-900" },
  approved: { label: "Approved", className: "bg-emerald-100 text-emerald-800" },
  rejected: { label: "Declined", className: "bg-red-100 text-red-800" },
  cancelled: { label: "Cancelled", className: "bg-slate-100 text-slate-700" },
};

export default function StatusChip({
  status,
  label,
}: {
  status: RequestStatus;
  label?: string;
}) {
  const { label: defaultLabel, className } = STATUS[status];
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${className}`}
    >
      {label ?? defaultLabel}
    </span>
  );
}
