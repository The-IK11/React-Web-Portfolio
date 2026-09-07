"use client";
import { portfolioData } from "@/data/portfolio";
import { Mail } from "lucide-react";
import { FaGithub, FaLinkedin, FaTwitter } from "react-icons/fa";
import Link from "next/link";

export default function Footer() {
  const { contact, hero } = portfolioData;

  const socialLinks = [
    { icon: FaGithub, href: contact.github, label: "GitHub" },
    { icon: FaLinkedin, href: contact.linkedin, label: "LinkedIn" },
    { icon: FaTwitter, href: contact.twitter, label: "Twitter" },
    { icon: Mail, href: `mailto:${contact.email}`, label: "Email" },
  ];

  return (
    <footer className="border-t border-zinc-900 bg-zinc-950 py-12">
      <div className="container mx-auto px-6 flex flex-col items-center">
        <div className="flex space-x-6 mb-8">
          {socialLinks.map((social, index) => {
            const Icon = social.icon;
            return (
              <Link
                key={index}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                className="p-3 bg-zinc-900 rounded-full text-zinc-400 hover:text-violet-400 hover:bg-violet-500/10 hover:shadow-[0_0_15px_rgba(139,92,246,0.2)] hover:-translate-y-1 transition-all duration-300"
                aria-label={social.label}
              >
                <Icon className="w-5 h-5" />
              </Link>
            );
          })}
        </div>
        <p className="text-zinc-600 text-sm space-font text-center">
          Designed & Built by <span className="text-violet-400/80">{hero.name}</span>
        </p>
        <p className="text-zinc-700 text-xs mt-2">
          &copy; {new Date().getFullYear()} All rights reserved.
        </p>
      </div>
    </footer>
  );
}
