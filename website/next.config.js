/** @type {import('next').NextConfig} */

const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "cdn.sanity.io" },
      { protocol: "https", hostname: "bosacks.vercel.app" },
    ],
  },
  // Read-only access to public queries through Sanity's API CDN, used by
  // client.tsx in the browser.
  async rewrites() {
    const query = `data/query/${process.env.SANITY_DATASET}`;
    return [
      {
        source: `/sanity/:version/${query}`,
        destination: `https://${process.env.SANITY_PROJECT_ID}.apicdn.sanity.io/:version/${query}`,
      },
    ];
  },
  env: {
    SANITY_PROJECT_ID: process.env.SANITY_PROJECT_ID,
    SANITY_DATASET: process.env.SANITY_DATASET,
  },
};

module.exports = { ...nextConfig };
