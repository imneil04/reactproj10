"use client";

import { useEffect, useState } from "react";

/**
 * Times are stored in UTC and must be shown in the viewer's own time zone.
 * The server doesn't know that zone, so we format in the browser after the page loads.
 */
function useMounted() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
}

function format(startsAt: string, endsAt: string) {
  const start = new Date(startsAt);
  const end = new Date(endsAt);
  const date = new Intl.DateTimeFormat(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  }).format(start);
  const time = new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" });
  return { date, range: `${time.format(start)} to ${time.format(end)}` };
}

export function ShiftWhen({
  startsAt,
  endsAt,
  layout = "stacked",
}: {
  startsAt: string;
  endsAt: string;
  layout?: "stacked" | "inline";
}) {
  const mounted = useMounted();

  if (!mounted) {
    return (
      <span
        className="inline-block h-5 w-36 animate-pulse rounded bg-slate-200 motion-reduce:animate-none"
        aria-hidden="true"
      />
    );
  }

  const { date, range } = format(startsAt, endsAt);

  if (layout === "inline") {
    return (
      <time dateTime={startsAt}>
        <span className="font-medium text-slate-900">{date}</span>
        <span className="text-slate-600">, {range}</span>
      </time>
    );
  }

  return (
    <time dateTime={startsAt} className="block">
      <span className="block text-base font-semibold text-slate-900">{date}</span>
      <span className="block text-sm text-slate-600">{range}</span>
    </time>
  );
}


/** A single moment, like "Dec 5, 3:20 pm", in the viewer's time zone. */
export function LocalDateTime({ iso }: { iso: string }) {
  const mounted = useMounted();

  if (!mounted) {
    return (
      <span
        className="inline-block h-4 w-24 animate-pulse rounded bg-slate-200 motion-reduce:animate-none"
        aria-hidden="true"
      />
    );
  }

  const text = new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(iso));

  return <time dateTime={iso}>{text}</time>;
}
