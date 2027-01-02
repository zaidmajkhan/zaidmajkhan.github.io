import { useEffect, useState } from "react";
import { AnimatePresence, m } from "motion/react";
import Icon from "./Icon.jsx";

export const toast = (message) => window.dispatchEvent(new CustomEvent("toast", { detail: message }));

/** Arrives gently, leaves faster. */
export default function Toast() {
  const [note, setNote] = useState(null);

  useEffect(() => {
    let timer = 0;
    const show = (event) => {
      window.clearTimeout(timer);
      setNote({ id: performance.now(), text: event.detail });
      timer = window.setTimeout(() => setNote(null), 2200);
    };
    window.addEventListener("toast", show);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("toast", show);
    };
  }, []);

  return (
    <div className="toasts" role="status">
      <AnimatePresence mode="popLayout">
        {note ? (
          <m.p
            key={note.id}
            initial={{ opacity: 0, y: -24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1, transition: { type: "spring", duration: 0.5, bounce: 0.22 } }}
            exit={{ opacity: 0, y: -12, transition: { duration: 0.16 } }}
          >
            <Icon name="check" />
            {note.text}
          </m.p>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
