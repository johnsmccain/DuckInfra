/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    appDir: true,
  },
  webpack: (config) => {
    config.resolve.fallback = {
      ...config.resolve.fallback,
      fs: false,
      net: false,
      tls: false,
    };
    return config;
  },
  env: {
    NEXT_PUBLIC_DUCKCHAIN_RPC_URL: process.env.NEXT_PUBLIC_DUCKCHAIN_RPC_URL,
    NEXT_PUBLIC_CHAIN_ID: process.env.NEXT_PUBLIC_CHAIN_ID,
    NEXT_PUBLIC_COMPUTE_REGISTRY_ADDRESS: process.env.NEXT_PUBLIC_COMPUTE_REGISTRY_ADDRESS,
    NEXT_PUBLIC_MODEL_REGISTRY_ADDRESS: process.env.NEXT_PUBLIC_MODEL_REGISTRY_ADDRESS,
    NEXT_PUBLIC_ESCROW_ENGINE_ADDRESS: process.env.NEXT_PUBLIC_ESCROW_ENGINE_ADDRESS,
    NEXT_PUBLIC_REPUTATION_ADDRESS: process.env.NEXT_PUBLIC_REPUTATION_ADDRESS,
    NEXT_PUBLIC_DUCK_TOKEN_ADDRESS: process.env.NEXT_PUBLIC_DUCK_TOKEN_ADDRESS,
  },
};

module.exports = nextConfig;
