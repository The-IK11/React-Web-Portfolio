"use client";

import { ExternalLink } from "lucide-react";
import { FaApple, FaGooglePlay } from "react-icons/fa";
import { FadeIn, StaggerContainer, StaggerItem } from "@/components/Animations";
import { EmptyState, ErrorState, LoadingCards } from "@/components/AsyncState";
import SectionHeading from "@/components/SectionHeading";
import SmartImage from "@/components/SmartImage";
import { site } from "@/data/site";
import { usePublishedCollection } from "@/hooks/usePublishedCollection";
import { COLLECTIONS } from "@/lib/firestore";

const storeLinks = [
  { key: "playStoreUrl", label: "Google Play", Icon: FaGooglePlay },
  { key: "appStoreUrl", label: "App Store", Icon: FaApple },
  { key: "demoUrl", label: "Demo", Icon: ExternalLink },
];

export default function Projects() {
  const { items: projects, loading, error, isEmpty, retry } =
    usePublishedCollection(COLLECTIONS.projects);

  return (
    <section id="projects" className="relative py-24">
      <div className="container mx-auto px-6">
        <FadeIn>
          <SectionHeading {...site.headings.projects} />
        </FadeIn>

        {loading ? (
          <LoadingCards
            count={6}
            className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
          />
        ) : error ? (
          <ErrorState onRetry={retry} />
        ) : isEmpty ? (
          <EmptyState />
        ) : (
          <StaggerContainer className="grid gap-6 sm:gap-8 md:grid-cols-2 lg:grid-cols-3">
            {projects.map((project) => (
              <StaggerItem key={project.id} className="h-full">
                <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950 transition-all duration-300 hover:-translate-y-2 hover:border-violet-500/50 hover:shadow-[0_0_30px_rgba(139,92,246,0.15)]">
                  <div className="relative aspect-video w-full overflow-hidden border-b border-zinc-800 bg-zinc-900">
                    <SmartImage
                      src={project.imageUrl}
                      alt={project.title}
                      fallbackLabel={project.title}
                      className="transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>

                  <div className="flex flex-grow flex-col p-5 sm:p-6">
                    <div className="mb-3 flex items-start justify-between gap-3">
                      <h3 className="text-lg font-bold text-zinc-100 transition-colors group-hover:text-violet-400 sm:text-xl">
                        {project.title}
                      </h3>
                      <div className="flex shrink-0 gap-2 text-zinc-400">
                        {storeLinks.map(({ key, label, Icon }) =>
                          project[key] ? (
                            <a
                              key={key}
                              href={project[key]}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`${project.title} on ${label}`}
                              className="transition-colors hover:text-violet-400"
                            >
                              <Icon className="h-5 w-5" />
                            </a>
                          ) : null
                        )}
                      </div>
                    </div>

                    <p className="mb-5 flex-grow text-sm leading-relaxed text-zinc-400">
                      {project.description}
                    </p>

                    <div className="mt-auto flex flex-wrap gap-2">
                      {project.technologies?.map((technology) => (
                        <span
                          key={technology}
                          className="space-font rounded-md border border-violet-500/20 bg-violet-500/10 px-2.5 py-1 text-xs font-medium text-violet-300"
                        >
                          {technology}
                        </span>
                      ))}
                    </div>

                    {project.statusNote ? (
                      <p className="mt-4 rounded-lg border border-amber-500/20 bg-amber-500/5 px-3 py-2 text-xs leading-relaxed text-amber-200/80">
                        {project.statusNote}
                      </p>
                    ) : null}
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
