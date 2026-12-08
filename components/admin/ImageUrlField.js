"use client";

import { useState } from "react";
import { ExternalLink, ImageOff, Link2, X } from "lucide-react";
import { isValidHttpsUrl } from "@/lib/contentValidation";

export default function ImageUrlField({
  id,
  label,
  value,
  error,
  help,
  required = false,
  fallbackSrc = "",
  fallbackLabel = "Bundled image",
  onChange,
  onBlur,
}) {
  const [failedUrl, setFailedUrl] = useState(null);
  const url = String(value ?? "").trim();
  const isHttps = isValidHttpsUrl(url);
  const failed = failedUrl === url && Boolean(url);

  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3">
        <label htmlFor={id} className="block text-sm text-zinc-400">
          {label}
          {required ? <span className="text-violet-400"> *</span> : null}
        </label>
        {url ? (
          <button
            type="button"
            onClick={() => onChange("")}
            className="inline-flex items-center gap-1 text-xs text-zinc-500 transition-colors hover:text-red-300"
          >
            <X className="h-3.5 w-3.5" />
            Remove
          </button>
        ) : null}
      </div>

      <div className="relative">
        <Link2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-600" />
        <input
          id={id}
          type="url"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onBlur={onBlur}
          placeholder="https://res.cloudinary.com/…"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : help ? `${id}-help` : undefined}
          className="w-full rounded-xl border border-zinc-800 bg-zinc-950 py-2.5 pl-9 pr-3 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-violet-500 focus:outline-none focus:ring-1 focus:ring-violet-500"
        />
      </div>

      {help ? (
        <p id={`${id}-help`} className="mt-1.5 text-xs text-zinc-500">
          {help}
        </p>
      ) : null}

      <div className="mt-3 overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950">
        {!url ? (
          <div className="flex min-h-32 flex-col items-center justify-center gap-2 px-4 py-8 text-center">
            {fallbackSrc ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={fallbackSrc}
                  alt={fallbackLabel}
                  className="mb-2 max-h-40 w-full object-cover opacity-70"
                />
                <p className="text-xs text-zinc-400">
                  {fallbackLabel} is used while this field is blank.
                </p>
              </>
            ) : (
              <>
                <ImageOff className="h-6 w-6 text-zinc-700" />
                <p className="text-xs text-zinc-500">
                  Paste an HTTPS image URL to see a preview.
                </p>
              </>
            )}
          </div>
        ) : !isHttps ? (
          <div className="flex min-h-32 flex-col items-center justify-center gap-2 px-4 py-8 text-center">
            <ImageOff className="h-6 w-6 text-amber-500/80" />
            <p className="text-xs text-amber-300/80">
              Enter a valid HTTPS URL starting with https://
            </p>
          </div>
        ) : failed ? (
          <div className="flex min-h-32 flex-col items-center justify-center gap-2 px-4 py-8 text-center">
            <ImageOff className="h-6 w-6 text-red-400/80" />
            <p className="text-xs text-red-300/80">
              This image could not be loaded. Check that the URL is public and
              points directly at an image file.
            </p>
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs text-violet-300 hover:text-violet-200"
            >
              Open URL
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        ) : (
          <div className="relative">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={url}
              alt="Image URL preview"
              className="max-h-52 w-full object-cover"
              onError={() => setFailedUrl(url)}
            />
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-md border border-zinc-700 bg-zinc-950/90 px-2 py-1 text-[11px] text-zinc-300 transition-colors hover:border-violet-500/50 hover:text-violet-300"
            >
              Open
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        )}
      </div>

      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-xs text-red-300">
          {error}
        </p>
      ) : null}
    </div>
  );
}
