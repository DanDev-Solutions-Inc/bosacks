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

export const getServerSideProps: GetServerSideProps = async (_context) => {
  const articles: Article[] = await client.fetch(
    ...getArticlesQuery(publishedDateDesc, 0, 13)
  );

  return {
    props: { articles },
  };
};

export default Home;
