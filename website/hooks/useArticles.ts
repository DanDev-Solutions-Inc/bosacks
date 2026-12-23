import { useRouter } from "next/router";
import { useCallback, useEffect, useRef, useState } from "react";

import { client } from "@client";
import { Article } from "@interfaces/sanity/Article";
import { Category } from "@interfaces/sanity/Category";
import { trackEvent } from "@utils/analytics-helper";
import {
  itemsPerPage,
  publishedDateAsc,
  publishedDateDesc,
} from "@utils/constants";
import { getArticlesQuery, getCountQuery } from "@utils/groq-helper";

export interface ArticleFilters {
  search: string;
  category: string;
  order: string;
}

type Status = "idle" | "loading" | "loadingMore" | "error";

const searchDelay = 350;
// How long results must stand before a search is reported, so a pause halfway
// through a word doesn't count as one.
const searchReportDelay = 1500;

const defaultFilters: ArticleFilters = {
  search: "",
  category: "",
  order: publishedDateDesc,
};

const isDefault = ({ search, category, order }: ArticleFilters) =>
  !search.trim() && !category && order === publishedDateDesc;

const sameFilters = (a: ArticleFilters, b: ArticleFilters) =>
  a.search.trim() === b.search.trim() &&
  a.category === b.category &&
  a.order === b.order;

// The filters live in the address (?q=…&category=…&sort=oldest), so a
// filtered list can be shared, bookmarked and restored with the back button.
// The category is its slug there and its title here.
const readUrl = (search: string, categories: Category[]): ArticleFilters => {
  const params = new URLSearchParams(search);
  const slug = params.get("category");
  return {
    search: params.get("q") ?? "",
    category:
      categories.find((category) => category.slug.current === slug)?.title ??
      "",
    order:
      params.get("sort") === "oldest" ? publishedDateAsc : publishedDateDesc,
  };
};

const urlFor = (
  pathname: string,
  { search, category, order }: ArticleFilters,
  categories: Category[]
) => {
  const params = new URLSearchParams();
  if (search.trim()) params.set("q", search.trim());
  const slug = categories.find(({ title }) => title === category)?.slug.current;
  if (slug) params.set("category", slug);
  if (order === publishedDateAsc) params.set("sort", "oldest");
  const query = params.toString();
  return query ? `${pathname}?${query}` : pathname;
};

const useArticles = (
  initialArticles: Article[],
  initialTotal: number,
  categories: Category[]
) => {
  const router = useRouter();
  const [filters, setFilters] = useState(defaultFilters);
  // The filters the results are for, read by the URL listeners.
  const current = useRef(defaultFilters);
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

  // A typed search that has not been reported yet, and its result count.
  const typed = useRef(false);
  const searchResults = useRef<number | null>(null);
  const reportTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Sends how many results a search found, never what was typed.
  const reportSearch = useCallback(() => {
    clearTimeout(reportTimer.current);
    if (searchResults.current === null) return;
    trackEvent("Article Search", { results: searchResults.current });
    searchResults.current = null;
    typed.current = false;
  }, []);

  useEffect(
    () => () => {
      clearTimeout(timer.current);
      latestRequest.current++;
      // Opening a result right away still counts as a search.
      reportSearch();
    },
    [reportSearch]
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
        if (!start && typed.current) {
          searchResults.current = count;
          reportTimer.current = setTimeout(reportSearch, searchReportDelay);
        }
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
    [reportSearch]
  );

  // Shallow routing keeps the page's server data, and the URL only changes
  // after the search pauses, so typing doesn't fight the address bar. Typing
  // replaces the entry; a category, sort or clear adds one for the back button.
  const writeUrl = useCallback(
    (next: ArticleFilters, mode: "push" | "replace") => {
      const url = urlFor(router.pathname, next, categories);
      if (url === router.asPath) return;
      router[mode](url, undefined, { shallow: true, scroll: false });
    },
    [router, categories]
  );

  const apply = useCallback(
    (next: ArticleFilters, delay: number, onSettle?: () => void) => {
      clearTimeout(timer.current);
      clearTimeout(reportTimer.current);
      searchResults.current = null;
      latestRequest.current++;
      current.current = next;
      setFilters(next);

      if (isDefault(next)) {
        setArticles(initialArticles);
        setTotal(initialTotal);
        setShownDefault(true);
        setResultsKey((key) => key + 1);
        setStatus("idle");
        onSettle?.();
        return;
      }

      // The current results stay on screen until the new ones arrive, so a
      // quick answer doesn't flash an empty grid.
      setStatus("loading");
      timer.current = setTimeout(() => {
        onSettle?.();
        load(next, []);
      }, delay);
    },
    [initialArticles, initialTotal, load]
  );

  // A shared link, a reload, or back and forward between filtered views.
  useEffect(() => {
    if (!router.isReady) return;
    const sync = () => {
      const fromUrl = readUrl(window.location.search, categories);
      if (sameFilters(fromUrl, current.current)) return;
      typed.current = false;
      apply(fromUrl, 0);
    };
    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, [router.isReady, categories, apply]);

  const updateFilters = (changes: Partial<ArticleFilters>) => {
    const next = { ...filters, ...changes };
    const typing = changes.search !== undefined && Object.keys(changes).length === 1;
    if (changes.search !== undefined) typed.current = !!next.search.trim();
    apply(next, typing ? searchDelay : 0, () =>
      writeUrl(next, typing ? "replace" : "push")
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
