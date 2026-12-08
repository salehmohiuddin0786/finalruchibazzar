/** @type {import('next').NextConfig} */
const nextConfig = {
  /* config options here */
  compress: true,
  poweredByHeader: false,
  experimental: {
    optimizePackageImports: ["lucide-react"],
  },
  reactCompiler: true,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "Cross-Origin-Opener-Policy",
            value: "same-origin-allow-popups",
          },
        ],
      },
    ];
  },
  async rewrites() {
    return [
      {
        source: "/__/auth/:path*",
        destination: "https://ruchibazzar-6eb3b.firebaseapp.com/__/auth/:path*",
      },
    ];
  },
};

export default nextConfig;
