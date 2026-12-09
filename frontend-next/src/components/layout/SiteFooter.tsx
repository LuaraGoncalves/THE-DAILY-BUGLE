import Link from "next/link";
import { NAV } from "./nav";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-grid">
        <div>
          <p className="footer-brand">The Daily Bugle</p>
          <p className="muted">Jornal digital experimental com notícias agregadas de fontes públicas, chatbot e jogos diários.</p>
        </div>
        <nav className="footer-links" aria-label="Rodapé">
          {NAV.map((item) => (
            <Link key={item.href} href={item.href}>{item.label}</Link>
          ))}
        </nav>
        <p className="footer-note">
          As manchetes pertencem aos respectivos veículos e abrem no site original.
          <br />© {new Date().getFullYear()} The Daily Bugle — projeto de demonstração.
        </p>
      </div>
    </footer>
  );
}
