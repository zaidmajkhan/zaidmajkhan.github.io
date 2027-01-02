import Badge from "./Badge.jsx";
import { Lines } from "./Text.jsx";

export default function About() {
  return (
    <section id="about" className="about" data-shot="shore">
      <div className="wrap story" data-land="">
        <Badge />
        <div className="glass story-text">
          <Lines lines={["Systems that lose people", "deserve better engineering."]} />
          <p>
            I grew up watching my family navigate a healthcare system that felt designed to lose people
            in the cracks, and I see those as problems an engineer can fix.
          </p>
          <p>
            At CVS, I redesigned task sequencing to cut patient wait times by 47% (per my
            manager&apos;s tracking). At Texas A&amp;M, I study industrial and systems engineering, work on
            hypertension coaching research, and build with Python and the Claude API. Long term, I want
            to build technology that helps people with disabilities live more independently.
          </p>
        </div>
      </div>
    </section>
  );
}
