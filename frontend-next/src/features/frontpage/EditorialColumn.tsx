import { IndicatorsPanel } from "@/features/news/Indicators";

/** Coluna esquerda da capa: análise, indicadores, curiosidade e editorial. */
export function EditorialColumn() {
  return (
    <aside className="column column-left">
      <h2 className="column-head">Análise do dia</h2>
      <div className="editorial">
        <p className="drop-cap">
          O mundo amanhece voltado para uma nova onda de inovações tecnológicas e acordos diplomáticos. Cada manchete traz o
          peso da história que está sendo escrita sob nossos pés — e o leitor atento sabe separar o sinal do ruído.
        </p>
        <p className="signature">— O Redator-Chefe</p>
      </div>

      <hr className="rule" />
      <IndicatorsPanel />
      <hr className="rule" />

      <div className="fact-box">
        <p className="kicker">Você sabia?</p>
        <p>
          O primeiro jornal diário de sucesso da Inglaterra, o <strong>Daily Courant</strong> (1702), tinha uma única
          página — e o verso ficava em branco para que os leitores anotassem antes de passá-lo adiante.
        </p>
      </div>

      <hr className="rule" />

      <h2 className="column-head">Editorial</h2>
      <div className="editorial">
        <p>
          Em tempos em que a informação viaja mais rápido que a luz, o desafio não é encontrar a notícia, mas destilar a
          verdade do ruído. Nosso compromisso não é com a velocidade irresponsável, e sim com a precisão que resiste ao
          teste das prensas e do tempo.
        </p>
      </div>
    </aside>
  );
}
