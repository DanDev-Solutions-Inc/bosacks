import { toPlainText } from "@portabletext/react";

import { urlFor } from "./image-helper";
import { formatCategory } from "./string-helper";

// Canonical origin. Never derive it from request headers: preview deployments
// and spoofed Host headers would leak into canonical URLs.
export const siteUrl = "https://www.bosacks.com";
export const siteName = "BoSacks";
export const siteDescription =
  "Publishing and media commentary from Bob “BoSacks” Sacks, an industry veteran since 1972 and publisher of Heard on the Web.";
// Share card for pages without their own image, at the 1.91:1 size social
// platforms expect.
export const defaultImage = {
  url: `${siteUrl}/assets/og-image.png`,
  width: 1200,
  height: 630,
  alt: "BoSacks: Publishing and Media Industry Commentary",
};
export const logoImage = {
  url: `${siteUrl}/assets/logo.png`,
  width: 1136,
  height: 422,
};

const personId = `${siteUrl}/biography#person`;
const organizationId = `${siteUrl}/#organization`;
const websiteId = `${siteUrl}/#website`;
const companyId = `${siteUrl}/#precision-media-group`;
const newsletterId = `${siteUrl}/newsletter#newsletter`;

const maxDescriptionLength = 160;

export const absoluteUrl = (path: string) =>
  `${siteUrl}${path === "/" ? "" : path}`;

export const getArticlePath = (article: any) =>
  `/${article.categorySlug.current}/${encodeURIComponent(
    article.slug.current
  )}`;

export const getCategoryPath = (slug: string, page = 1) =>
  `/${slug}${page > 1 ? `?page=${page}` : ""}`;

const maxTitleLength = 60;

// Most titles open with "BoSacks Speaks Out:", which pushes the topic past the
// point where search results cut titles off.
export const getArticleTitle = (article: any) => {
  const title = article.title.trim();
  const topic =
    title.replace(/^bosacks speaks out[\s:;-]*/i, "") ||
    title;
  const branded = `${topic} | ${siteName}`;
  return topic.includes(siteName) || branded.length > maxTitleLength
    ? topic
    : branded;
};

export const hasBody = (article: any) =>
  toPlainText(article.body ?? []).trim().length > 0;

export const isBoSacks = (author?: string) =>
  author === "Bob Sacks" || author === siteName;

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

const company = {
  "@type": "Organization",
  "@id": companyId,
  name: "Precision Media Group",
};

const newsletter = {
  "@type": "Periodical",
  "@id": newsletterId,
  name: "Heard on the Web: Media Intelligence",
  alternateName: "Heard on the Web",
  url: absoluteUrl("/newsletter"),
  description:
    "Daily email newsletter of publishing industry news and commentary.",
  inLanguage: "en-US",
  isAccessibleForFree: true,
  editor: { "@id": personId },
  publisher: { "@id": companyId },
};

const organization = {
  "@type": "Organization",
  "@id": organizationId,
  name: siteName,
  url: siteUrl,
  logo: { "@type": "ImageObject", ...logoImage },
  founder: { "@id": personId },
};

const groupAuthors = ["BoSacks Readers", "Ad Age Editors"];

const getAuthor = (name?: string) => {
  if (!name || name === "Anonymous") return undefined;
  if (isBoSacks(name)) return person;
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
    { ...person, worksFor: { "@id": companyId } },
    company,
    newsletter
  );

export const getNewsletterJsonLd = () =>
  graph(
    {
      "@type": "WebPage",
      url: absoluteUrl("/newsletter"),
      name: "Heard on the Web Newsletter",
      mainEntity: { "@id": newsletterId },
    },
    newsletter,
    company,
    person
  );

const breadcrumbs = (...items: { name: string; item: string }[]) => ({
  "@type": "BreadcrumbList",
  itemListElement: [{ name: "Home", item: siteUrl }, ...items].map(
    (item, index) => ({ "@type": "ListItem", position: index + 1, ...item })
  ),
});

export const getCategoryJsonLd = (name: string, path: string) =>
  graph(
    {
      "@type": "CollectionPage",
      url: absoluteUrl(path),
      name,
      isPartOf: { "@id": websiteId },
      inLanguage: "en-US",
    },
    breadcrumbs({ name, item: absoluteUrl(path) })
  );

export const getBiographyJsonLd = (image?: string) =>
  graph({
    "@type": "ProfilePage",
    url: absoluteUrl("/biography"),
    mainEntity: {
      ...person,
      image,
      jobTitle: "Publisher",
      worksFor: company,
      award: [
        "Publishing Hall of Fame (2010)",
        "Champion of Education Award, Graphic Communications Scholarship, Award and Career Advancement Foundation (2010)",
        "Lifetime Achievement Award, Niche Media (2023)",
      ],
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
    breadcrumbs(
      {
        name: formatCategory(article.category),
        item: absoluteUrl(getCategoryPath(article.categorySlug.current)),
      },
      { name: title, item: url }
    )
  );
};
