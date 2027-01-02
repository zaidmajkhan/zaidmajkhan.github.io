export default function Footer({ home = true }) {
  return (
    <footer className="foot">
      <div className="wrap">
        <span>© {new Date().getFullYear()} Zaid Khan, Dallas, TX</span>
        <a href={home ? "#hero" : "#case"}>Back to top</a>
      </div>
    </footer>
  );
}
