"use client";

import { useEffect, useState } from "react";
import { newsApi, type News } from "@/lib/api";
import { useRequest } from "@/lib/useRequest";
import { uniqueByTitle } from "./utils";

const THREE_MINUTES = 3 * 60_000;
const TEN_MINUTES = 10 * 60_000;

export function useHeadlines() {
  return useRequest(() => newsApi.headlines("geral"));
}

/** Teletipo: atualiza a cada 3 minutos e acumula os despachos sem repetir títulos. */
export function useWire(limit = 40) {
  const { data } = useRequest(() => newsApi.wire("urgente"), { refreshMs: THREE_MINUTES });
  const [wire, setWire] = useState<News[]>([]);

  useEffect(() => {
    // Acumula cada nova leva de notícias sobre as anteriores
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (data) setWire((prev) => uniqueByTitle([...data, ...prev]).slice(0, limit));
  }, [data, limit]);

  return wire;
}

export interface Indicators {
  temp?: string;
  sky?: string;
  usd?: string;
  eur?: string;
}

const WEATHER_LABELS: [number, string][] = [
  [0, "Céu limpo"],
  [3, "Parcialmente nublado"],
  [48, "Neblina"],
  [67, "Chuva"],
  [77, "Neve"],
  [82, "Pancadas de chuva"],
  [99, "Tempestade"],
];

const brl = (value: string) => `R$ ${parseFloat(value).toFixed(2).replace(".", ",")}`;

async function fetchIndicators(): Promise<Indicators> {
  const [weather, rates] = await Promise.allSettled([
    fetch("https://api.open-meteo.com/v1/forecast?latitude=-23.55&longitude=-46.63&current_weather=true").then((r) => r.json()),
    fetch("https://economia.awesomeapi.com.br/json/last/USD-BRL,EUR-BRL").then((r) => r.json()),
  ]);
  const result: Indicators = {};
  if (weather.status === "fulfilled" && weather.value?.current_weather) {
    const { temperature, weathercode } = weather.value.current_weather;
    result.temp = `${Math.round(temperature)}°C`;
    result.sky = WEATHER_LABELS.find(([max]) => weathercode <= max)?.[1];
  }
  if (rates.status === "fulfilled") {
    if (rates.value?.USDBRL) result.usd = brl(rates.value.USDBRL.bid);
    if (rates.value?.EURBRL) result.eur = brl(rates.value.EURBRL.bid);
  }
  return result;
}

/** Clima de São Paulo e câmbio, direto de APIs públicas (atualiza a cada 10 minutos). */
export function useIndicators() {
  return useRequest(fetchIndicators, { refreshMs: TEN_MINUTES }).data ?? {};
}
