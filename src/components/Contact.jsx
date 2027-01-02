import { useEffect, useRef, useState } from "react";
import { AnimatePresence, m } from "motion/react";
import siteConfig from "../config/siteConfig.js";
import { calm, track } from "../lib.js";
import Icon, { IconSwap } from "./Icon.jsx";
import Shot from "./Shot.jsx";
import { Lines, Swap } from "./Text.jsx";
import { toast } from "./Toast.jsx";

const REASONS = [
  { value: "resume", label: "Resume" },
  { value: "internship", label: "Internship" },
  { value: "other", label: "Something else" },
];

const EMPTY = { name: "", from: "", company: "", note: "" };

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

/** One labelled input. Shakes with a fading wobble when it needs fixing. */
function Field({ label, error, tries, children }) {
  return (
    <label className="field" data-bad={Boolean(error)}>
      <span>{label}</span>
      <span className="field-box" key={error ? tries : "ok"}>
        {children}
      </span>
      {error ? (
        <em id={`${label}-error`} role="alert">
          {error}
        </em>
      ) : null}
    </label>
  );
}

export default function Contact() {
  const email = siteConfig.contactEmail;
  const key = siteConfig.web3formsAccessKey;
  const [reason, setReason] = useState("resume");
  const [fields, setFields] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [tries, setTries] = useState(0);
  const [ghost, setGhost] = useState(null);
  /* idle | sending | sent | drafted | failed */
  const [status, setStatus] = useState("idle");
  const [draft, setDraft] = useState(null);
  const [copied, setCopied] = useState(false);
  const form = useRef(null);
  const shell = useRef(null);

  useEffect(() => {
    const open = (next) => () => {
      setStatus("idle");
      setReason(next);
      setErrors({});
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
    "aria-invalid": Boolean(errors[field]),
    onChange: (event) => {
      setFields((current) => ({ ...current, [field]: event.target.value }));
      if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }));
    },
  });

  function check(values) {
    const found = {};
    if (!values.name) found.name = "Add your name.";
    if (!values.from) found.from = "Add your email so I can reply.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.from)) found.from = "That email looks incomplete.";
    if (resume && !values.company) found.company = "Add the company you are with.";
    if (!resume && !values.note) found.note = "Write a short message.";
    return found;
  }

  function clearNote() {
    setGhost(calm() ? null : fields.note);
    setFields((current) => ({ ...current, note: "" }));
    window.setTimeout(() => setGhost(null), 700);
    form.current.elements.note.focus();
  }

  async function onSubmit(event) {
    event.preventDefault();
    const botcheck = event.currentTarget.elements.botcheck.checked;
    const trimmed = Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, v.trim()]));
    const found = check(trimmed);
    setErrors(found);
    const first = ["name", "from", "company", "note"].find((field) => found[field]);
    if (first) {
      setTries((n) => n + 1);
      requestAnimationFrame(() => form.current.elements[first].focus());
      return;
    }
    const next = buildDraft({ reason, email, ...trimmed });
    setDraft(next);
    setCopied(false);

    /* Without a form key, fall back to the visitor's email app */
    if (!key) {
      setStatus("drafted");
      openMail(next.href);
      track(resume ? "Resume Request Draft" : "Contact Draft");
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
      setFields(EMPTY);
      track(resume ? "Resume Request Sent" : "Contact Sent");
    } catch {
      setStatus("failed");
    }
  }

  async function copy(text, message) {
    try {
      await navigator.clipboard.writeText(text);
      toast(message);
      return true;
    } catch {
      toast("Copying is blocked in this browser");
      return false;
    }
  }

  async function copyEmail() {
    if (!(await copy(email, "Email copied"))) return;
    setCopied(true);
    track("Email Copy Contact");
    window.setTimeout(() => setCopied(false), 2000);
  }

  return (
    <section id="contact" className="contact">
      <Shot name="bowl" alt="" tilt={false} />
      <div className="wrap contact-row">
        <div className="contact-panel">
          <Lines lines={["Let\u2019s talk", "internships."]} />
          <p className="contact-lede">Summer 2027 applied AI, operations, SWE, and ISE. Weekday replies within 24h.</p>

          <div id="contact-form" ref={shell} className="form-shell">
            <AnimatePresence mode="wait" initial={false}>
              {status === "sent" ? (
                <m.div key="sent" className="sent" role="status" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <span className="sent-check">
                    <Icon name="check" />
                  </span>
                  <h3>Sent. Thank you.</h3>
                  <p>I&apos;ll reply to the email you gave.</p>
                  <button type="button" className="textlink" onClick={() => setStatus("idle")}>
                    Send another
                  </button>
                </m.div>
              ) : (
                <m.form key="form" ref={form} noValidate onSubmit={onSubmit} exit={{ opacity: 0, filter: "blur(6px)" }} transition={{ duration: 0.2 }}>
                  <fieldset className="reasons">
                    <legend className="sr">What do you need?</legend>
                    {REASONS.map((item) => (
                      <label key={item.value}>
                        <input
                          type="radio"
                          name="reason"
                          value={item.value}
                          checked={reason === item.value}
                          onChange={() => {
                            setReason(item.value);
                            setErrors({});
                            setStatus("idle");
                          }}
                        />
                        <span className="tick">
                          <Icon name="check" />
                        </span>
                        {item.label}
                      </label>
                    ))}
                  </fieldset>
                  <div className="pair">
                    <Field label="Name" error={errors.name} tries={tries}>
                      <input autoComplete="name" {...bind("name")} />
                    </Field>
                    <Field label="Email" error={errors.from} tries={tries}>
                      <input type="email" autoComplete="email" {...bind("from")} />
                    </Field>
                  </div>
                  <Field label={resume ? "Company" : "Company (optional)"} error={errors.company} tries={tries}>
                    <input autoComplete="organization" {...bind("company")} />
                  </Field>
                  <div className="note-wrap">
                    <Field label={resume ? "Note (optional)" : "Message"} error={errors.note} tries={tries}>
                      <textarea rows="3" maxLength={1000} {...bind("note")} />
                      {ghost ? (
                        <span className="ghost" aria-hidden="true">
                          {ghost.split(/(\s+)/).map((word, i) => (
                            <span key={`${word}-${i}`} style={{ "--i": Math.min(i, 24) }}>
                              {word}
                            </span>
                          ))}
                        </span>
                      ) : null}
                    </Field>
                    {fields.note ? (
                      <button type="button" className="clear" onClick={clearNote} aria-label="Clear the message">
                        <Icon name="close" />
                      </button>
                    ) : null}
                  </div>
                  <input type="checkbox" name="botcheck" className="hidden" tabIndex={-1} aria-hidden="true" />
                  <button type="submit" className="btn gloss wide" disabled={status === "sending"}>
                    <Swap id={`${status === "sending"}-${resume}`}>
                      {status === "sending" ? <span className="shimmer dark">Sending…</span> : resume ? "Request resume" : "Send message"}
                    </Swap>
                  </button>
                  {status === "drafted" || status === "failed" ? (
                    <p className="fallback" role="status">
                      {status === "failed" ? "That didn\u2019t send. " : "Your email app should open. Press send there. "}
                      <a href={draft.href}>Open email</a> or{" "}
                      <button type="button" className="textlink" onClick={() => copy(`To: ${email}\nSubject: ${draft.subject}\n\n${draft.body}`, "Message copied")}>
                        copy the message
                      </button>
                      .
                    </p>
                  ) : null}
                </m.form>
              )}
            </AnimatePresence>
          </div>

          <div className="reach">
            <button type="button" className="email" onClick={copyEmail}>
              <IconSwap on={copied} from="copy" to="check" />
              {email}
            </button>
            <p className="dock">
              <a className="track-cta" href={siteConfig.linkedinUrl} target="_blank" rel="noreferrer" data-track="LinkedIn Contact Card" aria-label="LinkedIn">
                <Icon name="linkedin" />
              </a>
              <a className="track-cta" href={siteConfig.githubUrl} target="_blank" rel="noreferrer" data-track="GitHub Contact Card" aria-label="GitHub">
                <Icon name="github" />
              </a>
              <a className="track-cta" href={`mailto:${email}`} data-track="Email Contact Card" aria-label="Open an email to Zaid">
                <Icon name="mail" />
              </a>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
