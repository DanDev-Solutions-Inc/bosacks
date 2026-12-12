import { CategoryPillProps } from "@interfaces/CategoryPillProps";
import { formatCategory } from "@utils/string-helper";

const CategoryPill = ({ category }: CategoryPillProps) => {
  return (
    <span className="absolute left-4 top-4 z-[10] rounded bg-primary px-2 py-1 text-xs font-medium text-white">
      {formatCategory(category)}
    </span>
  );
};

export default CategoryPill;
