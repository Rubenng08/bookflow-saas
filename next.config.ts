import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Prisma's query engine and bcryptjs must stay outside the server bundle.
  serverExternalPackages: ["@prisma/client", "bcryptjs"],
};

export default nextConfig;
