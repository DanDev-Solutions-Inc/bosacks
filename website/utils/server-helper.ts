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

// Call only when the page renders, so 404s and redirects aren't cached.
export const cachePage = (res: ServerResponse) =>
  res.setHeader(
    "Cache-Control",
    "public, s-maxage=60, stale-while-revalidate=600"
  );
