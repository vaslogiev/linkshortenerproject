import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

/**
 * Content Security Policy.
 *
 * This app uses Clerk (@clerk/nextjs) and the Next.js App Router:
 * - Clerk loads its JS/UI from the Clerk frontend API host (*.clerk.accounts.dev),
 *   connects to it for auth, and serves user avatars from img.clerk.com.
 * - Next.js injects inline scripts/styles for hydration, so 'unsafe-inline' is
 *   required unless a nonce-based CSP is used. Nonces would force dynamic
 *   rendering on every page and are incompatible with cacheComponents/static
 *   shells, so we use a pragmatic static baseline instead.
 * - 'unsafe-eval' is only needed in development (React devtools/HMR).
 * - 'ws:' is only needed in development (Next.js HMR websocket).
 * - 'upgrade-insecure-requests' is omitted in development so the http://
 *   localhost dev server keeps working.
 */
const cspHeader = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://*.clerk.accounts.dev" +
    (isDev ? " 'unsafe-eval'" : ""),
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://img.clerk.com https://*.clerk.accounts.dev",
  "font-src 'self' data:",
  "connect-src 'self' https://*.clerk.accounts.dev https://clerk-telemetry.com https://*.clerk-telemetry.com https://img.clerk.com" +
    (isDev ? " ws:" : ""),
  "frame-src 'self' https://*.clerk.accounts.dev https://challenges.cloudflare.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "worker-src 'self' blob:",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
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
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), browsing-topics=()",
          },
          { key: "Content-Security-Policy", value: cspHeader },
        ],
      },
    ];
  },
};

export default nextConfig;
