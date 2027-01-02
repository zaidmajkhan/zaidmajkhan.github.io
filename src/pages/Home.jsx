import { useCallback } from "react";
import About from "../components/About.jsx";
import Contact from "../components/Contact.jsx";
import Experience from "../components/Experience.jsx";
import Hero from "../components/Hero.jsx";
import Proof from "../components/Proof.jsx";
import Stage from "../components/Stage.jsx";
import Skills from "../components/Skills.jsx";
import Work from "../components/Work.jsx";

export default function Home({ onReady }) {
  const ready = useCallback(() => onReady(true), [onReady]);
  return (
    <main className="over-stage">
      <Stage />
      <Hero onReady={ready} />
      <Work />
      <Experience />
      <Skills />
      <About />
      <Proof />
      <Contact />
    </main>
  );
}
