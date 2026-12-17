import { ArticleFilters } from "../hooks/useArticles";
import { Category } from "./sanity/Category";

export interface FiltersProps {
  filters: ArticleFilters;
  categories: Category[];
  isLoading: boolean;
  totalArticles: number;
  onChange: (changes: Partial<ArticleFilters>) => void;
}
