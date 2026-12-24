/** @type {import('next').NextConfig} */
const nextConfig = {
  // Stops "next dev" from rewriting AGENTS.md.
  agentRules: false,
  experimental: { agentUpgrade: false as const },
  // Forces Next.js to build a static HTML/CSS/JS export
  
  // Keeps URLs clean (e.g., /dashboard instead of /dashboard/)
  trailingSlash: false,
  
  // Required for static exports if you use next/image components later
  images: { 
    unoptimized: true 
  }
};

export default nextConfig;
