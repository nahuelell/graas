import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // La página de térmicos pasó a /carrocerias-termicas (la búsqueda principal). Redirección permanente.
  async redirects() {
    return [
      { source: "/termicos", destination: "/carrocerias-termicas", permanent: true },
      { source: "/termicos/:path*", destination: "/carrocerias-termicas/:path*", permanent: true },
      { source: "/furgones-termicos", destination: "/carrocerias-termicas", permanent: true },
    ];
  },
  images: {
    remotePatterns: [{ protocol: "https", hostname: "res.cloudinary.com" }],
  },
};

export default nextConfig;
