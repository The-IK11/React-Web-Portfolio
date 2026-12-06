import Hero from "@/sections/Hero";
import About from "@/sections/About";
import Skills from "@/sections/Skills";
import Experience from "@/sections/Experience";
import Education from "@/sections/Education";
import Projects from "@/sections/Projects";
import Services from "@/sections/Services";
import Publications from "@/sections/Publications";
import Contact from "@/sections/Contact";
import Footer from "@/sections/Footer";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col">
      <Hero />
      <About />
      <Skills />
      <Experience />
      <Projects />
      <Services />
      <Publications />
      <Education />
      <Contact />
      <Footer />
    </main>
  );
}
