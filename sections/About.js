"use client";
import { FadeIn } from "@/components/Animations";
import { portfolioData } from "@/data/portfolio";

export default function About() {
  const { about } = portfolioData;

  return (
    <section id="about" className="py-24 relative">
      <div className="container mx-auto px-6">
        <FadeIn>
          <h2 className="space-font text-3xl md:text-5xl font-bold mb-12 text-zinc-100 flex items-center gap-4">
            <span className="text-violet-500 text-xl font-normal">01.</span>
            About Me
            <div className="h-px bg-zinc-800 flex-grow ml-4" />
          </h2>
        </FadeIn>

        <div className="grid md:grid-cols-2 gap-12 items-center">
          <FadeIn delay={0.2} direction="right">
            <p className="text-lg text-zinc-400 leading-relaxed">
              {about.bio}
            </p>
          </FadeIn>
          
          <FadeIn delay={0.4} direction="left" className="relative group">
            {/* Image Wrapper */}
            <div className="relative w-64 h-64 md:w-80 md:h-80 mx-auto rounded-2xl overflow-hidden border border-zinc-800 bg-zinc-900 transition-transform duration-500 group-hover:scale-[1.02]">
              <div className="absolute inset-0 bg-gradient-to-tr from-violet-500/20 to-transparent mix-blend-overlay z-10 transition-opacity duration-500 group-hover:opacity-0" />
              {/* Note: In a real app, use next/image. Using div as placeholder here */}
              <div 
                className="w-full h-full bg-cover bg-center"
                style={{ backgroundImage: `url(${about.photoPlaceholder})` }}
              >
                {/* Fallback pattern if image is missing */}
                <div className="w-full h-full bg-zinc-800 flex items-center justify-center text-zinc-600 space-font text-xl font-medium">
                  IK11
                </div>
              </div>
            </div>
            {/* Decorative background box */}
            <div className="absolute top-4 left-1/2 -translate-x-[calc(50%-16px)] w-64 h-64 md:w-80 md:h-80 border-2 border-violet-500/50 rounded-2xl -z-10 transition-transform duration-500 group-hover:translate-x-[-50%] group-hover:translate-y-[-16px]" />
          </FadeIn>
        </div>
      </div>
    </section>
  );
}
