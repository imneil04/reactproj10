import { User } from "lucide-react";

/**
 * Logo placeholder used on the login screen and in the app header.
 * Replace the <User /> icon (or this whole block) with your real logo later.
 */
export default function LogoMark({ onDark = false }: { onDark?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <div
        className={
          onDark
            ? "flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 text-white ring-1 ring-white/25"
            : "flex h-10 w-10 items-center justify-center rounded-xl bg-teal-800 text-white"
        }
        aria-hidden="true"
      >
        <User className="h-5 w-5" strokeWidth={2} />
      </div>
      <span
        className={`text-lg font-semibold tracking-tight ${
          onDark ? "text-white" : "text-teal-900"
        }`}
      >
        Placeholder
      </span>
    </div>
  );
}
