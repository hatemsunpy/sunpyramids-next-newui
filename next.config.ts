import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  skipTrailingSlashRedirect: true,
  async headers() {
    return [
      {
        source: "/lottie/:decorativeGif*.gif",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, stale-while-revalidate=604800",
          },
        ],
      },
    ];
  },
  async rewrites() {
    return [
      { source: "/sitemap-tours-:chunk.xml", destination: "/sitemap-tours/:chunk" },
    ];
  },
  images: {
    // Verified bug repair (get-img-props.js forces unoptimized=true when
    // config.unoptimized is true, disabling all custom loaders): use a global
    // custom loader backed by the existing /media/image service instead of
    // Vercel's billed /_next/image (prior deployment returned 402). Remote
    // hosts below are unchanged; no redirects/routes/cache flags modified.
    loader: "custom",
    loaderFile: "./lib/image-loader.ts",
    remotePatterns: [
      {
        protocol: "https",
        hostname: "sunpyramidtours.com",
      },
      {
        protocol: "https",
        hostname: "sunpyramidstours.com",
      },
      {
        protocol: "https",
        hostname: "new-sunpyramids-demo.vercel.app",
      },
      {
        protocol: "https",
        hostname: "pub-5ccb6ad334fb427684d7f3fa11a34197.r2.dev",
      },
    ],
  },
};

export default nextConfig;
