"use client";

import { Calendar } from "lucide-react";
import { FadeIn } from "@/components/Animations";
import { EmptyState, ErrorState, LoadingCards } from "@/components/AsyncState";
import SectionHeading from "@/components/SectionHeading";
import { site } from "@/data/site";
import { usePublishedCollection } from "@/hooks/usePublishedCollection";
import { COLLECTIONS } from "@/lib/firestore";

export default function Experience() {
  const { items: experiences, loading, error, isEmpty, retry } =
    usePublishedCollection(COLLECTIONS.experiences);

  return (
    <section id="experience" className="relative py-24">
      <div className="container mx-auto px-6">
        <FadeIn>
          <SectionHeading {...site.headings.experience} />
        </FadeIn>

        {loading ? (
          <LoadingCards count={2} className="mx-auto max-w-3xl" />
        ) : error ? (
          <ErrorState onRetry={retry} />
        ) : isEmpty ? (
          <EmptyState />
        ) : (
          <div className="relative mx-auto max-w-3xl">
            <div className="absolute bottom-0 left-0 top-0 w-px bg-gradient-to-b from-violet-500/50 via-zinc-800 to-transparent md:left-8" />

            <div className="space-y-10 md:space-y-12">
              {experiences.map((experience, index) => (
                <FadeIn
                  key={experience.id}
                  delay={index * 0.15}
                  className="relative pl-8 md:pl-24"
                >
                  <div className="absolute left-[-4px] top-1.5 h-2.5 w-2.5 rounded-full bg-violet-500 ring-4 ring-zinc-950 md:left-[28px]" />

                  <div className="rounded-2xl border border-zinc-800/50 bg-zinc-900/50 p-5 transition-colors hover:border-violet-500/30 hover:bg-zinc-900/80 sm:p-6">
                    <div className="mb-4 flex flex-col justify-between gap-3 md:flex-row md:items-center">
                      <div>
                        <h3 className="text-lg font-semibold text-zinc-100 sm:text-xl">
                          {experience.title}
                        </h3>
                        <p className="space-font mt-1 font-medium text-violet-400">
                          {experience.company}
                        </p>
                      </div>
                      <div className="flex w-fit items-center gap-2 rounded-full border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-sm text-zinc-500">
                        <Calendar className="h-4 w-4" />
                        {experience.duration}
                      </div>
                    </div>
                    <p className="leading-relaxed text-zinc-400">
                      {experience.description}
                    </p>
                  </div>
                </FadeIn>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
