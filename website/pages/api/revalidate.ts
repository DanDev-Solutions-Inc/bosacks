import type { NextApiRequest, NextApiResponse } from "next";
import { isValidSignature, SIGNATURE_HEADER_NAME } from "@sanity/webhook";

// Rebuilds pages right after something is published in Sanity, so the long
// revalidate times in utils/server-helper.ts don't delay new articles.
//
// Set up in Sanity (manage > API > Webhooks): URL https://www.bosacks.com/api/revalidate,
// dataset production, trigger on create, update and delete, method POST,
// projection {_type, "slug": slug.current, "categorySlug": category->slug.current},
// and a secret that matches SANITY_REVALIDATE_SECRET in Vercel.

// Pages built with getStaticProps that show articles or site settings. Each
// rebuild costs a few Sanity requests, so this list stays short.
const sitePages = [
  "/",
  "/articles",
  "/newsletter",
  "/biography",
  "/advertise",
  "/publishing-links",
];

const cdnSettleMs = 5000;

interface WebhookBody {
  _type?: string;
  slug?: string | null;
  categorySlug?: string | null;
}

// The signature covers the raw body, so Next.js must not parse it first.
export const config = { api: { bodyParser: false } };

const readBody = async (req: NextApiRequest) => {
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === "string" ? Buffer.from(chunk) : chunk);
  }
  return Buffer.concat(chunks).toString("utf8");
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ message: "Method not allowed" });
  }

  const secret = process.env.SANITY_REVALIDATE_SECRET;
  if (!secret) {
    return res.status(500).json({ message: "Revalidation is not set up" });
  }

  const body = await readBody(req);
  const signature = req.headers[SIGNATURE_HEADER_NAME];
  if (
    typeof signature !== "string" ||
    !(await isValidSignature(body, signature, secret))
  ) {
    return res.status(401).json({ message: "Invalid signature" });
  }

  let payload: WebhookBody;
  try {
    payload = JSON.parse(body);
  } catch {
    return res.status(400).json({ message: "Invalid body" });
  }

  const paths = [...sitePages];
  if (payload._type === "article" && payload.slug && payload.categorySlug) {
    paths.push(
      `/${payload.categorySlug}/${encodeURIComponent(payload.slug)}`
    );
  }

  // Pages read through Sanity's API CDN, which drops its cached copy shortly
  // after a publish. Waiting a moment keeps the rebuild from reading the old
  // version.
  await new Promise((resolve) => setTimeout(resolve, cdnSettleMs));

  // A deleted or moved article has no page to rebuild, so one failure
  // shouldn't stop the others.
  const results = await Promise.allSettled(
    paths.map((path) => res.revalidate(path))
  );
  const failed = paths.filter((_, i) => results[i].status === "rejected");
  if (failed.length) console.warn("Could not revalidate:", failed);

  return res.json({ revalidated: paths.length - failed.length, failed });
}
