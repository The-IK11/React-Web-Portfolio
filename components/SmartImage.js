"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";

/**
 * Image with a graceful fallback and optional click-to-preview popup dialog.
 */
export default function SmartImage({
  src,
  alt,
  fallbackLabel = "IK11",
  className = "",
  imgClassName = "",
  eager = false,
  previewable = true,
}) {
  const [failedSrc, setFailedSrc] = useState(null);
  const [isOpen, setIsOpen] = useState(false);

  const failed = failedSrc === src;

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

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

  const openPreview = () => {
    if (previewable) {
      setIsOpen(true);
    }
  };

  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        onError={() => setFailedSrc(src)}
        onClick={openPreview}
        role={previewable ? "button" : undefined}
        tabIndex={previewable ? 0 : undefined}
        aria-label={
          previewable ? `View full image: ${alt || fallbackLabel}` : undefined
        }
        onKeyDown={
          previewable
            ? (event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  openPreview();
                }
              }
            : undefined
        }
        className={`h-full w-full object-cover ${previewable ? "cursor-zoom-in" : ""} ${className} ${imgClassName}`}
      />

      {previewable && typeof document !== "undefined"
        ? createPortal(
            <AnimatePresence>
              {isOpen ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  onClick={() => setIsOpen(false)}
                  role="dialog"
                  aria-modal="true"
                  aria-label={alt || fallbackLabel}
                  className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-4 backdrop-blur-md sm:p-8"
                >
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    aria-label="Close image preview"
                    className="fixed right-4 top-4 z-[101] rounded-full border border-zinc-700 bg-zinc-900/90 p-2.5 text-zinc-300 transition-colors hover:border-violet-500/50 hover:text-white sm:right-6 sm:top-6"
                  >
                    <X className="h-5 w-5" />
                  </button>

                  <motion.div
                    initial={{ opacity: 0, scale: 0.94 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.94 }}
                    transition={{ duration: 0.2, ease: "easeOut" }}
                    onClick={(event) => event.stopPropagation()}
                    className="relative flex max-h-[90vh] max-w-[92vw] flex-col items-center gap-3"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={src}
                      alt={alt}
                      className="max-h-[82vh] max-w-full rounded-xl border border-zinc-800 bg-zinc-950 object-contain shadow-2xl"
                    />
                    {alt ? (
                      <p className="text-center text-sm font-medium text-zinc-300">
                        {alt}
                      </p>
                    ) : null}
                  </motion.div>
                </motion.div>
              ) : null}
            </AnimatePresence>,
            document.body
          )
        : null}
    </>
  );
}
