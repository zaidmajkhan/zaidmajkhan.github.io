import Sheet, { Stats } from "./Sheet.jsx";

export default function About() {
  return (
    <section id="about" className="wrap lead" data-shot="city">
      <Sheet kind="About" title="Why I build" line="Systems that lose people deserve better engineering.">
        <p className="brief">
          I grew up watching my family navigate a healthcare system that felt designed to lose people in the cracks, and I see those as problems an engineer can
          fix.
        </p>
        <p className="brief">
          At Texas A&amp;M, I study industrial and systems engineering and work on hypertension coaching research. Long term, I want to build technology that
          helps people with disabilities live more independently.
        </p>
        <Stats
          items={[
            ["3.8", "GPA, Engineering Honors"],
            ["2028", "graduating in December"],
            ["2", "research labs"],
          ]}
        />
      </Sheet>
      <figure className="exhibit portrait">
        <img src="/assets/portrait.jpg" alt="Zaid Khan, smiling, in a dark jacket" width="460" height="460" loading="lazy" decoding="async" />
        <figcaption>
          <b>Zaid Khan</b>
          Industrial and Systems Engineering, Texas A&amp;M
        </figcaption>
      </figure>
    </section>
  );
}
