import Link from "next/link";
import { MouseEvent } from "react";

import { FiltersProps } from "@interfaces/FiltersProps";
import { trackEvent } from "@utils/analytics-helper";
import { publishedDateAsc, publishedDateDesc } from "@utils/constants";
import { getCategoryPath } from "@utils/seo-helper";
import { formatCategory } from "@utils/string-helper";
import { SearchIcon, Spinner } from "./icons";

const chipClass =
  "inline-flex h-9 items-center rounded-full border border-neutral-300 bg-white px-4 text-sm transition-colors duration-300 hover:border-primary hover:text-primary aria-[current=true]:border-primary aria-[current=true]:bg-primary aria-[current=true]:text-white";

const Filters = ({
  filters,
  categories,
  isLoading,
  totalArticles,
  onChange,
}: FiltersProps) => {
  const onCategoryChange = (title: string) => {
    trackEvent("Category Filter", {
      category: title ? formatCategory(title) : "All",
    });
    onChange({ category: title });
  };

  // The chips are real links to each category's page, so search engines and
  // modified clicks (new tab) still reach it. A plain click filters in place.
  const onCategoryClick = (event: MouseEvent, title: string) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    onCategoryChange(filters.category === title ? "" : title);
  };

  return (
    <form role="search" onSubmit={(e) => e.preventDefault()}>
      <label htmlFor="article-search" className="sr-only">
        Search articles
      </label>
      <div className="relative">
        <span className="pointer-events-none absolute inset-y-0 left-5 flex items-center text-primary">
          {isLoading ? <Spinner /> : <SearchIcon />}
        </span>
        {/* 16px text or larger stops iOS from zooming in on focus. */}
        <input
          id="article-search"
          type="search"
          enterKeyHint="search"
          className="h-14 w-full rounded-lg border border-neutral-300 bg-white pl-12 pr-14 text-base text-black shadow-sm outline-none transition-[border-color,box-shadow] duration-300 placeholder:text-neutral-400 hover:border-neutral-400 focus:border-primary focus:shadow-[0_0_0_4px_rgb(92_14_6/0.12)] md:text-lg"
          onChange={(e) => onChange({ search: e.target.value })}
          value={filters.search}
          placeholder={`Search ${totalArticles} articles by title`}
          autoComplete="off"
        />
        {filters.search && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => {
              onChange({ search: "" });
              document.getElementById("article-search")?.focus();
            }}
            className="fade-in absolute inset-y-0 right-3 my-auto flex h-9 w-9 items-center justify-center rounded-full text-neutral-500 transition-colors duration-300 hover:bg-neutral-100 hover:text-primary"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>
      <div className="mt-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <nav
          aria-label="Categories"
          className="flex flex-wrap gap-2"
          data-track-ignore
        >
          <button
            type="button"
            aria-current={filters.category === "" ? "true" : undefined}
            onClick={() => onCategoryChange("")}
            className={chipClass}
          >
            All
          </button>
          {categories.map((category) => (
            <Link
              key={category._id}
              href={getCategoryPath(category.slug.current)}
              aria-current={filters.category === category.title ? "true" : undefined}
              onClick={(event) => onCategoryClick(event, category.title)}
              className={chipClass}
            >
              {formatCategory(category.title)}
            </Link>
          ))}
        </nav>
        <label className="flex shrink-0 items-center gap-3 text-sm text-neutral-600">
          Sort
          <select
            className="h-9 rounded-full border border-neutral-300 bg-white pl-4 text-sm text-black outline-none transition-colors duration-300 hover:border-primary focus:border-primary"
            onChange={(e) => {
              trackEvent("Article Sort", {
                order: e.target.value === publishedDateAsc ? "oldest" : "newest",
              });
              onChange({ order: e.target.value });
            }}
            value={filters.order}
          >
            <option value={publishedDateDesc}>Newest first</option>
            <option value={publishedDateAsc}>Oldest first</option>
          </select>
        </label>
      </div>
    </form>
  );
};

export default Filters;
