import { GetServerSideProps } from "next";

import { client } from "@client";
import { Category } from "@interfaces/sanity/Category";
import { getItemsQuery, getSitemapQuery } from "@utils/groq-helper";
import {
  absoluteUrl,
  getArticlePath,
  getCategoryPath,
} from "@utils/seo-helper";
import { escapeXml } from "@utils/string-helper";

const Sitemap = () => null;

export default Sitemap;

const staticPaths = [
  "/",
  "/articles",
  "/biography",
  "/newsletter",
  "/advertise",
  "/publishing-links",
];

export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  const [articles, categories] = await Promise.all([
    client.fetch<any[]>(...getSitemapQuery()),
    client.fetch<Category[]>(...getItemsQuery("category")),
  ]);
  const paths = [
    ...staticPaths,
    ...categories.map((category) => getCategoryPath(category.slug.current)),
  ];

  const urls = [
    ...paths.map((path) => `<url><loc>${absoluteUrl(path)}</loc></url>`),
    ...articles.map(
      (article) =>
        `<url><loc>${escapeXml(
          absoluteUrl(getArticlePath(article))
        )}</loc><lastmod>${article._updatedAt}</lastmod></url>`
    ),
  ];

  res.setHeader("Content-Type", "application/xml; charset=utf-8");
  res.setHeader(
    "Cache-Control",
    "public, s-maxage=3600, stale-while-revalidate=86400"
  );
  res.write(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join(
      "\n"
    )}\n</urlset>\n`
  );
  res.end();

  return { props: {} };
};
