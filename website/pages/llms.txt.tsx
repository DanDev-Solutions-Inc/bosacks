import { GetServerSideProps } from "next";

import { client } from "@client";
import { publishedDateDesc } from "@utils/constants";
import { getArticlesQuery } from "@utils/groq-helper";
import {
  absoluteUrl,
  getArticleDescription,
  getArticlePath,
  siteDescription,
  siteName,
} from "@utils/seo-helper";

const Llms = () => null;

export default Llms;

// https://llmstxt.org
export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  const articles: any[] = await client.fetch(
    ...getArticlesQuery(publishedDateDesc, 0, 50)
  );

  const recent = articles.map((article) => {
    const title = article.title.trim().replace(/[[\]]/g, "");
    return `- [${title}](${absoluteUrl(getArticlePath(article))}): ${
      article.publishedDate
    }. ${getArticleDescription(article)}`;
  });

  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  res.setHeader(
    "Cache-Control",
    "public, s-maxage=3600, stale-while-revalidate=86400"
  );
  res.write(`# ${siteName}

> ${siteDescription}

## Key pages

- [Biography](${absoluteUrl("/biography")}): Who BoSacks is, career history and awards
- [All articles](${absoluteUrl("/articles")}): Searchable article archive
- [Newsletter](${absoluteUrl("/newsletter")}): Heard on the Web, the free publishing industry newsletter
- [Publishing links](${absoluteUrl("/publishing-links")}): Publishing industry resources
- [Advertise](${absoluteUrl("/advertise")}): Advertising information
- [Sitemap](${absoluteUrl("/sitemap.xml")}): Every article URL
- [RSS feed](${absoluteUrl("/rss.xml")}): Latest 50 articles

## Recent articles

${recent.join("\n")}
`);
  res.end();

  return { props: {} };
};
