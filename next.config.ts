import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* This storefront reads its catalog + orders from a server-side JSON store
   * on every request, so the classic dynamic model fits better than
   * cacheComponents (which disallows `dynamic = "force-dynamic"`). */
  cacheComponents: false,
};

export default nextConfig;
