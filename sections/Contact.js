"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Mail,
  MapPin,
  Phone,
  Send,
  AlertTriangle,
} from "lucide-react";
import { FadeIn } from "@/components/Animations";
import SocialLinks from "@/components/SocialLinks";
import { profile } from "@/data/profile";
import { site } from "@/data/site";
import { submitContactMessage } from "@/lib/firestore";

const FIELD_NAMES = ["name", "email", "subject", "message"];

export default function Contact() {
  const [status, setStatus] = useState("idle");
  const [feedback, setFeedback] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    const formElement = event.currentTarget;

    const formData = new FormData(formElement);
    const values = Object.fromEntries(
      FIELD_NAMES.map((field) => [
        field,
        String(formData.get(field) ?? "").trim(),
      ])
    );

    if (Object.values(values).some((value) => !value)) {
      setStatus("validation");
      setFeedback(site.contactForm.states.validation);
      return;
    }

    setStatus("sending");
    setFeedback("");

    try {
      await submitContactMessage(values);
      formElement.reset();
      setStatus("success");
      setFeedback(site.contactForm.states.success);
    } catch (error) {
      console.error("Contact form submission failed:", error);
      setStatus("error");
      setFeedback(site.contactForm.states.error);
    }
  };

  const sending = status === "sending";

  return (
    <section id="contact" className="relative py-24 sm:py-32">
      <div className="container mx-auto px-6">
        <FadeIn className="mx-auto max-w-2xl text-center">
          <p className="mb-3 text-sm font-medium uppercase tracking-[0.2em] text-violet-400">
            {site.headings.contact.number}. {site.headings.contact.eyebrow}
          </p>
          <h2 className="space-font mb-6 text-3xl font-bold text-zinc-100 sm:text-4xl md:text-5xl">
            {site.headings.contact.title}
          </h2>
          <p className="mb-10 text-base text-zinc-400 sm:text-lg">
            Have a project in mind? Let&apos;s talk about it.
          </p>
        </FadeIn>

        <div className="mx-auto grid max-w-4xl gap-10 md:grid-cols-2">
          <FadeIn delay={0.1}>
            <div className="space-y-5">
              <a
                href={`mailto:${profile.contact.email}`}
                className="flex items-center gap-4 rounded-2xl border border-zinc-800 bg-zinc-900/40 p-4 transition-colors hover:border-violet-500/40"
              >
                <span className="rounded-xl bg-violet-500/10 p-3 text-violet-400">
                  <Mail className="h-5 w-5" />
                </span>
                <span>
                  <span className="block text-xs uppercase tracking-wide text-zinc-500">
                    Email
                  </span>
                  <span className="mt-0.5 block break-all text-sm font-medium text-zinc-200">
                    {profile.contact.email}
                  </span>
                </span>
              </a>

              <a
                href={profile.contact.phoneHref}
                className="flex items-center gap-4 rounded-2xl border border-zinc-800 bg-zinc-900/40 p-4 transition-colors hover:border-violet-500/40"
              >
                <span className="rounded-xl bg-violet-500/10 p-3 text-violet-400">
                  <Phone className="h-5 w-5" />
                </span>
                <span>
                  <span className="block text-xs uppercase tracking-wide text-zinc-500">
                    Phone
                  </span>
                  <span className="mt-0.5 block text-sm font-medium text-zinc-200">
                    {profile.contact.phone}
                  </span>
                </span>
              </a>

              <div className="flex items-center gap-4 rounded-2xl border border-zinc-800 bg-zinc-900/40 p-4">
                <span className="rounded-xl bg-violet-500/10 p-3 text-violet-400">
                  <MapPin className="h-5 w-5" />
                </span>
                <span>
                  <span className="block text-xs uppercase tracking-wide text-zinc-500">
                    Location
                  </span>
                  <span className="mt-0.5 block text-sm font-medium text-zinc-200">
                    {profile.contact.location}
                  </span>
                </span>
              </div>

              <div className="pt-2">
                <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  Connect
                </p>
                <SocialLinks socials={profile.socials} />
              </div>
            </div>
          </FadeIn>

          <FadeIn delay={0.2}>
            <form onSubmit={handleSubmit} className="space-y-4 text-left">
              <div>
                <label
                  htmlFor="name"
                  className="mb-2 block text-sm font-medium text-zinc-400"
                >
                  {site.contactForm.fields.name}
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  maxLength={100}
                  autoComplete="name"
                  required
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-900/50 px-4 py-3 text-zinc-100 transition-colors focus:border-violet-500 focus:outline-none focus:ring-1 focus:ring-violet-500"
                  placeholder="John Doe"
                />
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-medium text-zinc-400"
                >
                  {site.contactForm.fields.email}
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  maxLength={200}
                  autoComplete="email"
                  required
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-900/50 px-4 py-3 text-zinc-100 transition-colors focus:border-violet-500 focus:outline-none focus:ring-1 focus:ring-violet-500"
                  placeholder="john@example.com"
                />
              </div>

              <div>
                <label
                  htmlFor="subject"
                  className="mb-2 block text-sm font-medium text-zinc-400"
                >
                  {site.contactForm.fields.subject}
                </label>
                <input
                  type="text"
                  id="subject"
                  name="subject"
                  maxLength={150}
                  required
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-900/50 px-4 py-3 text-zinc-100 transition-colors focus:border-violet-500 focus:outline-none focus:ring-1 focus:ring-violet-500"
                  placeholder="Project enquiry"
                />
              </div>

              <div>
                <label
                  htmlFor="message"
                  className="mb-2 block text-sm font-medium text-zinc-400"
                >
                  {site.contactForm.fields.message}
                </label>
                <textarea
                  id="message"
                  name="message"
                  rows={4}
                  maxLength={5000}
                  required
                  className="w-full resize-none rounded-xl border border-zinc-800 bg-zinc-900/50 px-4 py-3 text-zinc-100 transition-colors focus:border-violet-500 focus:outline-none focus:ring-1 focus:ring-violet-500"
                  placeholder="Hello..."
                />
              </div>

              <button
                type="submit"
                disabled={sending}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-8 py-4 font-medium text-white shadow-[0_0_20px_rgba(139,92,246,0.2)] transition-all hover:scale-[1.02] hover:bg-violet-500 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:scale-100"
              >
                <Send className="h-4 w-4" />
                {sending ? site.contactForm.states.sending : site.cta.send}
              </button>

              {feedback ? (
                <p
                  role="status"
                  aria-live="polite"
                  className={`flex items-start gap-2 rounded-xl border px-4 py-3 text-sm ${
                    status === "success"
                      ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                      : status === "error"
                        ? "border-red-500/30 bg-red-500/10 text-red-300"
                        : "border-amber-500/30 bg-amber-500/10 text-amber-200"
                  }`}
                >
                  {status === "success" ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  ) : (
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  )}
                  {feedback}
                </p>
              ) : null}
            </form>
          </FadeIn>
        </div>

        <FadeIn delay={0.3}>
          <p className="mt-12 text-center text-sm text-zinc-500">
            Or email me directly at{" "}
            <a
              href={`mailto:${profile.contact.email}`}
              className="font-medium text-violet-400 transition-colors hover:text-violet-300"
            >
              {profile.contact.email}
            </a>
          </p>
        </FadeIn>
      </div>
    </section>
  );
}
