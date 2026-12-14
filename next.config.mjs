/** @type {import('next').NextConfig} */
const isExport = process.env.STATIC_EXPORT === "1";

const nextConfig = {
  reactStrictMode: true,
  // `STATIC_EXPORT=1 npm run build` makes a static preview (no AI API, uses the cut-out fallback).
  ...(isExport ? { output: "export", trailingSlash: true } : {}),
  images: { unoptimized: isExport },
  // Ship the mannequin and product photos with the try-on API function (needed on Vercel).
  outputFileTracingIncludes: {
    "/api/try-on": ["./public/mannequin/**", "./public/products/**"],
  },
};

export default nextConfig;
