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
    <section id="contact" className="contact">
      <svg className="wave" viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 64C180 8 360 8 540 56s360 72 540 24 270-56 360-24v64H0Z" />
      </svg>
      <div className="wrap contact-grid">
        <div data-reveal>
          <h2>Let&apos;s talk internships.</h2>
          <p>Summer 2027 applied AI, operations, SWE, and ISE. Weekday replies within 24h.</p>
          <p className="contact-links">
            {[
              ["LinkedIn", siteConfig.linkedinUrl],
              ["GitHub", siteConfig.githubUrl],
              [email, `mailto:${email}`],
            ].map(([label, href]) => (
              <a
                key={label}
                href={href}
                {...(href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}
                className="track-cta"
                data-track={`${label === email ? "Email" : label} Contact Card`}
              >
                {label}
              </a>
            ))}
          </p>
        </div>

        <div id="contact-form" className="form-shell">
          {status === "sent" ? (
            <div role="status">
              <h3>Sent. Thank you.</h3>
              <p>I&apos;ll reply to the email you gave.</p>
              <button type="button" className="textlink" onClick={() => setStatus("idle")}>
                Send another
              </button>
            </div>
          ) : (
            <form onSubmit={onSubmit}>
              <div className="reasons" role="group" aria-label="What do you need?">
                {REASONS.map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    aria-pressed={reason === item.value}
                    onClick={() => {
                      setReason(item.value);
                      setStatus("idle");
                    }}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
              <div className="pair">
                <label>
                  Name
                  <input autoComplete="name" required {...bind("name")} />
                </label>
                <label>
                  Email
                  <input type="email" autoComplete="email" required {...bind("from")} />
                </label>
              </div>
              <label>
                {resume ? "Company" : "Company (optional)"}
                <input autoComplete="organization" required={resume} {...bind("company")} />
              </label>
              <label>
                {resume ? "Note (optional)" : "Message"}
                <textarea rows="3" required={!resume} maxLength={1000} {...bind("note")} />
              </label>
              <input type="checkbox" name="botcheck" className="hidden" tabIndex={-1} aria-hidden="true" />
              <button type="submit" className="btn gold" disabled={status === "sending"}>
                {status === "sending" ? "Sending…" : resume ? "Request resume" : "Send message"}
              </button>
              {status === "drafted" || status === "failed" ? (
                <p role="status">
                  {status === "failed" ? "That didn't send. " : "Your email app should open. Press send there. "}
                  <a href={draft.href}>Open email</a> or{" "}
                  <button type="button" className="textlink" onClick={copyDraft}>
                    {copied ? "copied" : "copy the message"}
                  </button>
                  .
                </p>
              ) : null}
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
