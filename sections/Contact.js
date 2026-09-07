"use client";
import { FadeIn } from "@/components/Animations";
import { portfolioData } from "@/data/portfolio";
import { Mail, Send } from "lucide-react";

export default function Contact() {
  const { contact } = portfolioData;

  return (
    <section id="contact" className="py-32 relative">
      <div className="container mx-auto px-6">
        <FadeIn className="max-w-2xl mx-auto text-center">
          <h2 className="space-font text-4xl md:text-5xl font-bold mb-6 text-zinc-100">
            <span className="text-violet-500 block text-lg font-normal mb-2">05. What&apos;s Next?</span>
            Get In Touch
          </h2>
          <p className="text-zinc-400 text-lg mb-12">
            I&apos;m currently looking for new opportunities. Whether you have a question or just want to say hi, I&apos;ll try my best to get back to you!
          </p>

          <form className="space-y-6 text-left max-w-md mx-auto" onSubmit={(e) => e.preventDefault()}>
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-zinc-400 mb-2">Name</label>
              <input 
                type="text" 
                id="name"
                className="w-full bg-zinc-900/50 border border-zinc-800 rounded-xl px-4 py-3 text-zinc-100 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition-colors"
                placeholder="John Doe"
              />
            </div>
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-zinc-400 mb-2">Email</label>
              <input 
                type="email" 
                id="email"
                className="w-full bg-zinc-900/50 border border-zinc-800 rounded-xl px-4 py-3 text-zinc-100 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition-colors"
                placeholder="john@example.com"
              />
            </div>
            <div>
              <label htmlFor="message" className="block text-sm font-medium text-zinc-400 mb-2">Message</label>
              <textarea 
                id="message"
                rows="4"
                className="w-full bg-zinc-900/50 border border-zinc-800 rounded-xl px-4 py-3 text-zinc-100 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition-colors resize-none"
                placeholder="Hello..."
              />
            </div>
            <button 
              type="submit"
              className="w-full flex items-center justify-center gap-2 bg-violet-600 hover:bg-violet-500 text-white px-8 py-4 rounded-xl font-medium transition-all hover:scale-[1.02] active:scale-[0.98] shadow-[0_0_20px_rgba(139,92,246,0.2)]"
            >
              <Send className="w-4 h-4" />
              Send Message
            </button>
          </form>

          <div className="mt-16 flex items-center justify-center gap-2 text-zinc-500">
            <span className="text-sm">Or email me directly at</span>
            <a href={`mailto:${contact.email}`} className="text-violet-400 hover:text-violet-300 transition-colors font-medium">
              {contact.email}
            </a>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
