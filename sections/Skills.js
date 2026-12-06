"use client";

import * as Icons from "lucide-react";
import { FadeIn, StaggerContainer, StaggerItem } from "@/components/Animations";
import { EmptyState, ErrorState, LoadingCards } from "@/components/AsyncState";
import SectionHeading from "@/components/SectionHeading";
import { skillIconMap } from "@/data/skillIcons";
import { site } from "@/data/site";
import { usePublishedCollection } from "@/hooks/usePublishedCollection";
import { COLLECTIONS } from "@/lib/firestore";

export default function Skills() {
  const { items: skills, loading, error, isEmpty, retry } = usePublishedCollection(
    COLLECTIONS.skills
  );

  return (
    <section id="skills" className="relative bg-zinc-900/50 py-24">
      <div className="container mx-auto px-6">
        <FadeIn>
          <SectionHeading {...site.headings.skills} />
        </FadeIn>

        {loading ? (
          <LoadingCards
            count={12}
            className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-5"
          />
        ) : error ? (
          <ErrorState onRetry={retry} />
        ) : isEmpty ? (
          <EmptyState />
        ) : (
          <StaggerContainer className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 md:gap-4 lg:grid-cols-5">
            {skills.map((skill) => {
              const IconComponent =
                Icons[skillIconMap[skill.icon]] || Icons.Code2;

              return (
                <StaggerItem key={skill.id}>
                  <div className="group flex h-full flex-col items-center justify-center rounded-2xl border border-zinc-800 bg-zinc-950 p-5 transition-all duration-300 hover:-translate-y-1 hover:border-violet-500/50 hover:bg-violet-500/5 hover:shadow-[0_0_20px_rgba(139,92,246,0.1)] md:p-6">
                    <IconComponent
                      className="mb-3 h-8 w-8 transition-transform duration-300 group-hover:scale-110"
                      style={{ color: skill.color }}
                    />
                    <span className="text-center text-sm font-medium text-zinc-300 group-hover:text-zinc-100">
                      {skill.title}
                    </span>
                  </div>
                </StaggerItem>
              );
            })}
          </StaggerContainer>
        )}
      </div>
    </section>
  );
}
