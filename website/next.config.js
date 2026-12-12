/** @type {import('next').NextConfig} */

const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "cdn.sanity.io" },
      { protocol: "https", hostname: "bosacks.vercel.app" },
    ],
  },
  // Read-only access to public queries, used by client.tsx.
  async rewrites() {
    const query = `data/query/${process.env.SANITY_DATASET}`;
    return [
      {
        source: `/sanity/:version/${query}`,
        destination: `https://${process.env.SANITY_PROJECT_ID}.api.sanity.io/:version/${query}`,
      },
    ];
  },
  env: {
    SANITY_PROJECT_ID: process.env.SANITY_PROJECT_ID,
    SANITY_DATASET: process.env.SANITY_DATASET,
  },
};

module.exports = { ...nextConfig };
