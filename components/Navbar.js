"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { site } from "@/data/site";

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/5 bg-zinc-950/70 backdrop-blur-md">
      <nav className="container mx-auto flex h-16 items-center justify-between px-6">
        <Link
          href={site.brand.href}
          className="flex items-center"
          onClick={() => setOpen(false)}
          aria-label={site.brand.name}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/portfolio_header_logo.png"
            alt={site.brand.name}
            className="h-10 w-auto object-contain sm:h-12"
          />
        </Link>

        <ul className="hidden items-center gap-6 lg:flex">
          {site.nav.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className="text-sm font-medium text-zinc-400 transition-colors hover:text-violet-300"
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>

        <button
          type="button"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
          className="rounded-lg border border-zinc-800 p-2 text-zinc-300 transition-colors hover:border-violet-500/40 hover:text-violet-300 lg:hidden"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="overflow-hidden border-t border-white/5 bg-zinc-950/95 lg:hidden"
          >
            <ul className="container mx-auto flex flex-col gap-1 px-6 py-4">
              {site.nav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="block rounded-lg px-3 py-2 text-sm font-medium text-zinc-300 transition-colors hover:bg-violet-500/10 hover:text-violet-300"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
