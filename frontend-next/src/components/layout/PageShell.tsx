import type { ReactNode } from "react";
import { Masthead } from "./Masthead";
import { SiteFooter } from "./SiteFooter";

interface Props {
  children: ReactNode;
  /** Cabeçalho reduzido, usado nas páginas internas. */
  compact?: boolean;
  /** Conteúdo logo abaixo do cabeçalho, como a faixa de plantão. */
  banner?: ReactNode;
}

/** Folha de jornal padrão: cabeçalho, conteúdo e rodapé. */
export function PageShell({ children, compact, banner }: Props) {
  return (
    <div className="page">
      <Masthead compact={compact} />
      {banner}
      {children}
      <SiteFooter />
    </div>
  );
}

/** Título centralizado das páginas internas. */
export function PageIntro({ kicker, title, children }: { kicker: string; title: string; children?: ReactNode }) {
  return (
    <section className="page-intro">
      <p className="kicker">{kicker}</p>
      <h2>{title}</h2>
      {children && <p className="muted">{children}</p>}
    </section>
  );
}
