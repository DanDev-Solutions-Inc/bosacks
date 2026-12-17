import { GetServerSideProps, NextPage } from "next";
import Seo from "@components/seo";

import { HomePageProps } from "@interfaces/HomePageProps";
import { client } from "@client";
import { Article } from "@interfaces/sanity/Article";
import ArticleGrid from "@components/article-grid";
import Button from "@components/button";
import FeaturedArticle from "@components/featured-article";
import ArticleItem from "@components/article-item";
import { getArticlesQuery } from "@utils/groq-helper";
import { getHomeJsonLd, siteDescription } from "@utils/seo-helper";
import { cachePage, getLayoutGlobal } from "@utils/server-helper";
import { publishedDateDesc } from "@utils/constants";

const Home: NextPage<HomePageProps> = ({ articles }: HomePageProps) => {
  return (
    <>
      <Seo
        title="BoSacks | Publishing and Media Industry Commentary"
        description={siteDescription}
        path="/"
        jsonLd={getHomeJsonLd()}
      />
      <h1 className="sr-only">
        BoSacks: Publishing and Media Industry Commentary
      </h1>
      <FeaturedArticle article={articles[0]} />
      <section className="container">
        <ArticleGrid>
          {articles?.slice(1).map((article) => (
            <ArticleItem key={article._id} article={article} />
          ))}
        </ArticleGrid>
        <div className="mt-10 flex justify-center">
          <Button text="Browse All Articles" href="/articles" />
        </div>
      </section>
    </>
  );
};

export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  const [articles, global] = await Promise.all([
    client.fetch<Article[]>(...getArticlesQuery(publishedDateDesc, 0, 13)),
    getLayoutGlobal(),
  ]);
  cachePage(res);

  return {
    props: { articles, global },
  };
};

export default Home;
