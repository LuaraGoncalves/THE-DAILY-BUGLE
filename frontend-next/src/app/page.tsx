"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ChatDesk } from "@/components/ChatDesk";
import { Masthead, SiteFooter } from "@/components/Masthead";
import { Ticker } from "@/components/Ticker";
import { apiFetch, uniqueByTitle, type News } from "@/lib/api";

const BACKGROUNDS = [1, 2, 3, 4, 5, 6, 7, 8].map((i) => `/assets/bg${i}.jpg`);

const WEATHER_LABELS: [number, string][] = [
  [0, "Céu limpo"],
  [3, "Parcialmente nublado"],
  [48, "Neblina"],
  [67, "Chuva"],
  [77, "Neve"],
  [82, "Pancadas de chuva"],
  [99, "Tempestade"],
];

function weatherLabel(code: number) {
  return WEATHER_LABELS.find(([max]) => code <= max)?.[1] ?? "";
}

interface Indicators {
  temp?: string;
  sky?: string;
  usd?: string;
  eur?: string;
}

const brl = (value: string) => `R$ ${parseFloat(value).toFixed(2).replace(".", ",")}`;

export default function Home() {
  const [headlines, setHeadlines] = useState<News[]>([]);
  const [wire, setWire] = useState<News[]>([]);
  const [headlinesError, setHeadlinesError] = useState("");
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const [indicators, setIndicators] = useState<Indicators>({});

  const loadHeadlines = useCallback(async () => {
    try {
      setHeadlinesError("");
      const data = await apiFetch<News[]>("/news/carousel?tema=geral");
      setHeadlines(data);
      if (data.length === 0) setHeadlinesError("As agências ainda não enviaram as manchetes. Tente em instantes.");
    } catch {
      setHeadlinesError("Não consegui buscar as manchetes agora. O backend pode estar desligado.");
    }
  }, []);

  const loadWire = useCallback(async () => {
    try {
      const data = await apiFetch<News[]>("/news/teletype?tema=urgente");
      setWire((prev) => uniqueByTitle([...data, ...prev]).slice(0, 40));
    } catch {
      /* o teletipo apenas mantém o que já tinha */
    }
  }, []);

  const loadIndicators = useCallback(async () => {
    const [weather, rates] = await Promise.allSettled([
      fetch("https://api.open-meteo.com/v1/forecast?latitude=-23.55&longitude=-46.63&current_weather=true").then((r) => r.json()),
      fetch("https://economia.awesomeapi.com.br/json/last/USD-BRL,EUR-BRL").then((r) => r.json()),
    ]);
    const next: Indicators = {};
    if (weather.status === "fulfilled" && weather.value?.current_weather) {
      next.temp = `${Math.round(weather.value.current_weather.temperature)}°C`;
      next.sky = weatherLabel(weather.value.current_weather.weathercode);
    }
    if (rates.status === "fulfilled") {
      if (rates.value?.USDBRL) next.usd = brl(rates.value.USDBRL.bid);
      if (rates.value?.EURBRL) next.eur = brl(rates.value.EURBRL.bid);
    }
    setIndicators(next);
  }, []);

  useEffect(() => {
    // Carga inicial dos dados da capa e atualização periódica
    /* eslint-disable react-hooks/set-state-in-effect */
    loadHeadlines();
    loadWire();
    loadIndicators();
    /* eslint-enable react-hooks/set-state-in-effect */
    const wireTimer = setInterval(loadWire, 3 * 60_000);
    const indicatorsTimer = setInterval(loadIndicators, 10 * 60_000);
    return () => {
      clearInterval(wireTimer);
      clearInterval(indicatorsTimer);
    };
  }, [loadHeadlines, loadWire, loadIndicators]);

  useEffect(() => {
    if (headlines.length < 2 || paused) return;
    const timer = setInterval(() => setCurrent((i) => (i + 1) % headlines.length), 8000);
    return () => clearInterval(timer);
  }, [headlines.length, paused]);

  const lead = headlines[current];
  const go = (delta: number) => setCurrent((i) => (i + delta + headlines.length) % headlines.length);

  return (
    <div className="page">
      <Masthead />
      <Ticker items={wire} />

      <main className="front-grid">
        {/* Coluna esquerda */}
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

          <h2 className="column-head">
            Indicadores <small>tempo real</small>
          </h2>
          <div className="indicators">
            <div className="indicator">
              <span>São Paulo</span>
              <strong title={indicators.sky}>{indicators.temp ?? "—"}</strong>
            </div>
            <div className="indicator">
              <span>Dólar</span>
              <strong>{indicators.usd ?? "—"}</strong>
            </div>
            <div className="indicator">
              <span>Euro</span>
              <strong>{indicators.eur ?? "—"}</strong>
            </div>
          </div>
          {indicators.sky && <p className="byline" style={{ marginTop: 8 }}>Céu: {indicators.sky}</p>}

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

        {/* Coluna central */}
        <div className="column column-main">
          <h2 className="column-head">
            Manchetes do dia <small>atualizado a cada 5 min</small>
          </h2>

          <article
            className="lead"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            aria-roledescription="carrossel"
          >
            {BACKGROUNDS.map((src, i) => (
              <div
                key={src}
                className={`lead-bg ${i === current % BACKGROUNDS.length ? "visible" : ""}`}
                style={{ backgroundImage: `url('${src}')` }}
                aria-hidden
              />
            ))}

            <div className="lead-body">
              <span className="lead-tag">{lead ? "Últimas notícias" : "Aguarde"}</span>
              {lead ? (
                <h3 className="lead-title">
                  <a href={lead.url} target="_blank" rel="noreferrer">{lead.title}</a>
                </h3>
              ) : (
                <h3 className="lead-title">{headlinesError || "O redator está no telefone com as fontes…"}</h3>
              )}
              <div className="lead-meta">
                <span>{lead ? `Fonte: ${lead.site}` : " "}</span>
                {headlines.length > 1 ? (
                  <div className="lead-controls">
                    <button onClick={() => go(-1)} aria-label="Manchete anterior">←</button>
                    <span>{current + 1} / {headlines.length}</span>
                    <button onClick={() => go(1)} aria-label="Próxima manchete">→</button>
                  </div>
                ) : (
                  headlinesError && (
                    <button className="btn btn-small" style={{ color: "#fff", borderColor: "#fff" }} onClick={loadHeadlines}>
                      Tentar de novo
                    </button>
                  )
                )}
              </div>
            </div>
            {headlines.length > 1 && (
              <div className="lead-progress">
                {headlines.map((h, i) => (
                  <button key={h.url} className={i === current ? "active" : ""} onClick={() => setCurrent(i)} aria-label={`Ir para manchete ${i + 1}`} />
                ))}
              </div>
            )}
          </article>

          {headlines.length > 1 && (
            <ul className="headline-list">
              {headlines
                .filter((_, i) => i !== current)
                .slice(0, 4)
                .map((h) => (
                  <li key={h.url}>
                    <span className="byline">{h.site}</span>
                    <a href={h.url} target="_blank" rel="noreferrer">{h.title}</a>
                  </li>
                ))}
            </ul>
          )}

          <hr className="rule-double" />

          <ChatDesk />
        </div>

        {/* Coluna direita */}
        <aside className="column column-right">
          <h2 className="column-head">
            Teletipo <small>{wire.length ? `${wire.length} despachos` : "conectando…"}</small>
          </h2>
          <div className="teletype">
            {wire.length > 0
              ? wire.slice(0, 15).map((n) => (
                  <div className="story" key={n.url}>
                    <a href={n.url} target="_blank" rel="noreferrer">{n.title}</a>
                    <span className="byline">{n.site}</span>
                  </div>
                ))
              : Array.from({ length: 6 }).map((_, i) => (
                  <div className="story" key={i}>
                    <span className="skeleton skeleton-line" style={{ width: "95%" }} />
                    <span className="skeleton skeleton-line" style={{ width: "70%" }} />
                    <span className="skeleton skeleton-line" style={{ width: "30%", height: "0.6em" }} />
                  </div>
                ))}
          </div>

          <div className="stack" style={{ marginTop: 16 }}>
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

          <figure className="quote-box" style={{ margin: 0 }}>
            <p className="kicker">Citação do dia</p>
            <blockquote>O jornalismo é imprimir o que alguém não quer ver impresso. Todo o resto é relações públicas.</blockquote>
            <cite className="byline">— Atribuída a George Orwell</cite>
          </figure>
        </aside>
      </main>

      <SiteFooter />
    </div>
  );
}
