import { createClient } from "@sanity/client";

const isBrowser = typeof window !== "undefined";

// Sanity only accepts browser requests from origins on its CORS allowlist, which
// covers production but not other local ports or preview deployments. Those go
// through the /sanity rewrite in next.config.js instead.
const productionHosts = ["www.bosacks.com", "bosacks.com"];
const useProxy =
  isBrowser &&
  !productionHosts.includes(window.location.hostname);

export const client = createClient({
  projectId: process.env.SANITY_PROJECT_ID,
  dataset: process.env.SANITY_DATASET,
  apiVersion: "2022-01-12",
  // Browser queries (article search and filters) run on every visit, so they
  // use Sanity's API CDN, which has its own, larger quota. Server queries run
  // only when a page is regenerated, and skip the CDN so a page rebuilt right
  // after a publish never picks up the old version.
  useCdn: isBrowser,
  ...(useProxy && {
    apiHost: `${window.location.origin}/sanity`,
    useProjectHostname: false,
  }),
});
