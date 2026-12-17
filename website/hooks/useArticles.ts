import { useCallback, useEffect, useRef, useState } from "react";

import { client } from "@client";
import { Article } from "@interfaces/sanity/Article";
import { itemsPerPage, publishedDateDesc } from "@utils/constants";
import { getArticlesQuery, getCountQuery } from "@utils/groq-helper";

export interface ArticleFilters {
  search: string;
  category: string;
  order: string;
}

type Status = "idle" | "loading" | "loadingMore" | "error";

const searchDelay = 350;

const defaultFilters: ArticleFilters = {
  search: "",
  category: "",
  order: publishedDateDesc,
};

const isDefault = ({ search, category, order }: ArticleFilters) =>
  !search.trim() && !category && order === publishedDateDesc;

const useArticles = (initialArticles: Article[], initialTotal: number) => {
  const [filters, setFilters] = useState(defaultFilters);
  const [articles, setArticles] = useState(initialArticles);
  const [total, setTotal] = useState(initialTotal);
  const [status, setStatus] = useState<Status>("idle");
  // Whether the articles on screen are the default view's, and a number that
  // changes with each new set of results (not when more are loaded).
  const [shownDefault, setShownDefault] = useState(true);
  const [resultsKey, setResultsKey] = useState(0);

  // Only the newest request may update state, so a slow early response can't
  // overwrite the results of a later search.
  const latestRequest = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(
    () => () => {
      clearTimeout(timer.current);
      latestRequest.current++;
    },
    []
  );

  const load = useCallback(
    async (next: ArticleFilters, existing: Article[]) => {
      const request = ++latestRequest.current;
      const search = next.search.trim();
      const start = existing.length;
      setStatus(start ? "loadingMore" : "loading");

      try {
        const [items, count]: [Article[], number] = await Promise.all([
          client.fetch(
            ...getArticlesQuery(
              next.order,
              start,
              start + itemsPerPage,
              search,
              next.category
            )
          ),
          client.fetch(...getCountQuery("article", search, next.category)),
        ]);
        if (request !== latestRequest.current) return;

        setArticles([...existing, ...items]);
        if (!start) {
          setShownDefault(false);
          setResultsKey((key) => key + 1);
        }
        // An empty page means there is nothing left, whatever the count says.
        setTotal(items.length ? count : existing.length);
        setStatus("idle");
      } catch (e) {
        if (request !== latestRequest.current) return;
        console.error((e as Error).message);
        // A failed new search must not leave the previous results under it.
        if (!start) {
          setArticles([]);
          setShownDefault(false);
        }
        setStatus("error");
      }
    },
    []
  );

  const updateFilters = (changes: Partial<ArticleFilters>) => {
    const next = { ...filters, ...changes };
    clearTimeout(timer.current);
    latestRequest.current++;
    setFilters(next);

    if (isDefault(next)) {
      setArticles(initialArticles);
      setTotal(initialTotal);
      setShownDefault(true);
      setResultsKey((key) => key + 1);
      setStatus("idle");
      return;
    }

    // The current results stay on screen until the new ones arrive, so a quick
    // answer doesn't flash an empty grid.
    setStatus("loading");
    timer.current = setTimeout(
      () => load(next, []),
      changes.search === undefined ? 0 : searchDelay
    );
  };

  return {
    articles,
    filters,
    status,
    total,
    hasMore: status !== "loading" && articles.length < total,
    isDefaultView: isDefault(filters),
    shownDefault,
    resultsKey,
    updateFilters,
    clearFilters: () => updateFilters(defaultFilters),
    loadMore: () => load(filters, articles),
  };
};

export default useArticles;
