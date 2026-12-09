import Link from "next/link";
import type { News } from "@/lib/api";
import { WireList } from "@/features/news/NewsLists";

/** Coluna direita da capa: teletipo, atalhos, anúncio e citação. */
export function WireColumn({ wire }: { wire: News[] }) {
  return (
    <aside className="column column-right">
      <h2 className="column-head">
        Teletipo <small>{wire.length ? `${wire.length} despachos` : "conectando…"}</small>
      </h2>
      <WireList items={wire} />

      <div className="stack stack-top">
        <Link href="/feed" className="btn btn-block">Ver todas as notícias →</Link>
        <Link href="/jogos" className="btn btn-block">Jogos do dia →</Link>
      </div>

      <hr className="rule" />

      <Link href="/assine" className="promo">
        <p className="kicker">Clube do leitor</p>
        <h3>Assine já</h3>
        <p>“A melhor leitura matinal para acompanhar seu café.”</p>
        <span className="text-link">Conheça os planos</span>
      </Link>

      <hr className="rule" />

      <figure className="quote-box">
        <p className="kicker">Citação do dia</p>
        <blockquote>O jornalismo é imprimir o que alguém não quer ver impresso. Todo o resto é relações públicas.</blockquote>
        <cite className="byline">— Atribuída a George Orwell</cite>
      </figure>
    </aside>
  );
}
