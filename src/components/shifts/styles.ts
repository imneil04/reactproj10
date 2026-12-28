const focus =
  "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal-700/25";

export const primaryBtn = `cursor-pointer inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-teal-800 px-5 text-base font-semibold text-white transition-colors hover:bg-teal-900 disabled:cursor-not-allowed disabled:bg-teal-800/60 ${focus}`;

export const secondaryBtn = `cursor-pointer inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-5 text-base font-medium text-slate-800 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 ${focus}`;

export const dangerBtn = `cursor-pointer inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-red-700 px-5 text-base font-semibold text-white transition-colors hover:bg-red-800 disabled:cursor-not-allowed disabled:bg-red-700/60 ${focus}`;

export const smallBtn = `cursor-pointer inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50 ${focus}`;

export const smallDangerBtn = `cursor-pointer inline-flex h-9 items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 text-sm font-medium text-red-700 transition-colors hover:bg-red-50 ${focus}`;

export const textareaClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-4 focus:ring-teal-700/15";

export const dialogFooter = "mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end";
