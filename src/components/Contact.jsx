import { useMemo, useState } from "react";
import siteConfig from "../config/siteConfig.js";

const TOPICS = [
  { value: "recruiter", label: "Internship" },
  { value: "collab", label: "Collab" },
  { value: "other", label: "Other" },
];

function getBackend() {
  if (siteConfig.formspreeEndpoint) return "formspree";
  if (siteConfig.web3formsAccessKey) return "web3forms";
  if (siteConfig.formsubmitEmail) return "formsubmit";
  return null;
}

export default function Contact() {
  const email = siteConfig.contactEmail || siteConfig.formsubmitEmail;
  const mailto = useMemo(() => {
    const subject = encodeURIComponent("Internship inquiry — Zaid Khan");
    const body = encodeURIComponent(
      "Hi Zaid,\n\nI'm reaching out about:\n\n[Role / team / timeline]\n\nBest,\n",
    );
    return `mailto:${email}?subject=${subject}&body=${body}`;
  }, [email]);

  const [topic, setTopic] = useState("recruiter");
  const [name, setName] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [status, setStatus] = useState("");

  async function onSubmit(e) {
    e.preventDefault();
    const backend = getBackend();
    if (!backend) {
      setStatus("Use LinkedIn or email — form backend not configured.");
      return;
    }
    setLoading(true);
    setStatus("");
    try {
      let res;
      if (backend === "formspree") {
        res = await fetch(siteConfig.formspreeEndpoint, {
          method: "POST",
          headers: { Accept: "application/json", "Content-Type": "application/json" },
          body: JSON.stringify({ name, email: formEmail, inquiry_type: topic, message }),
        });
      } else if (backend === "web3forms") {
        res = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            access_key: siteConfig.web3formsAccessKey,
            name,
            email: formEmail,
            subject: `Portfolio: ${topic} from ${name}`,
            message,
          }),
        });
        const data = await res.json();
        if (!res.ok || data.success === false) throw new Error("fail");
        setSuccess(true);
        return;
      } else {
        res = await fetch(
          `https://formsubmit.co/ajax/${encodeURIComponent(siteConfig.formsubmitEmail)}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json", Accept: "application/json" },
            body: JSON.stringify({
              name,
              email: formEmail,
              inquiry_type: topic,
              message,
              _subject: "New inquiry from zaidmajkhan.dev",
              _captcha: "false",
            }),
          },
        );
      }
      if (!res.ok) throw new Error("fail");
      setSuccess(true);
      if (window.plausible) window.plausible("Contact Form Success");
    } catch {
      setStatus(`Couldn't send — email ${email} directly.`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section id="contact" className="section scroll-mt-24">
      <div className="wrap">
        <div className="surface band-forest relative overflow-hidden p-6 sm:p-8 lg:p-10">
          <div className="relative z-10 mx-auto max-w-3xl text-center">
            <p className="eyebrow reveal text-lime">05 — Contact</p>
            <h2 className="pin-title display-lg mt-3 text-cream">
              Let&apos;s talk internships
              <br />
              <span className="text-green">and what&apos;s next.</span>
            </h2>
            <p className="reveal body mx-auto mt-4 max-w-xl text-cream/70">
              Summer 2027 — applied AI + operations, with SWE and ISE roles.
              Recruiters — LinkedIn is fastest. Weekday replies within 24h.
            </p>

            <div className="reveal mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:justify-center">
              <a
                href={mailto}
                className="btn btn-cream min-h-11 track-cta"
                data-track="Email Contact Card"
              >
                {email}
              </a>
              <a
                href={siteConfig.linkedinUrl}
                target="_blank"
                rel="noreferrer"
                className="btn btn-ghost-cream min-h-11 track-cta"
                data-track="LinkedIn Contact Card"
              >
                LinkedIn ↗
              </a>
              <a
                href={siteConfig.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="btn btn-ghost-cream min-h-11 track-cta"
                data-track="GitHub Contact Card"
              >
                GitHub ↗
              </a>
            </div>
          </div>

          <div className="reveal relative z-10 mx-auto mt-10 max-w-xl rounded-2xl border border-cream/15 bg-cream/[0.06] p-5 md:mt-12 md:p-6">
            {success ? (
              <div className="flex min-h-48 flex-col justify-center text-center">
                <p className="eyebrow text-lime">Sent</p>
                <h3 className="mt-3 font-display text-3xl leading-snug tracking-[-0.03em] text-cream">
                  Message locked in.
                </h3>
                <p className="mt-3 text-cream/65">
                  I&apos;ll reply within 24 hours on weekdays.
                </p>
                <a
                  href={siteConfig.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-cream mx-auto mt-6 w-fit track-cta"
                  data-track="LinkedIn After Submit"
                >
                  Open LinkedIn ↗
                </a>
              </div>
            ) : (
              <>
                <p className="eyebrow text-lime">Or send a message</p>
                <p className="mt-2 text-sm leading-[1.6] text-cream/55">
                  Same note as LinkedIn — role, team, and timeline help most.
                </p>
                <form className="mt-6 grid gap-5" onSubmit={onSubmit}>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <label className="grid gap-2">
                      <span className="form-label !text-cream/55">Name</span>
                      <input
                        className="form-input form-input--on-forest"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                        placeholder="Your name"
                      />
                    </label>
                    <label className="grid gap-2">
                      <span className="form-label !text-cream/55">Email</span>
                      <input
                        className="form-input form-input--on-forest"
                        type="email"
                        value={formEmail}
                        onChange={(e) => setFormEmail(e.target.value)}
                        required
                        placeholder="you@company.com"
                      />
                    </label>
                  </div>
                  <div className="grid gap-2">
                    <span className="form-label !text-cream/55">Topic</span>
                    <div className="flex flex-wrap gap-x-5 gap-y-2 border-b border-cream/15 pb-3.5">
                      {TOPICS.map((t) => (
                        <button
                          key={t.value}
                          type="button"
                          className={`inline-flex min-h-11 min-w-11 items-center px-1 text-[0.68rem] font-bold tracking-[0.12em] uppercase transition ${
                            topic === t.value
                              ? "text-lime"
                              : "text-cream/45 hover:text-cream/75"
                          }`}
                          onClick={() => setTopic(t.value)}
                        >
                          {t.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <label className="grid gap-2">
                    <span className="form-label !text-cream/55">Message</span>
                    <textarea
                      className="form-input form-input--on-forest min-h-32"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      required
                      maxLength={1000}
                      placeholder="Team, role, timeline…"
                    />
                  </label>
                  <button
                    type="submit"
                    className="btn btn-cream min-h-11 track-cta"
                    data-track="Contact Form Submit"
                    disabled={loading}
                  >
                    {loading ? "Sending…" : "Send message"}
                  </button>
                  {status ? <p className="text-sm text-red-300">{status}</p> : null}
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
