"use client";
import { FadeIn, StaggerContainer, StaggerItem } from "@/components/Animations";
import { portfolioData } from "@/data/portfolio";
import * as Icons from "lucide-react";

export default function Skills() {
  const { skills } = portfolioData;

  return (
    <section id="skills" className="py-24 relative bg-zinc-900/50">
      <div className="container mx-auto px-6">
        <FadeIn>
          <h2 className="space-font text-3xl md:text-5xl font-bold mb-12 text-zinc-100 flex items-center gap-4">
            <span className="text-violet-500 text-xl font-normal">02.</span>
            My Arsenal
            <div className="h-px bg-zinc-800 flex-grow ml-4" />
          </h2>
        </FadeIn>

        <StaggerContainer className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {skills.map((skill, index) => {
            const IconComponent = Icons[skill.icon] || Icons.Code2;
            
            return (
              <StaggerItem key={index}>
                <div className="group flex flex-col items-center justify-center p-6 bg-zinc-950 border border-zinc-800 rounded-2xl transition-all duration-300 hover:border-violet-500/50 hover:bg-violet-500/5 hover:shadow-[0_0_20px_rgba(139,92,246,0.1)] hover:-translate-y-1">
                  <IconComponent className="w-8 h-8 text-zinc-400 group-hover:text-violet-400 transition-colors mb-3" />
                  <span className="text-sm font-medium text-zinc-300 group-hover:text-zinc-100 text-center">
                    {skill.name}
                  </span>
                </div>
              </StaggerItem>
            );
          })}
        </StaggerContainer>
      </div>
    </section>
  );
}
