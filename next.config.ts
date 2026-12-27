import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  typescript: { ignoreBuildErrors: true },
  // Gebundeld faalt het uitlezen van PDF-tekst ("bad XRef entry")
  serverExternalPackages: ['pdf-parse'],
};

export default nextConfig;