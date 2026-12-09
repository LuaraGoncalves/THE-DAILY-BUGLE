"use client";

import Link from "next/link";
import { PageIntro, PageShell } from "@/components/layout/PageShell";
import { useAuth } from "@/features/auth/AuthProvider";
import { FAQ, PLANS } from "@/features/subscription/plans";

export default function AssinePage() {
  const { user, openAuth } = useAuth();

  return (
    <PageShell compact>
      <PageIntro kicker="Clube do leitor" title="Escolha como receber o Bugle">
        Comece gratuitamente hoje. Os planos pagos chegam em breve.
      </PageIntro>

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

        <section className="faq">
          <h2 className="column-head">Perguntas frequentes</h2>
          {FAQ.map((item) => (
            <details key={item.q}>
              <summary>{item.q}</summary>
              <p>{item.a}</p>
            </details>
          ))}
        </section>
      </main>

    </PageShell>
  );
}
