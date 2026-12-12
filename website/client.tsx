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
  useCdn: false,
  ...(useProxy && {
    apiHost: `${window.location.origin}/sanity`,
    useProjectHostname: false,
  }),
});
