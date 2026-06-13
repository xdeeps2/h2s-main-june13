/** @type {import('next').NextConfig} */

// Served under a sub-path (https://host/bolyaar). Keep in sync with nginx.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "/bolyaar";

const nextConfig = {
  basePath,
  // Self-contained server in .next/standalone for pm2 deploys.
  output: "standalone",
  reactStrictMode: true,
  // Lint is enforced (not ignored) — code is kept clean so `next build` lints green.
};

export default nextConfig;
