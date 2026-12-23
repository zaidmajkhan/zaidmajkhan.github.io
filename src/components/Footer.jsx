import siteConfig from "../config/siteConfig.js";

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-[#c9a45c] bg-[#f7e9dc]">
      <div className="wrap py-8 md:py-9">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow text-green">Next</p>
            <a
              href="#contact"
              className="footer-cta mt-2 inline-flex min-h-11 flex-wrap items-baseline gap-x-[0.35em] font-display text-[clamp(1.85rem,4vw,2.75rem)] leading-[1.2] tracking-[-0.01em] text-forest track-cta focus-ring"
              data-track="Footer CTA"
            >
              <span>Let&apos;s work</span>
              <span className="text-green">together ↗</span>
            </a>
          </div>
          <div className="footer-links flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-semibold text-forest">
            <a
              href={`mailto:${siteConfig.contactEmail}`}
              className="inline-flex min-h-11 items-center hover:text-green focus-ring"
            >
              Email
            </a>
            <a
              href={siteConfig.linkedinUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 items-center hover:text-green focus-ring"
              aria-label="LinkedIn profile"
            >
              LinkedIn
            </a>
            <a
              href={siteConfig.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 items-center hover:text-green focus-ring"
              aria-label="GitHub profile"
            >
              GitHub
            </a>
            <a
              href="#contact"
              className="inline-flex min-h-11 items-center hover:text-green track-cta focus-ring"
              data-track="Request Resume Footer"
              data-resume-request
            >
              Request resume
            </a>
          </div>
        </div>

        <div className="mt-7 flex flex-col gap-2 border-t border-line pt-5 text-sm text-mute sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} Zaid Khan · McKinney, TX</p>
          <a href="#hero" className="inline-flex min-h-11 items-center font-semibold text-green focus-ring">
            Back to top ↑
          </a>
        </div>
      </div>
    </footer>
  );
}
