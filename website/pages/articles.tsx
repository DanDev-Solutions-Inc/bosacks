import { GetServerSideProps, NextPage } from "next";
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
    shownDefault,
    resultsKey,
    updateFilters,
    clearFilters,
    loadMore,
  } = useArticles(initialArticles, totalArticles, categories);

  const isLoading = status === "loading";
  const isEmpty = status === "idle" && articles.length === 0;
  // The default view already shows the newest article as the featured one.
  const listedArticles = shownDefault ? articles.slice(1) : articles;

  const countText =
    status === "error" || isEmpty
      ? ""
      : `${total} ${total === 1 ? "article" : "articles"}`;
  const canClear = !isDefaultView || filters.search !== "";

  return (
    <>
      <Seo
        title="Articles | BoSacks"
        description="Browse and search the BoSacks archive of articles and commentary on magazines, newspapers, printing, advertising and digital media."
        path="/articles"
      />
      <h1 className="sr-only">BoSacks Articles</h1>
      {/* The search sits above the featured article, so it stays put while
          you type and the featured article folds away. */}
      <section className="container">
        <Filters
          filters={filters}
          categories={categories}
          isLoading={isLoading}
          totalArticles={totalArticles}
          onChange={updateFilters}
        />
        <div className="my-6 flex min-h-5 items-center gap-4 text-sm text-neutral-600">
          {/* Shows the previous count, dimmed, while a search runs. */}
          <p
            role="status"
            className={`mb-0 transition-opacity duration-300 ${
              isLoading ? "opacity-50 delay-200" : ""
            }`}
          >
            <span key={countText} className="fade-in inline-block">
              {countText}
            </span>
            {isLoading && <span className="sr-only">Searching articles…</span>}
          </p>
          {canClear && (
            <button
              type="button"
              onClick={clearFilters}
              className="text-link fade-in text-primary"
            >
              Clear filters
            </button>
          )}
        </div>
      </section>
      {initialArticles[0] && (
        <div
          className={`grid transition-[grid-template-rows,opacity] duration-500 ease-out-expo motion-reduce:transition-none ${
            isDefaultView ? "grid-rows-[1fr]" : "grid-rows-[0fr] opacity-0"
          }`}
          inert={!isDefaultView}
        >
          <div className="min-h-0 overflow-hidden">
            <FeaturedArticle article={initialArticles[0]} />
          </div>
        </div>
      )}
      <section className="container" aria-busy={isLoading}>
        {/* Placeholders only when there are no results to keep on screen. */}
        {isLoading && articles.length === 0 && (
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
          // Results being replaced dim, but only if the new ones take a moment.
          <div
            className={`transition-opacity duration-300 ${
              isLoading ? "pointer-events-none opacity-40 delay-200" : ""
            }`}
          >
            {/* A new key for each new set of results, so they rise in together. */}
            <InfiniteScroll
              key={resultsKey}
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
          </div>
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
