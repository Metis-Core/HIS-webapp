import type { NextConfig } from 'next';

const isDevelopment = process.env.ENVIRONMENT === 'development';
// The browser calls the API directly (CORS on the API allows this site), so live notification streams
// never pass through Vercel. Override at build time with NEXT_PUBLIC_API_URL, e.g. for the training demo.
const DEPLOYED_API_URL = 'https://test.metisanalytica.com';

const nextConfig: NextConfig = {
  // AGENTS.md is maintained by hand; stop `next dev` from appending its own block.
  agentRules: false,
  experimental: {
    agentUpgrade: 'security',
  },
  env: {
    NEXT_PUBLIC_API_URL:
      process.env.NEXT_PUBLIC_API_URL ?? (isDevelopment ? 'http://localhost:8000' : DEPLOYED_API_URL),
  },
};

export default nextConfig;
