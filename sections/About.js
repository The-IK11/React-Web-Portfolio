"use client";

import { FadeIn } from "@/components/Animations";
import SectionHeading from "@/components/SectionHeading";
import SmartImage from "@/components/SmartImage";
import { profile } from "@/data/profile";
import { site } from "@/data/site";

export default function About() {
  return (
    <section id="about" className="relative py-24">
      <div className="container mx-auto px-6">
        <FadeIn>
          <SectionHeading {...site.headings.about} />
        </FadeIn>

        <div className="grid items-center gap-12 md:grid-cols-2">
          <FadeIn delay={0.2} direction="right">
            <div className="space-y-4">
              {profile.about.paragraphs.map((paragraph) => (
                <p key={paragraph} className="text-base leading-relaxed text-zinc-400 sm:text-lg">
                  {paragraph}
                </p>
              ))}
            </div>

            <dl className="mt-8 grid grid-cols-3 gap-3">
              {profile.about.facts.map((fact) => (
                <div
                  key={fact.label}
                  className="rounded-xl border border-zinc-800 bg-zinc-900/40 px-3 py-4 text-center"
                >
                  <dt className="sr-only">{fact.label}</dt>
                  <dd className="space-font text-2xl font-bold text-violet-400">
                    {fact.value}
                  </dd>
                  <dd className="mt-1 text-[11px] uppercase leading-tight tracking-wide text-zinc-500">
                    {fact.label}
                  </dd>
                </div>
              ))}
            </dl>
          </FadeIn>

          <FadeIn delay={0.4} direction="left" className="group relative">
            <div className="relative mx-auto h-64 w-64 overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900 transition-transform duration-500 group-hover:scale-[1.02] md:h-80 md:w-80">
              <div className="absolute inset-0 z-10 bg-gradient-to-tr from-violet-500/20 to-transparent mix-blend-overlay transition-opacity duration-500 group-hover:opacity-0" />
              <SmartImage
                src={profile.photo}
                alt={profile.photoAlt}
                fallbackLabel={profile.nickname}
                eager
              />
            </div>
            <div className="absolute left-1/2 top-4 -z-10 h-64 w-64 -translate-x-[calc(50%-16px)] rounded-2xl border-2 border-violet-500/50 transition-transform duration-500 group-hover:-translate-y-4 md:h-80 md:w-80" />
          </FadeIn>
        </div>
      </div>
    </section>
  );
}
