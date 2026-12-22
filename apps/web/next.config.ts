import type { NextConfig } from "next";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, "../..");
const staticExport = process.env.STATIC_EXPORT === "1";
const pagesBasePath = process.env.NEXT_PUBLIC_BASE_PATH;

if (staticExport && pagesBasePath === undefined) {
  throw new Error("NEXT_PUBLIC_BASE_PATH must be set for a static Pages export.");
}

const nextConfig: NextConfig = {
  reactStrictMode: true,
  output: staticExport ? "export" : undefined,
  basePath: staticExport ? pagesBasePath ?? "" : undefined,
  trailingSlash: staticExport,
  images: staticExport ? { unoptimized: true } : { formats: ["image/avif", "image/webp"] },
  agentRules: false,
  experimental: {
    agentUpgrade: false,
    globalNotFound: true,
  },
  outputFileTracingRoot: repoRoot,
  transpilePackages: ["@ewc/ai-core", "@ewc/content", "@ewc/content-schema"],
  turbopack: {
    root: repoRoot,
  },
  allowedDevOrigins: [
    "*.e2b.app",
    "*.e2b.dev",
    "localhost",
    "127.0.0.1",
    "localhost:3000",
    "127.0.0.1:3000",
  ],
  ...(staticExport
    ? {}
    : {
        async headers() {
          return [
            {
              source: "/(.*)",
              headers: [
                { key: "X-Content-Type-Options", value: "nosniff" },
                { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
                {
                  key: "Content-Security-Policy",
                  value:
                    "frame-ancestors 'self' https://*.e2b.app https://*.e2b.dev https://arena.ai https://*.arena.ai",
                },
                {
                  key: "Permissions-Policy",
                  value: "camera=(), microphone=(), geolocation=()",
                },
              ],
            },
          ];
        },
      }),
};

export default nextConfig;
