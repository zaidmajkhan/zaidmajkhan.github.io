import { useEffect, useState } from "react";
import siteConfig from "../config/siteConfig.js";

const REASONS = [
  { value: "resume", label: "Resume" },
  { value: "internship", label: "Internship" },
  { value: "other", label: "Something else" },
];

const SEND_URL = "https://api.web3forms.com/submit";

function buildDraft({ reason, email, name, from, company, note }) {
  const label = REASONS.find((item) => item.value === reason).label;
  const subject = reason === "resume" ? `Resume request from ${name}` : `${label} note from ${name}`;
  const body = [
    "Hi Zaid,",
    "",
    note || (reason === "resume" ? "I would like to request your resume." : ""),
    "",
    `Name: ${name}`,
    `Email: ${from}`,
    company ? `Company: ${company}` : null,
  ]
    .filter((line) => line !== null)
    .join("\n");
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
  const key = siteConfig.web3formsAccessKey;
  const [reason, setReason] = useState("resume");
  const [fields, setFields] = useState({ name: "", from: "", company: "", note: "" });
  /* idle | sending | sent | drafted | failed */
  const [status, setStatus] = useState("idle");
  const [draft, setDraft] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const open = (next) => () => {
      setStatus("idle");
      setReason(next);
    };
    const openResume = open("resume");
    const openMessage = open("internship");
    window.addEventListener("resume-request", openResume);
    window.addEventListener("contact-message", openMessage);
    return () => {
      window.removeEventListener("resume-request", openResume);
      window.removeEventListener("contact-message", openMessage);
    };
  }, []);

  const resume = reason === "resume";
  const bind = (field) => ({
    name: field,
    value: fields[field],
    onChange: (event) => setFields((current) => ({ ...current, [field]: event.target.value })),
  });

  async function onSubmit(event) {
    event.preventDefault();
    const botcheck = event.currentTarget.elements.botcheck.checked;
    const trimmed = Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, v.trim()]));
    const next = buildDraft({ reason, email, ...trimmed });
    setDraft(next);
    setCopied(false);

    /* Without a form key, fall back to the visitor's email app */
    if (!key) {
      setStatus("drafted");
      openMail(next.href);
      window.plausible?.(resume ? "Resume Request Draft" : "Contact Draft");
      return;
    }

    setStatus("sending");
    try {
      const response = await fetch(SEND_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: key,
          subject: next.subject,
          from_name: trimmed.name,
          name: trimmed.name,
          email: trimmed.from,
          company: trimmed.company,
          message: next.body,
          botcheck,
        }),
      });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error("send failed");
      setStatus("sent");
      setFields({ name: "", from: "", company: "", note: "" });
      window.plausible?.(resume ? "Resume Request Sent" : "Contact Sent");
    } catch {
      setStatus("failed");
    }
  }

  async function copyDraft() {
    try {
      await navigator.clipboard.writeText(`To: ${email}\nSubject: ${draft.subject}\n\n${draft.body}`);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section id="contact" className="section section-quiet relative overflow-hidden">
      <div className="wrap">
        <div className="card reveal mx-auto max-w-xl">
          <p className="eyebrow text-lime">05 Contact</p>
          <h2 className="display-lg mt-2">
            Let&apos;s talk <span className="text-lime">internships.</span>
          </h2>
          <p className="body mt-3">Summer 2027 applied AI, operations, SWE, and ISE. Weekday replies within 24h.</p>

          {status === "sent" ? (
            <div className="mt-6 grid gap-3" role="status">
              <h3 className="display-md">Sent. Thank you.</h3>
              <p className="text-sm text-ink-muted">I&apos;ll reply to the email you gave.</p>
              <button type="button" className="justify-self-start min-h-11 text-sm font-semibold text-lime focus-ring" onClick={() => setStatus("idle")}>
                Send another
              </button>
            </div>
          ) : (
            <form className="mt-6 grid gap-4" onSubmit={onSubmit}>
              <div className="flex flex-wrap gap-2" role="group" aria-label="What do you need?">
                {REASONS.map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    aria-pressed={reason === item.value}
                    className={`topic min-h-[44px] px-4 text-sm font-semibold ${reason === item.value ? "active" : ""}`}
                    onClick={() => {
                      setReason(item.value);
                      setStatus("idle");
                    }}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="grid gap-2">
                  <span className="form-label">Name</span>
                  <input className="form-input" autoComplete="name" required {...bind("name")} />
                </label>
                <label className="grid gap-2">
                  <span className="form-label">Email</span>
                  <input className="form-input" type="email" autoComplete="email" required {...bind("from")} />
                </label>
              </div>

              <label className="grid gap-2">
                <span className="form-label">{resume ? "Company" : "Company (optional)"}</span>
                <input className="form-input" autoComplete="organization" required={resume} {...bind("company")} />
              </label>

              <label className="grid gap-2">
                <span className="form-label">{resume ? "Note (optional)" : "Message"}</span>
                <textarea className="form-input min-h-[104px]" required={!resume} maxLength={1000} {...bind("note")} />
              </label>

              <input type="checkbox" name="botcheck" className="hidden" tabIndex={-1} aria-hidden="true" />

              <button type="submit" className="btn btn-cream" disabled={status === "sending"}>
                {status === "sending" ? "Sending…" : resume ? "Request resume" : "Send message"}
              </button>

              {status === "drafted" || status === "failed" ? (
                <p className="text-sm text-ink-muted" role="status">
                  {status === "failed" ? "That didn't send. " : "Your email app should open. Press send there. "}
                  <a href={draft.href} className="font-semibold text-lime underline">
                    Open email
                  </a>{" "}
                  or{" "}
                  <button type="button" className="font-semibold text-lime underline" onClick={copyDraft}>
                    {copied ? "copied" : "copy the message"}
                  </button>
                  .
                </p>
              ) : null}
            </form>
          )}

          <p className="mt-6 flex flex-wrap gap-x-5 border-t border-line pt-4 text-sm font-semibold">
            {[
              ["LinkedIn", siteConfig.linkedinUrl],
              ["GitHub", siteConfig.githubUrl],
              [email, `mailto:${email}`],
            ].map(([label, href]) => (
              <a
                key={label}
                href={href}
                {...(href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}
                className="track-cta inline-flex min-h-11 items-center text-lime focus-ring"
                data-track={`${label === email ? "Email" : label} Contact Card`}
              >
                {label}
              </a>
            ))}
          </p>
        </div>
      </div>
    </section>
  );
}
