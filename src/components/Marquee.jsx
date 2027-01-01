const WORDS = ["Industrial & Systems Engineering", "Claude API", "Python", "Process design", "LLM evaluation", "Research", "Pharmacy operations"];

export default function Marquee() {
  return (
    <div className="marquee" aria-hidden="true">
      {[0, 1].map((copy) => (
        <ul key={copy}>
          {WORDS.map((word) => (
            <li key={word}>{word}</li>
          ))}
        </ul>
      ))}
    </div>
  );
}
