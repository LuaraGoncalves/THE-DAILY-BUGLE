/** Conteúdo da página de assinatura. Os planos pagos são demonstrativos. */
export interface Plan {
  name: string;
  price: string;
  period: string;
  perks: string[];
  /** "register" abre o cadastro gratuito; "soon" mostra o botão desativado. */
  cta: "register" | "soon";
  featured?: boolean;
}

export const PLANS: Plan[] = [
  {
    name: "Leitor",
    price: "Grátis",
    period: "",
    perks: ["Capa e timeline completas", "Chat com o Redator-Chefe", "Jogos do dia", "Busca por qualquer assunto"],
    cta: "register",
  },
  {
    name: "Assinante",
    price: "R$ 9,90",
    period: "/mês",
    featured: true,
    perks: ["Tudo do plano Leitor", "Newsletter matinal por e-mail", "Arquivo de edições anteriores", "Ranking dos jogos"],
    cta: "soon",
  },
  {
    name: "Colecionador",
    price: "R$ 89",
    period: "/ano",
    perks: ["Tudo do plano Assinante", "Dois meses de cortesia", "Edição especial de fim de ano", "Acesso antecipado a novidades"],
    cta: "soon",
  },
];

export const FAQ = [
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
