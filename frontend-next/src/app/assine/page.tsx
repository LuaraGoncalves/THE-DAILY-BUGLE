"use client";

import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";
import { Masthead, SiteFooter } from "@/components/Masthead";

const PLANS = [
  {
    name: "Leitor",
    price: "Grátis",
    period: "",
    perks: ["Capa e timeline completas", "Chat com o Redator-Chefe", "Jogos do dia", "Busca por qualquer assunto"],
    cta: "register" as const,
  },
  {
    name: "Assinante",
    price: "R$ 9,90",
    period: "/mês",
    featured: true,
    perks: ["Tudo do plano Leitor", "Newsletter matinal por e-mail", "Arquivo de edições anteriores", "Ranking dos jogos"],
    cta: "soon" as const,
  },
  {
    name: "Colecionador",
    price: "R$ 89",
    period: "/ano",
    perks: ["Tudo do plano Assinante", "Dois meses de cortesia", "Edição especial de fim de ano", "Acesso antecipado a novidades"],
    cta: "soon" as const,
  },
];

const FAQ = [
  {
    q: "Preciso pagar para usar o jornal?",
    a: "Não. Todo o conteúdo atual é gratuito. Os planos pagos são uma demonstração de como o projeto poderia evoluir.",
  },
  {
    q: "Para que serve a conta gratuita?",
    a: "Ela identifica você na redação e prepara o terreno para recursos personalizados, como newsletter e ranking dos jogos.",
  },
  {
    q: "De onde vêm as notícias?",
    a: "As manchetes são coletadas de veículos públicos (G1, UOL, CNN Brasil, BBC Brasil e Google News) e abrem sempre no site original.",
  },
];

export default function AssinePage() {
  const { user, openAuth } = useAuth();

  return (
    <div className="page">
      <Masthead compact />

      <section className="page-intro">
        <p className="kicker">Clube do leitor</p>
        <h2>Escolha como receber o Bugle</h2>
        <p className="muted">Comece gratuitamente hoje. Os planos pagos chegam em breve.</p>
      </section>

      <div className="notice">
        <strong>Demonstração</strong>
        <span>
          Esta é uma página de demonstração: nenhuma cobrança é feita e nenhum dado de pagamento é solicitado. Apenas o
          cadastro gratuito está ativo.
        </span>
      </div>

      <main>
        <div className="plans">
          {PLANS.map((plan) => (
            <article key={plan.name} className={`plan ${plan.featured ? "plan-featured" : ""}`}>
              {plan.featured && <span className="plan-badge">Mais popular</span>}
              <h3>{plan.name}</h3>
              <p className="plan-price">
                {plan.price} {plan.period && <small>{plan.period}</small>}
              </p>
              <ul>
                {plan.perks.map((perk) => (
                  <li key={perk}>{perk}</li>
                ))}
              </ul>
              {plan.cta === "register" ? (
                user ? (
                  <Link href="/" className="btn btn-block">Você já é leitor ✓</Link>
                ) : (
                  <button className="btn btn-primary btn-block" onClick={() => openAuth("register")}>
                    Criar conta grátis
                  </button>
                )
              ) : (
                <button className="btn btn-block" disabled>
                  Em breve
                </button>
              )}
            </article>
          ))}
        </div>

        <hr className="rule-double" />

        <section className="faq" style={{ maxWidth: 720, margin: "0 auto" }}>
          <h2 className="column-head">Perguntas frequentes</h2>
          {FAQ.map((item) => (
            <details key={item.q}>
              <summary>{item.q}</summary>
              <p>{item.a}</p>
            </details>
          ))}
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
