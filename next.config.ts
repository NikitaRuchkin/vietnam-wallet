import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Smaller production deploy: only runtime files, no full node_modules on server
  output: "standalone",
};

export default nextConfig;
