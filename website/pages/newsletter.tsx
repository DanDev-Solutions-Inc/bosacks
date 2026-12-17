import { GetServerSideProps } from "next";
import { PortableText } from "@portabletext/react";

import { client } from "@client";
import ArticleGrid from "@components/article-grid";
import ArticleItem from "@components/article-item";
import Button from "@components/button";
import { components } from "@components/components";
import Seo from "@components/seo";
import { Article } from "@interfaces/sanity/Article";
import { Global } from "@interfaces/sanity/Global";
import { publishedDateDesc } from "@utils/constants";
import { getArticlesQuery } from "@utils/groq-helper";
import { getNewsletterJsonLd } from "@utils/seo-helper";
import { cachePage, getLayoutGlobal } from "@utils/server-helper";

interface NewsletterPageProps {
  articles: Article[];
  global: Global | null;
}

// The description is the same Sanity field the footer uses.
const Newsletter = ({ articles, global }: NewsletterPageProps) => (
  <>
    <Seo
      title="Heard on the Web Newsletter | BoSacks"
      description="Subscribe for free to Heard on the Web, the publishing industry newsletter from Bob “BoSacks” Sacks, since 1993."
      path="/newsletter"
      jsonLd={getNewsletterJsonLd()}
    />
    <section className="container">
      <h1 className="mb-4">BoSacks Newsletter: Heard on the Web</h1>
      <div className="max-w-[750px] text-[#333]">
        {global?.footerDescription && (
          <PortableText
            value={global.footerDescription}
            components={components}
          />
        )}
      </div>
      {global?.subscribeLink && (
        <Button text="Subscribe for Free" href={global.subscribeLink} />
      )}
      <h2 className="mb-6 mt-12 text-[22px] font-bold">Latest Articles</h2>
      <ArticleGrid>
        {articles.map((article) => (
          <ArticleItem key={article._id} article={article} />
        ))}
      </ArticleGrid>
    </section>
  </>
);

export default Newsletter;

export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  const [articles, global] = await Promise.all([
    client.fetch<Article[]>(...getArticlesQuery(publishedDateDesc, 0, 3)),
    getLayoutGlobal(),
  ]);
  cachePage(res);
  return { props: { articles, global } };
};
