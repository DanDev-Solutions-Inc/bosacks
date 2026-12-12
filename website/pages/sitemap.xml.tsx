import { GetServerSideProps } from "next";

import { client } from "@client";
import { getSitemapQuery } from "@utils/groq-helper";
import { absoluteUrl, getArticlePath } from "@utils/seo-helper";

const Sitemap = () => null;

export default Sitemap;

const staticPaths = [
  "/",
  "/articles",
  "/biography",
  "/advertise",
  "/publishing-links",
];

const escapeXml = (value: string) =>
  value.replace(/[<>&'"]/g, (character) => `&#${character.charCodeAt(0)};`);

export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  const articles: any[] = await client.fetch(...getSitemapQuery());

  const urls = [
    ...staticPaths.map((path) => `<url><loc>${absoluteUrl(path)}</loc></url>`),
    ...articles.map(
      (article) =>
        `<url><loc>${escapeXml(
          absoluteUrl(encodeURI(getArticlePath(article)))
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
