"use client";
import { FadeIn, StaggerContainer, StaggerItem } from "@/components/Animations";
import { portfolioData } from "@/data/portfolio";
import { ExternalLink } from "lucide-react";
import { FaGithub } from "react-icons/fa";
import Link from "next/link";

export default function Projects() {
  const { projects } = portfolioData;

  return (
    <section id="projects" className="py-24 relative bg-zinc-900/50">
      <div className="container mx-auto px-6">
        <FadeIn>
          <h2 className="space-font text-3xl md:text-5xl font-bold mb-16 text-zinc-100 flex items-center gap-4">
            <span className="text-violet-500 text-xl font-normal">04.</span>
            Featured Projects
            <div className="h-px bg-zinc-800 flex-grow ml-4" />
          </h2>
        </FadeIn>

        <StaggerContainer className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {projects.map((project, index) => (
            <StaggerItem key={index}>
              <div className="group h-full flex flex-col bg-zinc-950 rounded-2xl border border-zinc-800 overflow-hidden hover:border-violet-500/50 transition-all duration-300 hover:shadow-[0_0_30px_rgba(139,92,246,0.15)] hover:-translate-y-2">
                {/* Project Image Placeholder */}
                <div className="relative aspect-video bg-zinc-900 overflow-hidden border-b border-zinc-800">
                  <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 to-transparent z-10 opacity-60" />
                  <div 
                    className="w-full h-full bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
                    style={{ backgroundImage: `url(${project.image})` }}
                  >
                    <div className="w-full h-full flex items-center justify-center text-zinc-700 bg-zinc-900">
                      Project Image
                    </div>
                  </div>
                </div>

                <div className="p-6 flex flex-col flex-grow">
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="text-xl font-bold text-zinc-100 group-hover:text-violet-400 transition-colors">
                      {project.title}
                    </h3>
                    <div className="flex gap-3 text-zinc-400">
                      <Link href={project.githubUrl} className="hover:text-violet-400 transition-colors">
                        <FaGithub className="w-5 h-5" />
                      </Link>
                      <Link href={project.liveUrl} className="hover:text-violet-400 transition-colors">
                        <ExternalLink className="w-5 h-5" />
                      </Link>
                    </div>
                  </div>
                  
                  <p className="text-zinc-400 mb-6 flex-grow text-sm leading-relaxed">
                    {project.description}
                  </p>

                  <div className="flex flex-wrap gap-2 mt-auto">
                    {project.tags.map((tag, i) => (
                      <span 
                        key={i} 
                        className="text-xs font-medium space-font text-violet-300 bg-violet-500/10 border border-violet-500/20 px-2.5 py-1 rounded-md"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </div>
    </section>
  );
}
