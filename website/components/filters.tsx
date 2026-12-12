import { FiltersProps } from "@interfaces/FiltersProps";
import { publishedDateAsc, publishedDateDesc } from "@utils/constants";
import { formatCategory } from "@utils/string-helper";
import Button from "./button";
import { SearchIcon, Spinner } from "./icons";

const labelClass = "mb-2 block text-xs font-bold uppercase";
// 16px text on mobile stops iOS from zooming in on focus.
const fieldClass =
  "h-10 w-full rounded border border-neutral-300 bg-white px-3 text-base text-black outline-none transition-colors focus:border-primary focus:ring-1 focus:ring-primary md:text-sm";

const Filters = ({
  filters,
  categories,
  isLoading,
  canClear,
  onChange,
  onClear,
}: FiltersProps) => {
  return (
    <form
      role="search"
      className="grid items-end gap-4 sm:grid-cols-2 md:grid-cols-[2fr_1fr_1fr_auto] md:gap-6"
      onSubmit={(e) => e.preventDefault()}
    >
      <div>
        <label htmlFor="article-search" className={labelClass}>
          Search
        </label>
        <div className="relative">
          <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-neutral-500">
            {isLoading ? <Spinner /> : <SearchIcon />}
          </span>
          <input
            id="article-search"
            type="search"
            className={`${fieldClass} pl-10`}
            onChange={(e) => onChange({ search: e.target.value })}
            value={filters.search}
            placeholder="Search by title"
            autoComplete="off"
          />
        </div>
      </div>
      <div>
        <label htmlFor="article-sort" className={labelClass}>
          Sort by
        </label>
        <select
          id="article-sort"
          className={fieldClass}
          onChange={(e) => onChange({ order: e.target.value })}
          value={filters.order}
        >
          <option value={publishedDateDesc}>Newest first</option>
          <option value={publishedDateAsc}>Oldest first</option>
        </select>
      </div>
      <div>
        <label htmlFor="article-category" className={labelClass}>
          Category
        </label>
        <select
          id="article-category"
          className={fieldClass}
          onChange={(e) => onChange({ category: e.target.value })}
          value={filters.category}
        >
          <option value="">All categories</option>
          {categories?.map((category) => (
            <option key={category._id} value={category.title}>
              {formatCategory(category.title)}
            </option>
          ))}
        </select>
      </div>
      <Button
        text="Clear"
        variant="secondary"
        onClick={onClear}
        disabled={!canClear}
        className="disabled:opacity-50"
      />
    </form>
  );
};

export default Filters;
