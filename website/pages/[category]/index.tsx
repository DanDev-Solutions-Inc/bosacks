import { GetServerSideProps } from "next";
import Link from "next/link";

import { client } from "@client";
import ArticleGrid from "@components/article-grid";
import ArticleItem from "@components/article-item";
import Seo from "@components/seo";
import { Article } from "@interfaces/sanity/Article";
import { Category } from "@interfaces/sanity/Category";
import { publishedDateDesc } from "@utils/constants";
import {
  getArticlesQuery,
  getCategoryQuery,
  getCountQuery,
} from "@utils/groq-helper";
import { getCategoryJsonLd, getCategoryPath } from "@utils/seo-helper";
import { cachePage, getLayoutGlobal } from "@utils/server-helper";
import { formatCategory } from "@utils/string-helper";

const articlesPerPage = 24;

interface CategoryPageProps {
  articles: Article[];
  category: Category;
  page: number;
  pageCount: number;
  total: number;
}

// Unlike /articles, every page here is a plain link, so crawlers that don't run
// JavaScript can reach the whole archive.
const CategoryPage = ({
  articles,
  category,
  page,
  pageCount,
  total,
}: CategoryPageProps) => {
  const name = formatCategory(category.title);
  const slug = category.slug.current;
  const path = getCategoryPath(slug, page);
  const pageLabel = page > 1 ? `, Page ${page}` : "";

  return (
    <>
      <Seo
        title={`${name} Articles${pageLabel} | BoSacks`}
        description={`Browse all ${total} ${name} articles on publishing, printing and media from the BoSacks archive${
          page > 1 ? `. Page ${page} of ${pageCount}` : ""
        }.`}
        path={path}
        jsonLd={getCategoryJsonLd(name, path)}
      />
      <section className="container">
        <h1 className="mb-8">
          {name}
          {pageLabel}
        </h1>
        <ArticleGrid>
          {articles.map((article) => (
            <ArticleItem key={article._id} article={article} />
          ))}
        </ArticleGrid>
        {pageCount > 1 && (
          <nav
            aria-label="Pagination"
            className="mt-10 flex flex-wrap justify-center gap-2"
          >
            {Array.from({ length: pageCount }, (_, index) => index + 1).map(
              (number) => (
                <Link
                  key={number}
                  href={getCategoryPath(slug, number)}
                  aria-label={`Page ${number}`}
                  aria-current={number === page ? "page" : undefined}
                  className="flex h-10 min-w-10 items-center justify-center rounded border border-neutral-300 px-3 text-sm transition-colors duration-300 hover:border-primary hover:text-primary aria-[current=page]:border-primary aria-[current=page]:bg-primary aria-[current=page]:text-white"
                >
                  {number}
                </Link>
              )
            )}
          </nav>
        )}
      </section>
    </>
  );
};

export default CategoryPage;

export const getServerSideProps: GetServerSideProps = async ({
  params,
  query,
  res,
}) => {
  const page = Number(query.page ?? 1);
  if (!Number.isInteger(page) || page < 1) return { notFound: true };

  const [category, global] = await Promise.all([
    client.fetch<Category | null>(
      ...getCategoryQuery(params?.category as string)
    ),
    getLayoutGlobal(),
  ]);
  if (!category) return { notFound: true };

  const start = (page - 1) * articlesPerPage;
  const [articles, total] = await Promise.all([
    client.fetch<Article[]>(
      ...getArticlesQuery(
        publishedDateDesc,
        start,
        start + articlesPerPage,
        undefined,
        category.title
      )
    ),
    client.fetch<number>(
      ...getCountQuery("article", undefined, category.title)
    ),
  ]);
  if (!articles.length) return { notFound: true };

  cachePage(res);
  return {
    props: {
      // Some excerpts are very long, and the cards only show the start.
      articles: articles.map((article) => ({
        ...article,
        excerpt: article.excerpt?.slice(0, 200) ?? null,
      })),
      category,
      page,
      pageCount: Math.ceil(total / articlesPerPage),
      total,
      global,
    },
  };
};
