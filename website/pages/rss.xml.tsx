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
  siteUrl,
} from "@utils/seo-helper";
import { escapeXml } from "@utils/string-helper";

const Rss = () => null;

export default Rss;

export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  const articles: any[] = await client.fetch(
    ...getArticlesQuery(publishedDateDesc, 0, 50)
  );

  const items = articles.map((article) => {
    const url = escapeXml(absoluteUrl(getArticlePath(article)));
    return `<item>
<title>${escapeXml(article.title.trim())}</title>
<link>${url}</link>
<guid>${url}</guid>
<pubDate>${new Date(article.publishedDate).toUTCString()}</pubDate>
<description>${escapeXml(getArticleDescription(article))}</description>
</item>`;
  });

  res.setHeader("Content-Type", "application/rss+xml; charset=utf-8");
  res.setHeader(
    "Cache-Control",
    "public, s-maxage=3600, stale-while-revalidate=86400"
  );
  res.write(`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>${escapeXml(siteName)}</title>
<link>${siteUrl}</link>
<description>${escapeXml(siteDescription)}</description>
<language>en-us</language>
<atom:link href="${absoluteUrl(
    "/rss.xml"
  )}" rel="self" type="application/rss+xml"/>
${items.join("\n")}
</channel>
</rss>
`);
  res.end();

  return { props: {} };
};
