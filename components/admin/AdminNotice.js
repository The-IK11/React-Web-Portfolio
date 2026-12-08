"use client";

import { AlertTriangle, CheckCircle2, X } from "lucide-react";

export default function AdminNotice({ notice, onClose }) {
  if (!notice) return null;

  const isError = notice.type === "error";

  return (
    <div
      role={isError ? "alert" : "status"}
      className={`mb-5 flex items-start gap-3 rounded-xl border px-4 py-3 text-sm ${
        isError
          ? "border-red-500/30 bg-red-500/10 text-red-200"
          : "border-emerald-500/30 bg-emerald-500/10 text-emerald-200"
      }`}
    >
      {isError ? (
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
      ) : (
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
      )}
      <p className="min-w-0 flex-1">{notice.message}</p>
      <button
        type="button"
        onClick={onClose}
        aria-label="Dismiss notification"
        className={`rounded p-0.5 transition-colors ${
          isError ? "hover:text-red-100" : "hover:text-emerald-100"
        }`}
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
