/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
    // Reduce quality for faster loading in development
    deviceSizes: [640, 750, 828, 1080, 1200],
    imageSizes: [16, 32, 48, 64, 96],
    formats: ['image/webp'],
  },
  // Performance optimizations
  experimental: {
    optimizePackageImports: ['lucide-react', 'react-icons', '@radix-ui/react-icons'],
  },
  // Reduce memory usage in production
  compiler: {
    removeConsole: process.env.NODE_ENV === 'production',
  },
  // Rewrite some legacy image filenames to actual assets in /public
  async rewrites() {
    return [
      { source: '/royal-palace-phnom-penh.png', destination: '/phnom-penh-royal-palace.png' },
      { source: '/apsara-dance-cambodia.jpg', destination: '/cambodian-culture-traditional-dance.jpg' },
      { source: '/assets/blog/apsara-dance.jpg', destination: '/cambodian-culture-traditional-dance.jpg' },
      { source: '/assets/blog/phnom-penh.jpg', destination: '/phnom-penh-royal-palace-cambodia-golden-architectu.jpg' },
    ]
  },
}

export default nextConfig
