import Link from "next/link";
const Footer: React.FC = () => {
  return (
    <footer className="footer">
      <div className="footer-container">
        <p className="footer-legal">
          © 2025 t4s. Alle Rechte vorbehalten.
          Diese Website dient ausschliesslich Informationszwecken und stellt keine rechtliche Beratung dar.
        </p>
        <p className="footer-legal">
          <Link href="/privacy" className="footer-link">Datenschutzerklärung</Link> ·{" "}
          <Link href="/impressum" className="footer-link">Impressum</Link>
        </p>
      </div>
    </footer>
  );
};

export default Footer;
