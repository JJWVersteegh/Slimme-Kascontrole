import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  typescript: { ignoreBuildErrors: true },
  // Gebundeld faalt het uitlezen van PDF-tekst ("bad XRef entry")
  serverExternalPackages: ['pdf-parse'],
  async redirects() {
    return [{ source: '/controle-jaarrekening-vve', destination: '/bronnen/controle-jaarrekening-vve', permanent: true }]
  },
};

export default nextConfig;