import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";

type Variant = "error" | "success" | "info";

const STYLES = {
  error: {
    box: "border-red-200 bg-red-50 text-red-900",
    icon: AlertCircle,
    iconColor: "text-red-600",
  },
  success: {
    box: "border-emerald-200 bg-emerald-50 text-emerald-900",
    icon: CheckCircle2,
    iconColor: "text-emerald-600",
  },
  info: {
    box: "border-sky-200 bg-sky-50 text-sky-900",
    icon: Info,
    iconColor: "text-sky-600",
  },
} as const;

/**
 * Message banner for errors, confirmations and notices.
 * Errors use role="alert" so screen readers announce them straight away;
 * success and info use role="status", which is announced politely.
 */
export default function Banner({
  variant = "error",
  title,
  message,
  onDismiss,
}: {
  variant?: Variant;
  title?: string;
  message?: string;
  onDismiss?: () => void;
}) {
  const { box, icon: Icon, iconColor } = STYLES[variant];

  return (
    <div
      role={variant === "error" ? "alert" : "status"}
      className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-sm ${box}`}
    >
      <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${iconColor}`} aria-hidden="true" />
      <div className="min-w-0 flex-1">
        {title && <p className="font-semibold">{title}</p>}
        {message && <p className={title ? "mt-0.5" : undefined}>{message}</p>}
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss message"
          className="-mr-1 -mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md opacity-70 transition-opacity hover:opacity-100 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal-700/20"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
