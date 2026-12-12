import Link from "next/link";

import { ArticleItemProps } from "@interfaces/ArticleItemProps";
import { dateHelper } from "@utils/date-helper";
import { getArticlePath } from "@utils/seo-helper";
import { snipDescription } from "@utils/string-helper";
import ArticleImage from "./article-image";
import { Arrow } from "./icons";

const ArticleItem = ({ article }: ArticleItemProps) => {
  return (
    <Link href={getArticlePath(article)} className="group flex flex-col">
      <ArticleImage article={article} />
      <h2 className="mt-4 text-[22px] font-bold leading-tight transition-colors group-hover:text-primary">
        {article.title}
      </h2>
      <p className="mb-0 mt-2 text-sm text-[#333]">
        {snipDescription(article.excerpt)}
      </p>
      <div className="mt-3 flex items-center justify-between text-xs text-primary">
        <time dateTime={article.publishedDate}>
          {dateHelper(article.publishedDate)}
        </time>
        <Arrow />
      </div>
    </Link>
  );
};

export default ArticleItem;
