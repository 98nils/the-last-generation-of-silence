import type { NextConfig } from "next";

/**
 * Static export for GitHub Pages.
 *
 * The site is served from a sub-path (https://<user>.github.io/the-last-generation-of-silence/).
 * The deploy workflow passes that path in PAGES_BASE_PATH (from actions/configure-pages);
 * locally it is empty, so `npm run dev` and `npm run build` keep working at the root.
 *
 * cacheComponents and partialPrefetching are not supported with `output: "export"`
 * (Next 16 docs, guides/static-exports). The site is a single static page, so nothing
 * depended on them.
 */
const basePath = (process.env.PAGES_BASE_PATH ?? "").replace(/\/$/, "");

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
  devIndicators: false,
};

export default nextConfig;
