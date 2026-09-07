"use client";
import { FadeIn } from "@/components/Animations";
import { portfolioData } from "@/data/portfolio";
import { Calendar } from "lucide-react";

export default function Experience() {
  const { experience } = portfolioData;

  return (
    <section id="experience" className="py-24 relative">
      <div className="container mx-auto px-6">
        <FadeIn>
          <h2 className="space-font text-3xl md:text-5xl font-bold mb-16 text-zinc-100 flex items-center gap-4">
            <span className="text-violet-500 text-xl font-normal">03.</span>
            Experience
            <div className="h-px bg-zinc-800 flex-grow ml-4" />
          </h2>
        </FadeIn>

        <div className="max-w-3xl mx-auto relative">
          {/* Vertical Timeline Line */}
          <div className="absolute left-0 md:left-8 top-0 bottom-0 w-px bg-gradient-to-b from-violet-500/50 via-zinc-800 to-transparent" />

          <div className="space-y-12">
            {experience.map((exp, index) => (
              <FadeIn key={index} delay={index * 0.2} className="relative pl-8 md:pl-24">
                {/* Timeline Dot */}
                <div className="absolute left-[-4px] md:left-[28px] top-1.5 w-2.5 h-2.5 rounded-full bg-violet-500 ring-4 ring-zinc-950" />
                
                <div className="bg-zinc-900/50 border border-zinc-800/50 p-6 rounded-2xl transition-colors hover:border-violet-500/30 hover:bg-zinc-900/80">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
                    <div>
                      <h3 className="text-xl font-semibold text-zinc-100">{exp.role}</h3>
                      <p className="text-violet-400 font-medium space-font mt-1">{exp.company}</p>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-zinc-500 bg-zinc-950 px-3 py-1.5 rounded-full w-fit border border-zinc-800">
                      <Calendar className="w-4 h-4" />
                      {exp.duration}
                    </div>
                  </div>
                  <p className="text-zinc-400 leading-relaxed">
                    {exp.description}
                  </p>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
