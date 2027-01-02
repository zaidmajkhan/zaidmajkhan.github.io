export default function Footer({ home = true }) {
  return (
    <footer className="foot">
      <div className="wrap">
        <span>© {new Date().getFullYear()} Zaid Khan, Dallas, TX</span>
        {home ? <span>Scenery from Destiny 2, © Bungie, Inc. Fan use. Not affiliated with or endorsed by Bungie.</span> : null}
        <a href={home ? "#hero" : "#case"}>Back to top</a>
      </div>
    </footer>
  );
}
