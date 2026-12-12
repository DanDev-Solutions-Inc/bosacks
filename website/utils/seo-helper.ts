import { toPlainText } from "@portabletext/react";

import { urlFor } from "./image-helper";

// Canonical origin. Never derive it from request headers: preview deployments
// and spoofed Host headers would leak into canonical URLs.
export const siteUrl = "https://www.bosacks.com";
export const siteName = "BoSacks";
export const siteDescription =
  "Commentary on publishing, printing and media from Bob “BoSacks” Sacks, a publishing industry veteran since 1972 and publisher of the Heard on the Web newsletter.";
export const defaultImage = {
  url: `${siteUrl}/assets/logo.png`,
  width: 1136,
  height: 422,
  alt: "BoSacks Media Intelligence: Heard on the Web",
};

const personId = `${siteUrl}/biography#person`;
const organizationId = `${siteUrl}/#organization`;
const websiteId = `${siteUrl}/#website`;

const maxDescriptionLength = 160;

export const absoluteUrl = (path: string) =>
  `${siteUrl}${path === "/" ? "" : path}`;

export const getArticlePath = (article: any) =>
  `/${article.categorySlug.current}/${article.slug.current}`;

export const getArticleDescription = (article: any) => {
  const text = (article.excerpt || toPlainText(article.body ?? []))
    .replace(/\s+/g, " ")
    .trim();
  if (text.length <= maxDescriptionLength) return text;
  return `${text.slice(0, maxDescriptionLength - 1).replace(/\s+\S*$/, "")}…`;
};

const person = {
  "@type": "Person",
  "@id": personId,
  name: "Bob Sacks",
  alternateName: "BoSacks",
  url: absoluteUrl("/biography"),
  sameAs: [
    "https://twitter.com/BoSacks",
    "https://www.linkedin.com/in/bo-sacks-789ab02/",
  ],
};

const organization = {
  "@type": "Organization",
  "@id": organizationId,
  name: siteName,
  url: siteUrl,
  logo: { "@type": "ImageObject", ...defaultImage, alt: undefined },
  founder: { "@id": personId },
};

const groupAuthors = ["BoSacks Readers", "Ad Age Editors"];

const getAuthor = (name?: string) => {
  if (!name || name === "Anonymous") return undefined;
  if (name === "Bob Sacks" || name === "BoSacks") return person;
  return {
    "@type": groupAuthors.includes(name) ? "Organization" : "Person",
    name,
  };
};

const graph = (...items: object[]) => ({
  "@context": "https://schema.org",
  "@graph": items,
});

export const getHomeJsonLd = () =>
  graph(
    {
      "@type": "WebSite",
      "@id": websiteId,
      name: siteName,
      url: siteUrl,
      description: siteDescription,
      inLanguage: "en-US",
      publisher: { "@id": organizationId },
    },
    organization,
    person
  );

export const getBiographyJsonLd = (image?: string) =>
  graph({
    "@type": "ProfilePage",
    url: absoluteUrl("/biography"),
    mainEntity: {
      ...person,
      image,
      jobTitle: "Publisher",
      award: ["Publishing Hall of Fame (2010)"],
    },
  });

export const getArticleJsonLd = (article: any) => {
  const url = absoluteUrl(getArticlePath(article));
  const title = article.title.trim();

  return graph(
    {
      "@type": "Article",
      "@id": `${url}#article`,
      mainEntityOfPage: url,
      headline: title,
      description: getArticleDescription(article),
      image: article.image
        ? urlFor(article.image).width(1200).height(630).url()
        : undefined,
      datePublished: article.publishedDate,
      dateModified: article._updatedAt,
      author: getAuthor(article.author),
      publisher: organization,
      isPartOf: {
        "@type": "WebSite",
        "@id": websiteId,
        name: siteName,
        url: siteUrl,
      },
      inLanguage: "en-US",
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { name: "Home", item: siteUrl },
        { name: "Articles", item: absoluteUrl("/articles") },
        { name: title, item: url },
      ].map((item, index) => ({
        "@type": "ListItem",
        position: index + 1,
        ...item,
      })),
    }
  );
};
