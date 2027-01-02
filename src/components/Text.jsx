import { useEffect, useRef, useState } from "react";
import { AnimatePresence, m } from "motion/react";

/** True once the element has entered the viewport. */
export function useSeen(margin = "0px 0px -18% 0px") {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setSeen(true);
        io.disconnect();
      },
      { rootMargin: margin },
    );
    io.observe(ref.current);
    return () => io.disconnect();
  }, [margin]);
  return [ref, seen];
}

/** Heading that resolves line by line, each line trailing the one before. */
export function Lines({ as: Tag = "h2", lines, className = "" }) {
  const [ref, seen] = useSeen();
  return (
    <Tag ref={ref} className={`lines ${className}`} data-seen={seen}>
      {lines.map((line, i) => (
        <span key={line} style={{ "--i": i }}>
          {line}{" "}
        </span>
      ))}
    </Tag>
  );
}

/** Number whose digits pop in one after another. */
export function Digits({ value, play = true }) {
  return (
    <span className="digits" data-seen={play}>
      <b className="sr">{value}</b>
      {[...value].map((char, i) => (
        <span key={`${char}-${i}`} style={{ "--i": i }} aria-hidden="true">
          {char}
        </span>
      ))}
    </span>
  );
}

/** Label that blurs softly from one state to the next. */
export function Swap({ children, id = children }) {
  return (
    <span className="textswap">
      <AnimatePresence mode="popLayout" initial={false}>
        <m.span
          key={id}
          initial={{ opacity: 0, filter: "blur(6px)", y: 6 }}
          animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
          exit={{ opacity: 0, filter: "blur(6px)", y: -6 }}
          transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
        >
          {children}
        </m.span>
      </AnimatePresence>
    </span>
  );
}
