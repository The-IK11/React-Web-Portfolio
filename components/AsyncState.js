"use client";

import { AlertTriangle, Inbox, RefreshCw } from "lucide-react";
import { site } from "@/data/site";

export function LoadingCards({ count = 6, className = "" }) {
  return (
    <div
      className={`grid gap-4 ${className}`}
      aria-busy="true"
      aria-label={site.states.loading}
    >
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="animate-pulse rounded-2xl border border-zinc-800 bg-zinc-900/40 p-6"
        >
          <div className="mb-4 h-9 w-9 rounded-full bg-zinc-800" />
          <div className="mb-3 h-3 w-2/3 rounded bg-zinc-800" />
          <div className="h-3 w-1/2 rounded bg-zinc-800/70" />
        </div>
      ))}
    </div>
  );
}

export function EmptyState({ message = site.states.empty }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-800 bg-zinc-900/20 px-6 py-12 text-center">
      <Inbox className="mb-3 h-7 w-7 text-zinc-600" />
      <p className="text-sm text-zinc-500">{message}</p>
    </div>
  );
}

export function ErrorState({ message = site.states.error, onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-red-500/20 bg-red-500/5 px-6 py-12 text-center">
      <AlertTriangle className="mb-3 h-7 w-7 text-red-400/80" />
      <p className="mb-4 text-sm text-red-300/80">{message}</p>
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-2 rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2 text-xs font-medium text-zinc-300 transition-colors hover:border-violet-500/50 hover:text-violet-300"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          {site.states.retry}
        </button>
      ) : null}
    </div>
  );
}

export function Spinner({ label = site.states.loading }) {
  return (
    <div className="flex items-center justify-center gap-3 py-12 text-sm text-zinc-500">
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-zinc-700 border-t-violet-500" />
      {label}
    </div>
  );
}
