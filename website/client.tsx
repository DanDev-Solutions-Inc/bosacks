import { createClient } from "@sanity/client";

// Sanity only accepts browser requests from origins on its CORS allowlist, which
// covers production but not other local ports or preview deployments. Those go
// through the /sanity rewrite in next.config.js instead.
const productionHosts = ["www.bosacks.com", "bosacks.com"];
const useProxy =
  typeof window !== "undefined" &&
  !productionHosts.includes(window.location.hostname);

export const client = createClient({
  projectId: process.env.SANITY_PROJECT_ID,
  dataset: process.env.SANITY_DATASET,
  apiVersion: "2022-01-12",
  // Every query goes through Sanity's API CDN, which has its own quota, four
  // times the size of the API request quota. Crawlers rebuild hundreds of
  // article pages a day, and those rebuilds alone used much of the API quota.
  // pages/api/revalidate.ts waits for the CDN to drop its copy after a publish.
  useCdn: true,
  ...(useProxy && {
    apiHost: `${window.location.origin}/sanity`,
    useProjectHostname: false,
  }),
});
