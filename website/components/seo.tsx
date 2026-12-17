import Head from "next/head";
import { generateNextSeo, NextSeoProps } from "next-seo/pages";

import { absoluteUrl, defaultImage, siteName } from "@utils/seo-helper";

interface SeoProps {
  title: string;
  description: string;
  path: string;
  openGraph?: NextSeoProps["openGraph"];
  jsonLd?: object;
  noindex?: boolean;
}

const Seo = ({
  title,
  description,
  path,
  openGraph,
  jsonLd,
  noindex,
}: SeoProps) => {
  const url = absoluteUrl(path);

  return (
    <Head>
      {generateNextSeo({
        title,
        description,
        canonical: url,
        noindex,
        openGraph: {
          type: "website",
          siteName,
          locale: "en_US",
          title,
          description,
          images: [defaultImage],
          ...openGraph,
          url,
        },
        twitter: { cardType: "summary_large_image", site: "@BoSacks" },
        robotsProps: { maxSnippet: -1, maxImagePreview: "large" },
      })}
      <link
        key="rss"
        rel="alternate"
        type="application/rss+xml"
        title={siteName}
        href={absoluteUrl("/rss.xml")}
      />
      {jsonLd && (
        <script
          key="json-ld"
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            // Escape "<" so CMS content can't close the script tag.
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />
      )}
    </Head>
  );
};

export default Seo;
