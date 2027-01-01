export default function Footer() {
  return (
    <footer className="foot">
      <p className="wrap">
        <span>© {new Date().getFullYear()} Zaid Khan · Dallas, TX</span>
        <a href="#hero">Back to top ↑</a>
      </p>
      <div aria-hidden="true">Zaid Khan</div>
    </footer>
  );
}
