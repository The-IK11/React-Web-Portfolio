"use client";

import { Award, GraduationCap } from "lucide-react";
import { FadeIn } from "@/components/Animations";
import { EmptyState, ErrorState, LoadingCards } from "@/components/AsyncState";
import SectionHeading from "@/components/SectionHeading";
import { site } from "@/data/site";
import { usePublishedCollection } from "@/hooks/usePublishedCollection";
import { COLLECTIONS } from "@/lib/firestore";

export default function Education() {
  const education = usePublishedCollection(COLLECTIONS.education);
  const certifications = usePublishedCollection(COLLECTIONS.certifications);

  const loading = education.loading || certifications.loading;
  const error = education.error || certifications.error;
  const isEmpty = education.isEmpty && certifications.isEmpty;

  const retry = () => {
    if (education.error) education.retry();
    if (certifications.error) certifications.retry();
  };

  return (
    <section id="education" className="relative bg-zinc-900/50 py-24">
      <div className="container mx-auto px-6">
        <FadeIn>
          <SectionHeading {...site.headings.education} />
        </FadeIn>

        {loading ? (
          <LoadingCards count={3} className="md:grid-cols-2" />
        ) : error ? (
          <ErrorState onRetry={retry} />
        ) : isEmpty ? (
          <EmptyState />
        ) : (
          <div className="grid gap-10 md:grid-cols-5">
            <div className="md:col-span-3">
              <h3 className="mb-5 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-zinc-400">
                <GraduationCap className="h-4 w-4 text-violet-400" />
                Education
              </h3>

              {education.loading ? (
                <LoadingCards count={3} />
              ) : education.isEmpty ? (
                <EmptyState message="No education entries published yet." />
              ) : (
                <ol className="space-y-4">
                  {education.items.map((entry) => (
                    <li
                      key={entry.id}
                      className="rounded-2xl border border-zinc-800 bg-zinc-950/60 p-5"
                    >
                      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                        <div>
                          <h4 className="font-semibold text-zinc-100">
                            {entry.title}
                          </h4>
                          <p className="mt-1 text-sm text-violet-300/90">
                            {entry.institution}
                            {entry.location ? ` — ${entry.location}` : ""}
                          </p>
                        </div>
                        <span className="shrink-0 rounded-full border border-zinc-800 bg-zinc-900 px-3 py-1 text-xs text-zinc-400">
                          {entry.period}
                        </span>
                      </div>
                      {entry.result ? (
                        <p className="mt-3 text-sm text-zinc-500">{entry.result}</p>
                      ) : null}
                    </li>
                  ))}
                </ol>
              )}
            </div>

            <div className="md:col-span-2">
              <h3 className="mb-5 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-zinc-400">
                <Award className="h-4 w-4 text-violet-400" />
                Certifications
              </h3>

              {certifications.loading ? (
                <LoadingCards count={1} />
              ) : certifications.isEmpty ? (
                <EmptyState message="No certifications published yet." />
              ) : (
                <ul className="space-y-4">
                  {certifications.items.map((certification) => (
                    <li
                      key={certification.id}
                      className="rounded-2xl border border-zinc-800 bg-zinc-950/60 p-5"
                    >
                      <h4 className="font-semibold text-zinc-100">
                        {certification.title}
                      </h4>
                      <p className="mt-1 text-sm text-violet-300/90">
                        {certification.issuer}
                      </p>
                      <p className="mt-3 text-xs text-zinc-500">
                        {certification.date}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
