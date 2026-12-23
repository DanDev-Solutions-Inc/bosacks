import Link from "next/link";

import { FeaturedArticleProps } from "@interfaces/FeaturedArticleProps";
import { dateHelper } from "@utils/date-helper";
import { getArticlePath } from "@utils/seo-helper";
import { snipDescription } from "@utils/string-helper";
import ArticleImage from "./article-image";
import Button from "./button";

const FeaturedArticle = ({ article }: FeaturedArticleProps) => {
  const path = getArticlePath(article);

  return (
    <section
      className="container mb-10 grid gap-6 md:mb-12 md:grid-cols-[2fr_3fr]"
      data-reveal
      data-track-area="featured article"
    >
      <Link href={path} className="group">
        <ArticleImage article={article} priority />
      </Link>
      <div className="flex flex-col items-start justify-center gap-4">
        <time
          dateTime={article.publishedDate}
          className="text-xs font-medium text-primary"
        >
          {dateHelper(article.publishedDate)}
        </time>
        <Link href={path} className="transition-colors hover:text-primary">
          <h2 className="text-[22px] font-bold leading-tight md:text-[28px]">
            {article.title}
          </h2>
        </Link>
        <p className="mb-0 text-sm text-[#333]">
          {snipDescription(article.excerpt)}
        </p>
        <Button text="Read More" href={path} />
      </div>
    </section>
  );
};

export default FeaturedArticle;
