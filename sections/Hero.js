"use client";

import Link from "next/link";
import { ArrowRight, Download, Mail } from "lucide-react";
import { FadeIn } from "@/components/Animations";
import Scene3D from "@/components/Scene3D";
import { useSiteSettings } from "@/components/SiteSettingsProvider";
import { profile } from "@/data/profile";

export default function Hero() {
  const { settings } = useSiteSettings();
  const { hero } = settings;
  const profileSettings = settings.profile;

  return (
    <section
      id="home"
      className="relative flex min-h-screen items-center justify-center overflow-hidden pt-20"
    >
      <Scene3D />

      <div className="pointer-events-none absolute left-1/2 top-1/2 z-0 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-500/20 blur-[120px]" />

      <div className="container relative z-10 mx-auto px-6">
        <div className="flex max-w-3xl flex-col items-start">
          <FadeIn delay={0.1}>
            <div className="mb-6 inline-flex flex-wrap items-center gap-2 rounded-full border border-violet-500/20 bg-violet-500/10 px-3 py-1 text-sm font-medium text-violet-300">
              <span className="h-2 w-2 animate-pulse rounded-full bg-violet-500" />
              <span>{profileSettings.role}</span>
              <span aria-hidden="true" className="text-violet-500/60">
                ·
              </span>
              <span>{hero.availability}</span>
            </div>
          </FadeIn>

          <FadeIn delay={0.2}>
            <h1 className="space-font mb-4 text-4xl font-bold tracking-tight text-white sm:text-5xl md:text-7xl">
              {hero.heading}{" "}
              <span className="bg-gradient-to-r from-violet-400 to-indigo-400 bg-clip-text text-transparent">
                {profileSettings.name}
              </span>
            </h1>
          </FadeIn>

          <FadeIn delay={0.3}>
            <h2 className="mb-4 max-w-2xl text-xl font-medium text-zinc-400 sm:text-2xl md:text-3xl">
              {hero.subtitle}
            </h2>
          </FadeIn>

          <FadeIn delay={0.4}>
            <p className="mb-2 hidden text-base text-zinc-500 md:block md:text-lg">
              {hero.introDesktop}
            </p>
            <p className="mb-10 text-base text-zinc-500 md:hidden">
              {hero.introMobile}
            </p>
          </FadeIn>

          <FadeIn delay={0.5} className="flex flex-wrap items-center gap-4">
            <a
              href={profile.resume.path}
              download={profile.resume.downloadName}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-6 py-3.5 font-medium text-white shadow-[0_0_20px_rgba(139,92,246,0.3)] transition-all hover:scale-105 hover:bg-violet-500 hover:shadow-[0_0_30px_rgba(139,92,246,0.5)] active:scale-95 sm:px-8 sm:py-4"
            >
              <Download className="h-4 w-4" />
              {hero.resumeLabel}
            </a>
            <Link
              href="#contact"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900 px-6 py-3.5 font-medium text-zinc-300 transition-all hover:scale-105 hover:bg-zinc-800 active:scale-95 sm:px-8 sm:py-4"
            >
              <Mail className="h-4 w-4" />
              {hero.hireLabel}
            </Link>
          </FadeIn>

          <FadeIn delay={0.6}>
            <Link
              href="#projects"
              className="mt-10 inline-flex items-center gap-2 text-sm font-medium text-zinc-500 transition-colors hover:text-violet-300"
            >
              Scroll to see my work
              <ArrowRight className="h-4 w-4" />
            </Link>
          </FadeIn>
        </div>
      </div>
    </section>
  );
}
