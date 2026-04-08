// =============================================================================
// NEXT.JS CONFIG — HM-OS
// File: next.config.js
//
// Must be .js (CommonJS) because next-pwa uses require() interop.
// =============================================================================

/** @type {import('next-pwa').PWAConfig} */
const withPWA = require("next-pwa")({
  dest:        "public",
  register:    true,
  skipWaiting: true,
  disable:     process.env.NODE_ENV === "development",

  runtimeCaching: [
    // API — NetworkFirst: always try live, fall back to cache for 5 min
    {
      urlPattern: /^\/api\/.*/i,
      handler:    "NetworkFirst",
      options: {
        cacheName:            "hm-os-api",
        networkTimeoutSeconds: 10,
        expiration:            { maxEntries: 64, maxAgeSeconds: 300 },
        cacheableResponse:     { statuses: [0, 200] },
      },
    },
    // Next.js immutable static assets — CacheFirst forever
    {
      urlPattern: /\/_next\/static\/.*/i,
      handler:    "CacheFirst",
      options: {
        cacheName:  "hm-os-static",
        expiration: { maxEntries: 256, maxAgeSeconds: 60 * 60 * 24 * 30 },
      },
    },
    // Next.js image optimisation
    {
      urlPattern: /\/_next\/image\?.*/i,
      handler:    "StaleWhileRevalidate",
      options: {
        cacheName:  "hm-os-images",
        expiration: { maxEntries: 64, maxAgeSeconds: 60 * 60 * 24 },
      },
    },
    // Google Fonts
    {
      urlPattern: /^https:\/\/fonts\.(googleapis|gstatic)\.com\/.*/i,
      handler:    "StaleWhileRevalidate",
      options: {
        cacheName:  "hm-os-fonts",
        expiration: { maxEntries: 8, maxAgeSeconds: 60 * 60 * 24 * 365 },
      },
    },
    // All other URLs — NetworkFirst with 1-day fallback
    {
      urlPattern: /^https?.*/,
      handler:    "NetworkFirst",
      options: {
        cacheName:            "hm-os-pages",
        networkTimeoutSeconds: 10,
        expiration:            { maxEntries: 32, maxAgeSeconds: 60 * 60 * 24 },
        cacheableResponse:     { statuses: [0, 200] },
      },
    },
  ],
});

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Compile-time checks
  typescript:  { ignoreBuildErrors: false },
  eslint:      { ignoreDuringBuilds: false },

  // Strip console.* in production (keep errors + warnings)
  compiler: {
    removeConsole:
      process.env.NODE_ENV === "production"
        ? { exclude: ["error", "warn"] }
        : false,
  },

  // Security headers on every response
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options",  value: "nosniff"     },
          { key: "X-Frame-Options",         value: "SAMEORIGIN"  },
          { key: "X-XSS-Protection",        value: "1; mode=block" },
          { key: "Referrer-Policy",         value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy",      value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },

  // Root → dashboard
  async redirects() {
    return [
      { source: "/", destination: "/dashboard", permanent: false },
    ];
  },
};

module.exports = withPWA(nextConfig);

