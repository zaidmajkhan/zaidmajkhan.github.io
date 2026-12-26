import { useEffect, useState } from "react";
import siteConfig from "../config/siteConfig.js";

const TOPICS = [
  { value: "recruiter", label: "Internship" },
  { value: "collab", label: "Collab" },
  { value: "other", label: "Other" },
];

const RESUME_NOTE = "I would like to request your resume.";

function topicLabel(topic) {
  return TOPICS.find((item) => item.value === topic)?.label || "Other";
}

function buildDraft({ mode, email, name, from, role, topic, note }) {
  const subject = mode === "resume" ? `Resume request from ${name}` : `${topicLabel(topic)} note from ${name}`;
  const lines =
    mode === "resume"
      ? [
          `Hi Zaid,`,
          ``,
          `I'm requesting your resume.`,
          ``,
          `Name: ${name}`,
          `Email: ${from}`,
          `Role or company: ${role}`,
          ``,
          note.trim() || RESUME_NOTE,
        ]
      : [
          `Hi Zaid,`,
          ``,
          `Name: ${name}`,
          `Email: ${from}`,
          `Topic: ${topicLabel(topic)}`,
          ``,
          note.trim(),
        ];
  const body = lines.join("\n");
  const href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  return { subject, body, href };
}

function openMail(href) {
  const link = document.createElement("a");
  link.href = href;
  link.rel = "noopener";
  document.body.appendChild(link);
  link.click();
  link.remove();
}

export default function Contact() {
  const email = siteConfig.contactEmail;
  const [mode, setMode] = useState("message");
  const [topic, setTopic] = useState("recruiter");
  const [name, setName] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [role, setRole] = useState("");
  const [note, setNote] = useState("");
  const [resumeNote, setResumeNote] = useState("");
  const [draft, setDraft] = useState(null);
  const [copied, setCopied] = useState("");

  useEffect(() => {
    const openResume = () => {
      setDraft(null);
      setCopied("");
      setMode("resume");
      setResumeNote((current) => current || RESUME_NOTE);
    };
    const openMessage = () => {
      setDraft(null);
      setCopied("");
      setMode("message");
    };
    window.addEventListener("resume-request", openResume);
    window.addEventListener("contact-message", openMessage);
    return () => {
      window.removeEventListener("resume-request", openResume);
      window.removeEventListener("contact-message", openMessage);
    };
  }, []);

  function onSubmit(event) {
    event.preventDefault();
    const next = buildDraft({
      mode,
      email,
      name: name.trim(),
      from: formEmail.trim(),
      role: role.trim(),
      topic,
      note: mode === "resume" ? resumeNote : note,
    });
    setDraft(next);
    setCopied("");
    openMail(next.href);
    if (window.plausible) window.plausible(mode === "resume" ? "Resume Request Draft" : "Contact Draft");
  }

  async function copyText(label, text) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(label);
    } catch {
      setCopied("");
    }
  }

  const resume = mode === "resume";

  return (
    <section id="contact" className="section section-quiet relative overflow-hidden">
      <div className="wrap">
        <div className="card max-w-3xl mx-auto text-center reveal">
          <p className="eyebrow text-lime">05 Contact</p>
          <h2 className="display-lg mt-2">
            Let&apos;s talk internships
            <br />
            <span className="text-lime">&amp; what&apos;s next.</span>
          </h2>
          <p className="body mx-auto mt-4">
            Summer 2027 applied AI and operations, with SWE and ISE roles.
            Recruiters: LinkedIn is fastest. Weekday replies within 24h.
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:justify-center">
            <a href={`mailto:${email}`} className="btn btn-copper track-cta max-w-full" data-track="Email Contact Card">
              {email}
            </a>
            <a href={siteConfig.linkedinUrl} target="_blank" rel="noreferrer" className="btn btn-ghost track-cta" data-track="LinkedIn Contact Card">
              LinkedIn
            </a>
            <a href={siteConfig.githubUrl} target="_blank" rel="noreferrer" className="btn btn-ghost track-cta" data-track="GitHub Contact Card">
              GitHub
            </a>
            <a href="#contact" className="btn btn-ghost track-cta" data-track="Request Resume Contact Card" data-resume-request>
              Request resume
            </a>
          </div>
        </div>

        <div className="reveal mt-8 max-w-xl mx-auto">
          <div className="card">
            {draft ? (
              <div className="grid gap-4">
                <p className="eyebrow text-forest-bright">{resume ? "Resume request" : "Email draft"}</p>
                <h3 className="display-md">{resume ? "Request ready to send." : "Note ready to send."}</h3>
                <p className="text-sm text-ink-muted">
                  {resume
                    ? "Your email app should open with this request. Send it from there. I reply if I can share the resume."
                    : "Your email app should open with this note. Send it from there, or copy it if the app did not open."}
                </p>
                <pre className="contact-draft">{`${draft.subject}\n\n${draft.body}`}</pre>
                <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                  <a href={draft.href} className="btn btn-cream track-cta" data-track="Open Contact Draft">
                    Open email
                  </a>
                  <button type="button" className="btn btn-ghost track-cta" onClick={() => copyText("note", `${draft.subject}\n\n${draft.body}`)}>
                    {copied === "note" ? "Copied note" : "Copy note"}
                  </button>
                  <button type="button" className="btn btn-ghost track-cta" onClick={() => copyText("email", email)}>
                    {copied === "email" ? "Copied email" : "Copy email"}
                  </button>
                </div>
                <button
                  type="button"
                  className="justify-self-start text-sm font-semibold text-lime focus-ring"
                  onClick={() => {
                    setDraft(null);
                    setCopied("");
                  }}
                >
                  Edit the note
                </button>
              </div>
            ) : (
              <>
                <div className="flex flex-wrap gap-2" role="tablist" aria-label="Contact options">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={!resume}
                    className={`topic min-h-[44px] px-4 text-sm font-semibold tracking-[0.08em] uppercase ${resume ? "" : "active"}`}
                    onClick={() => setMode("message")}
                  >
                    Write a note
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={resume}
                    className={`topic min-h-[44px] px-4 text-sm font-semibold tracking-[0.08em] uppercase ${resume ? "active" : ""}`}
                    onClick={() => {
                      setMode("resume");
                      setResumeNote((current) => current || RESUME_NOTE);
                    }}
                  >
                    Request resume
                  </button>
                </div>

                <p className="mt-4 text-sm text-ink-muted">
                  {resume
                    ? "Tell me who you are. The resume stays private until I reply."
                    : "Role, team, and timeline help most. This opens your email app so the note comes from you."}
                </p>

                <form className="mt-6 grid gap-5" onSubmit={onSubmit}>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <label className="grid gap-2">
                      <span className="form-label">Name</span>
                      <input className="form-input" value={name} onChange={(e) => setName(e.target.value)} required placeholder="Your name" />
                    </label>
                    <label className="grid gap-2">
                      <span className="form-label">Email</span>
                      <input className="form-input" type="email" value={formEmail} onChange={(e) => setFormEmail(e.target.value)} required placeholder="you@company.com" />
                    </label>
                  </div>

                  {resume ? (
                    <label className="grid gap-2">
                      <span className="form-label">Role or company</span>
                      <input className="form-input" value={role} onChange={(e) => setRole(e.target.value)} required placeholder="Recruiter, team, or company" />
                    </label>
                  ) : (
                    <div className="grid gap-2">
                      <span className="form-label">Topic</span>
                      <div className="flex flex-wrap gap-2 border-b border-line pb-3">
                        {TOPICS.map((item) => (
                          <button
                            key={item.value}
                            type="button"
                            aria-pressed={topic === item.value}
                            className={`topic min-h-[44px] px-4 text-sm font-semibold tracking-[0.08em] uppercase transition-colors ${topic === item.value ? "active" : ""}`}
                            onClick={() => setTopic(item.value)}
                          >
                            {item.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <label className="grid gap-2">
                    <span className="form-label">{resume ? "Note" : "Message"}</span>
                    <textarea
                      className="form-input min-h-[140px]"
                      value={resume ? resumeNote : note}
                      onChange={(e) => (resume ? setResumeNote(e.target.value) : setNote(e.target.value))}
                      required={!resume}
                      maxLength={1000}
                      placeholder={resume ? "Optional context" : "Team, role, timeline…"}
                    />
                  </label>

                  <button type="submit" className="btn btn-cream track-cta" data-track={resume ? "Resume Request Submit" : "Contact Draft Submit"}>
                    {resume ? "Prepare resume request" : "Prepare email"}
                  </button>
                  <p className="text-sm text-ink-muted">Nothing is sent until you send the email. If the app does not open, copy the note and write to {email}.</p>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
