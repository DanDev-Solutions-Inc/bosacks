import type { ServerResponse } from "http";

import { client } from "@client";
import { Global } from "@interfaces/sanity/Global";
import { getLayoutQuery } from "./groq-helper";

// Every page returns this as its `global` prop so the navbar and footer links
// are in the HTML. If it fails, useGlobal retries in the browser.
export const getLayoutGlobal = (): Promise<Global | null> =>
  client.fetch<Global | null>(...getLayoutQuery()).catch((e) => {
    console.error("Could not load site settings:", e.message);
    return null;
  });

// Seconds a page built with getStaticProps is served before the next visit
// rebuilds it in the background. If Sanity fails during a rebuild, the last
// good page keeps showing. Publishing in Sanity also rebuilds the pages it
// affects straight away, through the webhook in pages/api/revalidate.ts.
export const revalidate = {
  // Pages that list the newest articles.
  listing: 600,
  // Articles and pages that rarely change. Crawlers revisit the same old
  // articles many times a day, so a short time here means a rebuild on almost
  // every crawl. Edits still show straight away through the webhook.
  page: 86400,
};

// For category pages, which stay server-rendered because they read ?page=.
// Call only when the page renders, so 404s and redirects aren't cached.
export const cachePage = (res: ServerResponse) =>
  res.setHeader(
    "Cache-Control",
    `public, s-maxage=${revalidate.listing}, stale-while-revalidate=86400`
  );
