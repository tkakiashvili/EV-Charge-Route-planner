import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Ship the CSV with the API route on Vercel (it is read from disk on the server).
  outputFileTracingIncludes: {
    "/api/chat": ["./data/**/*.csv"],
  },
};

export default nextConfig;
