export default function Footer({ home = true }) {
  return (
    <footer className="foot">
      <div className="wrap">
        <span>© {new Date().getFullYear()} Zaid Khan, Dallas, TX</span>
        {home ? <span>Worlds inspired by Destiny 2. Not affiliated with or endorsed by Bungie.</span> : null}
        <a href={home ? "#hero" : "#case"}>Back to top</a>
      </div>
    </footer>
  );
}
