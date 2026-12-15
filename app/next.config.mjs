const nextConfig = {
  agentRules: false,
  experimental: {
    agentFeedback: false,
    agentUpgrade: false,
  },
  reactStrictMode: true,
  serverExternalPackages: ['@github/copilot-sdk'],
  transpilePackages: ['@repo/ui'],
};

export default nextConfig;
