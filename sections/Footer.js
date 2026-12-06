"use client";

import Link from "next/link";
import { ArrowUp } from "lucide-react";
import SocialLinks from "@/components/SocialLinks";
import { profile } from "@/data/profile";
import { site } from "@/data/site";

export default function Footer() {
  return (
    <footer className="border-t border-zinc-900 bg-zinc-950 py-12">
      <div className="container mx-auto flex flex-col items-center px-6">
        <SocialLinks socials={profile.socials} />

        <p className="mt-8 text-center text-sm text-zinc-600">
          Designed &amp; Built by{" "}
          <span className="text-violet-400/80">{profile.name}</span>
        </p>
        <p className="space-font mt-2 text-center text-xs text-zinc-700">
          {site.footer.tagline}
        </p>
        <p className="mt-1 text-center text-xs text-zinc-700">
          &copy; {new Date().getFullYear()} {profile.name}. {site.footer.rights}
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
