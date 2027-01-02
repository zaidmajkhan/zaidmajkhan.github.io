import { useCallback } from "react";
import About from "../components/About.jsx";
import Contact from "../components/Contact.jsx";
import Experience from "../components/Experience.jsx";
import Hero from "../components/Hero.jsx";
import Pool from "../components/Pool.jsx";
import Proof from "../components/Proof.jsx";
import Work from "../components/Work.jsx";

export default function Home({ onReady }) {
  const ready = useCallback(() => onReady(true), [onReady]);
  return (
    <main>
      <Hero onReady={ready} />
      <Work />
      <Experience />
      <Pool />
      <About />
      <Proof />
      <Contact />
    </main>
  );
}
