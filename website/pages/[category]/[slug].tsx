import { GetStaticPaths, GetStaticProps } from "next";
import Image from "next/image";
import Link from "next/link";
import { PortableText } from "@portabletext/react";
import { dateHelper } from "@utils/date-helper";

import { client } from "@client";
import { getArticleQuery, getRelatedArticlesQuery } from "@utils/groq-helper";
import { getLayoutGlobal, revalidate } from "@utils/server-helper";
import { formatCategory } from "@utils/string-helper";
import {
  getCroppedDimensions,
  getImageLoader,
  urlFor,
} from "@utils/image-helper";
import { components } from "@components/components";
import ArticleGrid from "@components/article-grid";
import ArticleItem from "@components/article-item";
import Seo from "@components/seo";
import {
  getArticleDescription,
  getArticleJsonLd,
  getArticlePath,
  getArticleTitle,
  getCategoryPath,
  hasBody,
  isBoSacks,
} from "@utils/seo-helper";

const Article = ({ article, related }: any) => {
  const { author } = article;
  const category = formatCategory(article.category);
  const categoryPath = getCategoryPath(article.categorySlug.current);

  return (
    <>
      <Seo
        title={getArticleTitle(article)}
        noindex={!hasBody(article)}
        description={getArticleDescription(article)}
        path={getArticlePath(article)}
        jsonLd={getArticleJsonLd(article)}
        openGraph={{
          type: "article",
          title: article.title.trim(),
          article: {
            publishedTime: article.publishedDate,
            modifiedTime: article._updatedAt,
            authors: author ? [author] : undefined,
          },
          ...(article.image && {
            images: [
              {
                url: urlFor(article.image).width(1200).height(630).url(),
                width: 1200,
                height: 630,
                alt: article.title.trim(),
              },
            ],
          }),
        }}
      />
      <article className="mx-auto max-w-[800px] px-6">
        <h1 className="text-[22px] md:text-[28px] leading-tight font-bold mb-4">
          {article.title}
        </h1>
        <div className="flex flex-wrap gap-x-4 mb-4">
          {author && (
            <p className="text-[14px] text-primary">
              By{" "}
              {isBoSacks(author) ? (
                <Link href="/biography" rel="author" className="text-link">
                  {author}
                </Link>
              ) : (
                author
              )}
            </p>
          )}
          <p className="text-[14px] text-primary">
            <time dateTime={article.publishedDate}>
              {dateHelper(article.publishedDate)}
            </time>
          </p>
          <p className="text-[14px] text-primary">
            <Link href={categoryPath} className="text-link">
              {category}
            </Link>
          </p>
        </div>
        <div>
          {article.image?.asset && (
            <Image
              src={urlFor(article.image).url()}
              loader={getImageLoader(article.image)}
              alt={article.title}
              {...getCroppedDimensions(article.image)}
              sizes="(min-width: 800px) 752px, 100vw"
              priority
              className="mx-auto mb-6 rounded"
            />
          )}
        </div>
        <div className="article text-[#333]" data-track-area="article body">
          {article.body && (
            <PortableText value={article.body} components={components} />
          )}
        </div>
      </article>
      {related.length > 0 && (
        <section className="container mt-12" data-track-area="related articles">
          <h2 className="mb-6 text-[22px] font-bold">More from {category}</h2>
          <ArticleGrid>
            {related.map((item: any) => (
              <ArticleItem key={item._id} article={item} />
            ))}
          </ArticleGrid>
        </section>
      )}
    </>
  );
};

// Articles are built on their first visit, not at deploy time, and kept until
// they are republished or the revalidate time passes.
export const getStaticPaths: GetStaticPaths = async () => ({
  paths: [],
  fallback: "blocking",
});

export const getStaticProps: GetStaticProps = async (context) => {
  const { category, slug } = context.params as Record<string, string>;
  const [article, global] = await Promise.all([
    client.fetch(...getArticleQuery(slug)),
    getLayoutGlobal(),
  ]);

  if (!article?.categorySlug) {
    return { notFound: true, revalidate: revalidate.page };
  }

  if (category !== article.categorySlug.current) {
    return {
      redirect: { destination: getArticlePath(article), permanent: true },
      revalidate: revalidate.page,
    };
  }

  const { older, newest } = await client.fetch(
    ...getRelatedArticlesQuery(article)
  );
  const related = [
    ...older,
    ...newest.filter((item: any) => !older.some((o: any) => o._id === item._id)),
  ].slice(0, 3);

  return { props: { article, related, global }, revalidate: revalidate.page };
};

export default Article;
