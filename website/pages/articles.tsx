import { GetServerSideProps, NextPage } from "next";
import Link from "next/link";
import InfiniteScroll from "react-infinite-scroll-component";

import { client } from "@client";
import { Article } from "@interfaces/sanity/Article";
import ArticleGrid, {
  ArticleSkeletons,
  articleGridClass,
} from "@components/article-grid";
import ArticleItem from "@components/article-item";
import Button from "@components/button";
import FeaturedArticle from "@components/featured-article";
import Filters from "@components/filters";
import Seo from "@components/seo";
import { scrollToTop } from "@components/site-motion";
import {
  getArticlesQuery,
  getCountQuery,
  getItemsQuery,
} from "@utils/groq-helper";
import { publishedDateDesc, itemsPerPage } from "@utils/constants";
import { cachePage, getLayoutGlobal } from "@utils/server-helper";
import { getCategoryPath } from "@utils/seo-helper";
import { formatCategory } from "@utils/string-helper";
import { Category } from "@interfaces/sanity/Category";
import { ArticlesPageProps } from "@interfaces/ArticlesPageProps";
import useArticles from "../hooks/useArticles";

const Articles: NextPage<ArticlesPageProps> = ({
  articles: initialArticles,
  categories,
  totalArticles,
}: ArticlesPageProps) => {
  const {
    articles,
    filters,
    status,
    total,
    hasMore,
    isDefaultView,
    updateFilters,
    clearFilters,
    loadMore,
  } = useArticles(initialArticles, totalArticles);

  const isLoading = status === "loading";
  const isEmpty = status === "idle" && articles.length === 0;
  // The default view already shows the newest article as the featured one.
  const listedArticles = isDefaultView ? articles.slice(1) : articles;

  const getStatusMessage = () => {
    if (isLoading) return "Searching articles…";
    if (status === "error" || isEmpty) return "";
    return `${total} ${total === 1 ? "article" : "articles"}`;
  };

  return (
    <>
      <Seo
        title="Articles | BoSacks"
        description="Browse and search the BoSacks archive of articles and commentary on magazines, newspapers, printing, advertising and digital media."
        path="/articles"
      />
      <h1 className="sr-only">BoSacks Articles</h1>
      {isDefaultView && initialArticles[0] && (
        <FeaturedArticle article={initialArticles[0]} />
      )}
      <section className="container" aria-busy={isLoading}>
        <Filters
          filters={filters}
          categories={categories}
          isLoading={isLoading}
          canClear={!isDefaultView || filters.search !== ""}
          onChange={updateFilters}
          onClear={clearFilters}
        />
        <nav
          aria-label="Categories"
          className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-primary"
        >
          {categories.map((category) => (
            <Link
              key={category._id}
              href={getCategoryPath(category.slug.current)}
              className="text-link"
            >
              All {formatCategory(category.title)} articles
            </Link>
          ))}
        </nav>
        <p className="my-6 min-h-5 text-sm text-neutral-600" role="status">
          <span key={getStatusMessage()} className="fade-in inline-block">
            {getStatusMessage()}
          </span>
        </p>

        {isLoading && (
          <ArticleGrid>
            <ArticleSkeletons count={6} />
          </ArticleGrid>
        )}

        {isEmpty && (
          <div className="flex flex-col items-center gap-4 py-16 text-center">
            <h2 className="text-[22px] font-bold">No articles found</h2>
            <p className="mb-0 text-sm text-neutral-600">
              Try a different title or remove some filters.
            </p>
            <Button text="Clear filters" onClick={clearFilters} />
          </div>
        )}

        {articles.length > 0 && (
          <InfiniteScroll
            dataLength={articles.length}
            next={loadMore}
            hasMore={hasMore && status !== "error"}
            scrollThreshold="800px"
            loader={<ArticleSkeletons count={3} />}
            className={articleGridClass}
          >
            {listedArticles.map((article) => (
              <ArticleItem key={article._id} article={article} />
            ))}
          </InfiniteScroll>
        )}

        {status === "error" && (
          <div
            className="flex flex-col items-center gap-4 py-16 text-center"
            role="alert"
          >
            <h2 className="text-[22px] font-bold">
              We couldn&apos;t load the articles
            </h2>
            <p className="mb-0 text-sm text-neutral-600">
              Check your connection and try again.
            </p>
            <Button text="Try again" onClick={loadMore} />
          </div>
        )}

        {status === "idle" && !hasMore && articles.length > itemsPerPage && (
          <div className="mt-10 flex justify-center">
            <Button
              text="Back to top"
              variant="secondary"
              onClick={scrollToTop}
            />
          </div>
        )}
      </section>
    </>
  );
};

export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  const [categories, totalArticles, articles, global] = await Promise.all([
    client.fetch<Category[]>(...getItemsQuery("category")),
    client.fetch<number>(...getCountQuery("article")),
    client.fetch<Article[]>(
      ...getArticlesQuery(publishedDateDesc, 0, itemsPerPage)
    ),
    getLayoutGlobal(),
  ]);
  cachePage(res);

  return {
    props: { articles, categories, totalArticles, global },
  };
};

export default Articles;
