"use client";

import { useMemo, useState } from "react";
import { errorMessage, newsApi, type News } from "@/lib/api";
import { useRequest } from "@/lib/useRequest";
import { interleaveByTema, uniqueByTitle } from "./utils";

const PAGE_SIZE = 24;

/** Estado da timeline: carga completa, filtro por editoria, busca livre e paginação. */
export function useTimeline() {
  const feed = useRequest(async () => interleaveByTema(uniqueByTitle(await newsApi.all())));
  const [tema, setTemaState] = useState("todos");
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [search, setSearch] = useState<{ term: string; results: News[] } | null>(null);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState("");

  const items = useMemo(() => {
    if (search) return search.results;
    const all = feed.data ?? [];
    return tema === "todos" ? all : all.filter((n) => n.tema === tema);
  }, [feed.data, tema, search]);

  const setTema = (next: string) => {
    setSearch(null);
    setTemaState(next);
    setVisible(PAGE_SIZE);
  };

  const runSearch = async (term: string) => {
    setSearching(true);
    setSearchError("");
    try {
      setSearch({ term, results: uniqueByTitle(await newsApi.search(term)) });
      setVisible(PAGE_SIZE);
    } catch (err) {
      setSearchError(errorMessage(err));
    } finally {
      setSearching(false);
    }
  };

  return {
    tema,
    setTema,
    search,
    runSearch,
    clearSearch: () => setSearch(null),
    shown: items.slice(0, visible),
    remaining: Math.max(items.length - visible, 0),
    showMore: () => setVisible((v) => v + PAGE_SIZE),
    loading: feed.loading || searching,
    error: searchError || feed.error,
    retry: feed.reload,
  };
}
