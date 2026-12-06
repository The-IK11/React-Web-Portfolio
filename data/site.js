/**
 * Static UI content: navigation, headings, labels, UI states and footer.
 * Portfolio records (projects, skills, experience, ...) live in Firestore.
 */
export const site = {
  brand: {
    name: "The IK11",
    href: "#home",
  },

  nav: [
    { label: "Home", href: "#home" },
    { label: "About", href: "#about" },
    { label: "Skills", href: "#skills" },
    { label: "Experience", href: "#experience" },
    { label: "Projects", href: "#projects" },
    { label: "Services", href: "#services" },
    { label: "Publications", href: "#publications" },
    { label: "Contact", href: "#contact" },
  ],

  headings: {
    about: { number: "01", title: "About Me" },
    skills: { number: "02", title: "Skills & Expertise" },
    experience: { number: "03", title: "Experience" },
    projects: { number: "04", title: "Featured Projects" },
    services: { number: "05", title: "Services" },
    publications: { number: "06", title: "Publications & Open Source" },
    education: { number: "07", title: "Education & Certifications" },
    contact: { number: "08", eyebrow: "What's Next?", title: "Get In Touch" },
  },

  availability: "Available for work",

  cta: {
    resume: "Download Resume",
    hire: "Hire Me",
    send: "Send Message",
  },

  contactForm: {
    fields: {
      name: "Your Name",
      email: "Your Email",
      subject: "Subject",
      message: "Your Message",
    },
    states: {
      sending: "Sending your message...",
      validation: "Please fill all fields",
      success: "Message sent successfully!",
      error: "Something went wrong. Please try again or email me directly.",
    },
  },

  states: {
    loading: "Loading",
    empty: "Nothing published here yet. Check back soon.",
    error: "Unable to load this section.",
    retry: "Try again",
  },

  footer: {
    tagline: "Built with React, Next.js & Firebase",
    rights: "All rights reserved.",
  },
};
