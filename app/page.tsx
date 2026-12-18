import { About } from "@/components/sections/About";
import { Contact } from "@/components/sections/Contact";
import { Experience } from "@/components/sections/Experience";
import { Hero } from "@/components/sections/Hero";
import { Infrastructure } from "@/components/sections/Infrastructure";
import { Pipeline } from "@/components/sections/Pipeline";
import { Principles } from "@/components/sections/Principles";
import { Projects } from "@/components/sections/Projects";
import { Skills } from "@/components/sections/Skills";
import { Stats } from "@/components/sections/Stats";
import { Navbar } from "@/components/ui/Navbar";

export default function Page() {
  return (
    <>
      <Navbar />
      <main id="main">
        <Hero />
        <About />
        <Skills />
        <Experience />
        <Infrastructure />
        <Pipeline />
        <Projects />
        <Principles />
        <Stats />
        <Contact />
      </main>
    </>
  );
}
