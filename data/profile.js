/**
 * Static identity, hero, about, contact and resume content.
 * Values are taken from the Flutter portfolio export and the resume PDF.
 */
export const profile = {
  name: "MD. Ibrahim Khalil",
  nickname: "The IK11",
  role: "Flutter Developer",
  greetingPrefix: "Hey, I'm",

  tagline:
    "Turning complex ideas into beautiful, high-performance Flutter applications",

  subtitles: {
    desktop:
      "End-to-End Mobile App Developer • Flutter • UI/UX Enthusiast",
    mobile:
      "Flutter Developer • Frontend-App Developer • UI/UX Enthusiast",
  },

  photo: "/images/Gemini_Generated_Image_kkinpekkinpekkin.jpg",
  photoAlt: "MD. Ibrahim Khalil",

  about: {
    paragraphs: [
      "With over 2 years of hands-on experience, I thrive at the intersection of great design and solid engineering. I love taking an idea from a simple concept to a fully deployed, high-performing Flutter application.",
      "I'm proficient in Dart, Firebase, and REST APIs, always focusing on writing clean code with optimal state management like GetX and Provider. Whether it's building a complex UI flow or ensuring a smooth app release, I am dedicated to delivering top-tier digital products.",
    ],
    facts: [
      { value: "15+", label: "Projects Completed" },
      { value: "20+", label: "Features Built" },
      { value: "2", label: "Years of Hands-on Experience" },
    ],
  },

  contact: {
    email: "ibrahim258159@gmail.com",
    phone: "+8801889254301",
    phoneHref: "tel:+8801889254301",
    whatsapp: "8801889254301",
    whatsappPrefill: "Hi, I'm interested from your portfolio!",
    location: "Chandpur, Bangladesh",
  },

  socials: [
    { label: "GitHub", href: "https://github.com/The-IK11", icon: "github" },
    {
      label: "LinkedIn",
      href: "https://www.linkedin.com/in/md-ibrahim-khalil-b55b6a226/",
      icon: "linkedin",
    },
    { label: "Medium", href: "https://medium.com/@ibrahim258159", icon: "medium" },
    { label: "Instagram", href: "https://instagram.com/theik11", icon: "instagram" },
  ],

  resume: {
    path: "/resume/Ibrahim%20Khalil%20resume.pdf",
    downloadName: "Ibrahim_Khalil_Resume.pdf",
    previewUrl:
      "https://drive.google.com/file/d/1GepenyNb9j1p-6FLsaIbmAvZ5XF3OQ_e/view?usp=sharing",
  },
};
