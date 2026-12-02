"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "./AuthProvider";

const NAV = [
  { href: "/", label: "Capa" },
  { href: "/feed", label: "Timeline" },
  { href: "/jogos", label: "Entretenimento" },
  { href: "/assine", label: "Assine" },
];

interface Props {
  title?: string;
  tagline?: string;
  compact?: boolean;
}

export function Masthead({ title = "The Daily Bugle", tagline = "Reportando o mundo, diariamente.", compact = false }: Props) {
  const pathname = usePathname();
  const { user, openAuth, signOut } = useAuth();
  const [today, setToday] = useState("");

  useEffect(() => {
    // A data depende do fuso do leitor, por isso é calculada só no navegador
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setToday(
      new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long", year: "numeric" })
    );
  }, []);

  return (
    <header className={`masthead ${compact ? "masthead-compact" : ""}`}>
      <div className="utility-bar">
        <span className="utility-date">{today || " "}</span>
        <div className="utility-actions">
          {user ? (
            <>
              <span>
                Olá, <strong>{user.name.split(" ")[0]}</strong>
              </span>
              <button className="link-button" onClick={signOut}>Sair</button>
            </>
          ) : (
            <>
              <button className="link-button" onClick={() => openAuth("login")}>Entrar</button>
              <button className="btn btn-small btn-primary" onClick={() => openAuth("register")}>Criar conta</button>
            </>
          )}
        </div>
      </div>

      <div className="nameplate">
        <span className="nameplate-ear">
          Edição digital
          <br />
          <strong>Gratuita</strong>
        </span>
        <div>
          <h1 className="nameplate-title">
            <Link href="/">{title}</Link>
          </h1>
          {!compact && <p className="nameplate-tagline">{tagline}</p>}
        </div>
        <span className="nameplate-ear">
          São Paulo
          <br />
          <strong>Brasil</strong>
        </span>
      </div>

      <nav className="section-nav" aria-label="Seções">
        {NAV.map((item) => (
          <Link key={item.href} href={item.href} className={pathname === item.href ? "active" : undefined}>
            {item.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}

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
