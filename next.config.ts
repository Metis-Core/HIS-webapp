import type { NextConfig } from 'next';

const isDevelopment = process.env.ENVIRONMENT === 'development';
// The browser calls the API directly (CORS on the API allows this site), so live notification streams
// never pass through Vercel. Set NEXT_PUBLIC_API_URL at build time to use another API, e.g. the training demo.
const DEPLOYED_API_URL = 'https://test.metisanalytica.com';

// Only an absolute URL counts. A leftover relative value such as "/his" (the old same-origin proxy) is ignored,
// because that proxy no longer exists and every call would answer 404.
const configuredApiUrl = process.env.NEXT_PUBLIC_API_URL?.trim();
const apiUrl = configuredApiUrl && /^https?:\/\//i.test(configuredApiUrl) ? configuredApiUrl : undefined;

const nextConfig: NextConfig = {
  // AGENTS.md is maintained by hand; stop `next dev` from appending its own block.
  agentRules: false,
  experimental: {
    agentUpgrade: 'security',
  },
  env: {
    NEXT_PUBLIC_API_URL: apiUrl ?? (isDevelopment ? 'http://localhost:8000' : DEPLOYED_API_URL),
  },
};

export default nextConfig;
