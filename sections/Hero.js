"use client";
import { FadeIn } from "@/components/Animations";
import { portfolioData } from "@/data/portfolio";
import { ArrowRight, Mail } from "lucide-react";
import Link from "next/link";
import Scene3D from "@/components/Scene3D";

export default function Hero() {
  const { hero } = portfolioData;

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20">
      {/* 3D Background */}
      <Scene3D />

      {/* Background glow (fallback/addition to 3D) */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-violet-500/20 rounded-full blur-[120px] pointer-events-none z-0" />

      <div className="container mx-auto px-6 relative z-10">
        <div className="max-w-3xl flex flex-col items-start">
          <FadeIn delay={0.1}>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-300 text-sm font-medium mb-6">
              <span className="w-2 h-2 rounded-full bg-violet-500 animate-pulse" />
              Available for work
            </div>
          </FadeIn>

          <FadeIn delay={0.2}>
            <h1 className="space-font text-5xl md:text-7xl font-bold tracking-tight mb-4 text-white">
              Hi, I&apos;m <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-indigo-400">{hero.name}</span>
            </h1>
          </FadeIn>

          <FadeIn delay={0.3}>
            <h2 className="text-2xl md:text-3xl text-zinc-400 font-medium mb-6">
              {hero.tagline}
            </h2>
          </FadeIn>

          <FadeIn delay={0.4}>
            <p className="text-lg text-zinc-500 mb-10 max-w-2xl leading-relaxed">
              {hero.description}
            </p>
          </FadeIn>

          <FadeIn delay={0.5} className="flex flex-wrap items-center gap-4">
            <Link 
              href={hero.cta.primary.href}
              className="inline-flex items-center justify-center gap-2 bg-violet-600 hover:bg-violet-500 text-white px-8 py-4 rounded-xl font-medium transition-all hover:scale-105 active:scale-95 shadow-[0_0_20px_rgba(139,92,246,0.3)] hover:shadow-[0_0_30px_rgba(139,92,246,0.5)]"
            >
              {hero.cta.primary.label}
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link 
              href={hero.cta.secondary.href}
              className="inline-flex items-center justify-center gap-2 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 px-8 py-4 rounded-xl font-medium transition-all hover:scale-105 active:scale-95"
            >
              <Mail className="w-4 h-4" />
              {hero.cta.secondary.label}
            </Link>
          </FadeIn>
        </div>
      </div>
    </section>
  );
}
