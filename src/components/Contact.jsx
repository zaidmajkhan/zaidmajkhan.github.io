import { useEffect, useMemo, useState } from "react";
import siteConfig from "../config/siteConfig.js";

const TOPICS = [
  { value: "recruiter", label: "Internship" },
  { value: "resume", label: "Resume" },
  { value: "collab", label: "Collab" },
  { value: "other", label: "Other" },
];

const RESUME_MESSAGE = "I would like to request your resume.";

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
    const body = encodeURIComponent("Hi Zaid,\n\nI'm reaching out about:\n\n[Role / team / timeline]\n\nBest,\n");
    return `mailto:${email}?subject=${subject}&body=${body}`;
  }, [email]);

  const [topic, setTopic] = useState("recruiter");
  const [name, setName] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [status, setStatus] = useState("");

  useEffect(() => {
    const openRequest = () => {
      setSuccess(false);
      setTopic("resume");
      setMessage((current) => current || RESUME_MESSAGE);
    };
    window.addEventListener("resume-request", openRequest);
    return () => window.removeEventListener("resume-request", openRequest);
  }, []);

  async function onSubmit(e) {
    e.preventDefault();
    const backend = getBackend();
    if (!backend) { setStatus("Use LinkedIn or email — form backend not configured."); return; }
    setLoading(true); setStatus("");
    try {
      let res;
      if (backend === "formspree") {
        res = await fetch(siteConfig.formspreeEndpoint, { method: "POST", headers: { Accept: "application/json", "Content-Type": "application/json" }, body: JSON.stringify({ name, email: formEmail, inquiry_type: topic, message }) });
      } else if (backend === "web3forms") {
        res = await fetch("https://api.web3forms.com/submit", { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify({ access_key: siteConfig.web3formsAccessKey, name, email: formEmail, subject: `Portfolio: ${topic} from ${name}`, message }) });
        const data = await res.json(); if (!res.ok || data.success === false) throw new Error("fail");
        setSuccess(true); return;
      } else {
        res = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(siteConfig.formsubmitEmail)}`, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify({ name, email: formEmail, inquiry_type: topic, message, _subject: topic === "resume" ? "Resume request from zaidmajkhan.dev" : "New inquiry from zaidmajkhan.dev", _captcha: "false" }) });
      }
      if (!res.ok) throw new Error("fail");
      setSuccess(true);
      if (window.plausible) window.plausible("Contact Form Success");
    } catch { setStatus(`Couldn't send — email ${email} directly.`); }
    finally { setLoading(false); }
  }

  return (
    <section id="contact" className="section section-quiet relative overflow-hidden">
      <div className="wrap">
        <div className="card max-w-3xl mx-auto text-center reveal">
          <p className="eyebrow">05 — Contact</p>
          <h2 className="display-lg mt-2">
            Let&apos;s talk internships
            <br />
            <span style={{ color: "var(--color-forest-bright)" }}>&amp; what&apos;s next.</span>
          </h2>
          <p className="body mx-auto mt-4">
            Summer 2027 — applied AI + operations, with SWE and ISE roles.
            Recruiters — LinkedIn is fastest. Weekday replies within 24h.
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:justify-center">
            <a href={mailto} className="btn btn-copper track-cta" data-track="Email Contact Card">{email}</a>
            <a href={siteConfig.linkedinUrl} target="_blank" rel="noreferrer" className="btn btn-ghost track-cta" data-track="LinkedIn Contact Card">LinkedIn</a>
            <a href={siteConfig.githubUrl} target="_blank" rel="noreferrer" className="btn btn-ghost track-cta" data-track="GitHub Contact Card">GitHub</a>
          </div>
        </div>

        <div className="reveal mt-8 max-w-xl mx-auto">
          <div className="card">
            {success ? (
              <div className="flex min-h-56 flex-col justify-center text-center">
                <p className="eyebrow text-forest-bright">Sent</p>
                <h3 className="mt-3 display-md">Message locked in.</h3>
                <p className="mt-3 text-ink-muted">{topic === "resume" ? "I'll reply if I can share the resume." : "I'll reply within 24 hours on weekdays."}</p>
                <a href={siteConfig.linkedinUrl} target="_blank" rel="noreferrer" className="btn btn-copper mx-auto mt-6 w-fit track-cta" data-track="LinkedIn After Submit">Open LinkedIn</a>
              </div>
            ) : (
              <>
                <p className="eyebrow text-forest-bright">Or send a message</p>
                <p className="mt-2 text-sm text-ink-muted">Same note as LinkedIn — role, team, and timeline help most.</p>
                <form className="mt-6 grid gap-5" onSubmit={onSubmit}>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <label className="grid gap-2"><span className="form-label">Name</span><input className="form-input" value={name} onChange={(e) => setName(e.target.value)} required placeholder="Your name" /></label>
                    <label className="grid gap-2"><span className="form-label">Email</span><input className="form-input" type="email" value={formEmail} onChange={(e) => setFormEmail(e.target.value)} required placeholder="you@company.com" /></label>
                  </div>
                  <div className="grid gap-2">
                    <span className="form-label">Topic</span>
                    <div className="flex flex-wrap gap-2 border-b border-line pb-3">
                      {TOPICS.map((t) => (
                        <button
                          key={t.value}
                          type="button"
                          className={`topic min-h-[44px] px-4 text-sm font-semibold tracking-[0.08em] uppercase transition-colors ${topic === t.value ? "active" : ""}`}
                          onClick={() => setTopic(t.value)}
                        >
                          {t.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <label className="grid gap-2"><span className="form-label">Message</span><textarea className="form-input min-h-[140px]" value={message} onChange={(e) => setMessage(e.target.value)} required maxLength={1000} placeholder="Team, role, timeline…" /></label>
                  <button type="submit" className="btn btn-ink track-cta" disabled={loading} data-track="Contact Form Submit">{loading ? "Sending…" : "Send message"}</button>
                  {status ? <p className="text-sm" style={{ color: "var(--color-copper)" }}>{status}</p> : null}
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}