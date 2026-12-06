"use client";

import { FadeIn, StaggerContainer, StaggerItem } from "@/components/Animations";
import { EmptyState, ErrorState, LoadingCards } from "@/components/AsyncState";
import SectionHeading from "@/components/SectionHeading";
import SmartImage from "@/components/SmartImage";
import { site } from "@/data/site";
import { usePublishedCollection } from "@/hooks/usePublishedCollection";
import { COLLECTIONS } from "@/lib/firestore";

export default function Services() {
  const { items: services, loading, error, isEmpty, retry } =
    usePublishedCollection(COLLECTIONS.services);

  return (
    <section id="services" className="relative bg-zinc-900/50 py-24">
      <div className="container mx-auto px-6">
        <FadeIn>
          <SectionHeading {...site.headings.services} />
        </FadeIn>

        {loading ? (
          <LoadingCards count={4} className="md:grid-cols-2" />
        ) : error ? (
          <ErrorState onRetry={retry} />
        ) : isEmpty ? (
          <EmptyState />
        ) : (
          <StaggerContainer className="grid gap-6 md:grid-cols-2">
            {services.map((service) => (
              <StaggerItem key={service.id} className="h-full">
                <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950 transition-colors hover:border-violet-500/40 sm:flex-row">
                  <div className="relative h-44 w-full shrink-0 overflow-hidden border-b border-zinc-800 bg-zinc-900 sm:h-auto sm:w-44 sm:border-b-0 sm:border-r">
                    <SmartImage
                      src={service.imageUrl}
                      alt={service.title}
                      fallbackLabel={service.title}
                      className="transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-5 sm:p-6">
                    <h3 className="mb-2 text-lg font-bold text-zinc-100 transition-colors group-hover:text-violet-300">
                      {service.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-zinc-400">
                      {service.description}
                    </p>
                  </div>
                </article>
              </StaggerItem>
            ))}
          </StaggerContainer>
        )}
      </div>
    </section>
  );
}
