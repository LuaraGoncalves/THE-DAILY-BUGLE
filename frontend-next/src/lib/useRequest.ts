"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { errorMessage } from "./api/client";

interface Options {
  /** Recarrega automaticamente a cada N milissegundos. */
  refreshMs?: number;
  /** Quando false, não busca ao montar (útil para buscas sob demanda). */
  immediate?: boolean;
}

/** Estado padrão de uma requisição: dados, carregando, erro e uma função para recarregar. */
export function useRequest<T>(fetcher: () => Promise<T>, { refreshMs, immediate = true }: Options = {}) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(immediate);
  const [error, setError] = useState("");
  const fetcherRef = useRef(fetcher);

  useEffect(() => {
    fetcherRef.current = fetcher;
  });

  const reload = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const result = await fetcherRef.current();
      setData(result);
      return result;
    } catch (err) {
      setError(errorMessage(err));
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!immediate) return;
    reload(); // busca inicial ao montar o componente
    if (!refreshMs) return;
    const timer = setInterval(reload, refreshMs);
    return () => clearInterval(timer);
  }, [immediate, refreshMs, reload]);

  return { data, loading, error, reload, setData };
}
