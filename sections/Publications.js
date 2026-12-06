"use client";

import { ArrowUpRight } from "lucide-react";
import { FadeIn } from "@/components/Animations";
import { EmptyState, ErrorState, LoadingCards } from "@/components/AsyncState";
import SectionHeading from "@/components/SectionHeading";
import SmartImage from "@/components/SmartImage";
import { site } from "@/data/site";
import { usePublishedCollection } from "@/hooks/usePublishedCollection";
import { COLLECTIONS } from "@/lib/firestore";

export default function Publications() {
  const { items: publications, loading, error, isEmpty, retry } =
    usePublishedCollection(COLLECTIONS.publications);

  return (
    <section id="publications" className="relative py-24">
      <div className="container mx-auto px-6">
        <FadeIn>
          <SectionHeading {...site.headings.publications} />
        </FadeIn>

        {loading ? (
          <LoadingCards count={4} className="md:grid-cols-2" />
        ) : error ? (
          <ErrorState onRetry={retry} />
        ) : isEmpty ? (
          <EmptyState />
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {publications.map((publication, index) => (
              <FadeIn key={publication.id} delay={index * 0.08}>
                <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/40 transition-colors hover:border-violet-500/40 sm:flex-row">
                  <div className="relative h-40 w-full shrink-0 overflow-hidden border-b border-zinc-800 bg-zinc-900 sm:h-auto sm:w-40 sm:border-b-0 sm:border-r">
                    <SmartImage
                      src={publication.imageUrl}
                      alt={publication.title}
                      fallbackLabel={publication.title}
                      className="transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>

                  <div className="flex flex-grow flex-col p-5">
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      <span className="rounded-md border border-violet-500/20 bg-violet-500/10 px-2 py-0.5 text-[11px] font-medium text-violet-300">
                        {publication.type}
                      </span>
                      <span className="text-[11px] text-zinc-500">
                        {publication.date}
                      </span>
                    </div>

                    <h3 className="mb-2 font-bold text-zinc-100 transition-colors group-hover:text-violet-300">
                      {publication.title}
                    </h3>
                    <p className="mb-4 flex-grow text-sm leading-relaxed text-zinc-400">
                      {publication.description}
                    </p>

                    <a
                      href={publication.linkUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex w-fit items-center gap-1 text-sm font-medium text-violet-400 transition-colors hover:text-violet-300"
                    >
                      View publication
                      <ArrowUpRight className="h-4 w-4" />
                    </a>
                  </div>
                </article>
              </FadeIn>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
