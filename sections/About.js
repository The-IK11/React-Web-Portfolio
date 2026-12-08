"use client";

import { motion } from "framer-motion";
import { FadeIn } from "@/components/Animations";
import SectionHeading from "@/components/SectionHeading";
import SmartImage from "@/components/SmartImage";
import { useSiteSettings } from "@/components/SiteSettingsProvider";
import { profile } from "@/data/profile";
import { site } from "@/data/site";
import { splitAdditionalParagraphs } from "@/lib/siteSettingsDefaults";
import { usePrefersReducedMotion } from "@/lib/usePrefersReducedMotion";

export default function About() {
  const { settings } = useSiteSettings();
  const reduceMotion = usePrefersReducedMotion();
  const { about, animations } = settings;
  const profileSettings = settings.profile;

  const animateProfile = animations.profileEnabled && !reduceMotion;
  const floatProfile = animateProfile && animations.profileStyle === "float";
  const pulseProfile = animateProfile && animations.profileStyle === "pulse";

  const paragraphs = [
    about.description,
    ...splitAdditionalParagraphs(about.additionalText),
  ].filter(Boolean);

  return (
    <section id="about" className="relative py-24">
      <div className="container mx-auto px-6">
        <FadeIn>
          <SectionHeading
            number={site.headings.about.number}
            title={about.heading}
          />
        </FadeIn>

        <div className="grid items-center gap-12 md:grid-cols-2">
          <FadeIn delay={0.2} direction="right">
            <div className="space-y-4">
              {paragraphs.map((paragraph, index) => (
                <p
                  key={`${index}-${paragraph.slice(0, 24)}`}
                  className="text-base leading-relaxed text-zinc-400 sm:text-lg"
                >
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

          <FadeIn delay={0.4} direction="left">
            <motion.div
              initial={
                animateProfile ? { opacity: 0, scale: 0.94, y: 24 } : false
              }
              whileInView={
                animateProfile ? { opacity: 1, scale: 1, y: 0 } : undefined
              }
              animate={
                animateProfile ? undefined : { opacity: 1, scale: 1, y: 0 }
              }
              viewport={{ once: true, margin: "-80px" }}
              transition={{
                duration: 0.75,
                ease: [0.21, 0.47, 0.32, 0.98],
              }}
              className={`relative mx-auto h-64 w-64 md:h-80 md:w-80 ${
                animateProfile ? "group" : ""
              }`}
            >
              <motion.div
                animate={
                  floatProfile
                    ? { y: [0, -8, 0] }
                    : pulseProfile
                      ? {
                          boxShadow: [
                            "0 0 0px rgba(139,92,246,0)",
                            "0 0 42px rgba(139,92,246,0.28)",
                            "0 0 0px rgba(139,92,246,0)",
                          ],
                        }
                      : {
                          y: 0,
                          boxShadow: "0 0 0px rgba(139,92,246,0)",
                        }
                }
                transition={
                  floatProfile
                    ? { duration: 6, repeat: Infinity, ease: "easeInOut" }
                    : pulseProfile
                      ? {
                          duration: 4.5,
                          repeat: Infinity,
                          ease: "easeInOut",
                        }
                      : { duration: 0.2 }
                }
                className="relative h-full w-full will-change-transform"
              >
                <div className="relative h-full w-full overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900 shadow-[0_0_35px_rgba(139,92,246,0.12)] transition-[transform,border-color,box-shadow] duration-500 group-hover:scale-[1.02] group-hover:border-violet-500/40 group-hover:shadow-[0_0_50px_rgba(139,92,246,0.25)]">
                  <div className="absolute inset-0 z-10 bg-gradient-to-tr from-violet-500/20 to-transparent mix-blend-overlay transition-opacity duration-500 group-hover:opacity-0" />
                  <SmartImage
                    src={profileSettings.photoUrl || profile.photo}
                    alt={`${profileSettings.name} profile picture`}
                    fallbackLabel={profile.nickname}
                    eager
                  />
                </div>
                <div className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-inset ring-violet-400/20 transition-colors duration-500 group-hover:ring-violet-400/40" />
              </motion.div>
              <div className="absolute left-1/2 top-4 -z-10 h-64 w-64 -translate-x-[calc(50%-16px)] rounded-2xl border-2 border-violet-500/50 transition-transform duration-500 group-hover:-translate-y-4 md:h-80 md:w-80" />
            </motion.div>
          </FadeIn>
        </div>
      </div>
    </section>
  );
}
