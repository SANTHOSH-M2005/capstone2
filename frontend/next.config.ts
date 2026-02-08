import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'http',
        hostname: 'localhost',
      },
      {
        protocol: 'http',
        hostname: '127.0.0.1',
      }
    ],
  },
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: 'http://127.0.0.1:5000/api/:path*',
      },
      {
        source: '/api/inventory/:id',
        destination: 'http://127.0.0.1:5000/api/inventory/:id',
      },
      {
        source: '/static/:path*',
        destination: 'http://127.0.0.1:5000/static/:path*',
      }
    ]
  }
};

export default nextConfig;
