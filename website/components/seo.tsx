import Head from "next/head";
import { generateNextSeo, NextSeoProps } from "next-seo/pages";

import { absoluteUrl, defaultImage, siteName } from "@utils/seo-helper";

interface SeoProps {
  title: string;
  description: string;
  path: string;
  openGraph?: NextSeoProps["openGraph"];
  jsonLd?: object;
}

const Seo = ({ title, description, path, openGraph, jsonLd }: SeoProps) => {
  const url = absoluteUrl(path);

  return (
    <Head>
      {generateNextSeo({
        title,
        description,
        canonical: url,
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
