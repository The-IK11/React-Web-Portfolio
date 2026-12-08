"use client";

import Link from "next/link";
import { ArrowUp } from "lucide-react";
import SocialLinks from "@/components/SocialLinks";
import { useSiteSettings } from "@/components/SiteSettingsProvider";
import { profile } from "@/data/profile";

export default function Footer() {
  const { settings } = useSiteSettings();
  const { footer } = settings;

  return (
    <footer className="border-t border-zinc-900 bg-zinc-950 py-12">
      <div className="container mx-auto flex flex-col items-center px-6">
        <SocialLinks socials={profile.socials} />

        <p className="mt-8 text-center text-sm text-zinc-600">
          {footer.heading}{" "}
          <span className="text-violet-400/80">{settings.profile.name}</span>
        </p>
        {footer.description ? (
          <p className="mt-2 max-w-xl text-center text-sm leading-relaxed text-zinc-500">
            {footer.description}
          </p>
        ) : null}
        {footer.tagline ? (
          <p className="space-font mt-2 text-center text-xs text-zinc-700">
            {footer.tagline}
          </p>
        ) : null}
        <p className="mt-1 text-center text-xs text-zinc-700">
          &copy; {new Date().getFullYear()} {settings.profile.name}.{" "}
          {footer.copyrightText}
        </p>

        <Link
          href="#home"
          className="mt-6 inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 transition-colors hover:text-violet-300"
        >
          <ArrowUp className="h-3.5 w-3.5" />
          Back to top
        </Link>
      </div>
    </footer>
  );
}
