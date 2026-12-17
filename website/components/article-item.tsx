import Link from "next/link";

import { ArticleItemProps } from "@interfaces/ArticleItemProps";
import { dateHelper } from "@utils/date-helper";
import { getArticlePath } from "@utils/seo-helper";
import { snipDescription } from "@utils/string-helper";
import ArticleImage from "./article-image";
import { Arrow } from "./icons";

const ArticleItem = ({ article }: ArticleItemProps) => {
  return (
    <Link
      href={getArticlePath(article)}
      className="group flex flex-col"
      data-reveal
    >
      <ArticleImage article={article} />
      <h2 className="mt-4 text-lg font-bold leading-tight transition-colors group-hover:text-primary">
        {article.title}
      </h2>
      <p className="mb-0 mt-2 text-sm text-[#333]">
        {snipDescription(article.excerpt)}
      </p>
      <div className="mt-3 flex items-center justify-between text-xs text-primary">
        <time dateTime={article.publishedDate}>
          {dateHelper(article.publishedDate)}
        </time>
        <span className="transition-transform duration-500 ease-out-expo group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
          <Arrow />
        </span>
      </div>
    </Link>
  );
};

export default ArticleItem;
