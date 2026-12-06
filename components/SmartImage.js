"use client";

import { useEffect, useState } from "react";

/**
 * Image with a graceful fallback. Used for local assets and for the temporary
 * Cloudinary placeholder URLs until the real images are uploaded.
 */
export default function SmartImage({
  src,
  alt,
  fallbackLabel = "IK11",
  className = "",
  imgClassName = "",
  eager = false,
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt || fallbackLabel}
        className={`flex items-center justify-center bg-gradient-to-br from-zinc-800 via-zinc-900 to-zinc-950 ${className}`}
      >
        <span className="space-font px-4 text-center text-sm font-medium tracking-wide text-zinc-500">
          {fallbackLabel}
        </span>
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      onError={() => setFailed(true)}
      className={`h-full w-full object-cover ${className} ${imgClassName}`}
    />
  );
}
