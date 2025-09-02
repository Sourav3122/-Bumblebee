
import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  /* config options here */
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  serverExternalPackages: ['@grpc/grpc-js'],
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'picsum.photos',
        port: '',
        pathname: '/**',
      },
    ],
  },
  devIndicators: {
    buildActivity: false,
  },
  // START: DEV_ORIGINS_CONFIG
  // This is a temporary workaround for a known issue with Next.js and newer versions of chrome.
  // This can be removed once the issue is resolved.
  // For more information, see: https://github.com/vercel/next.js/issues/67484
  experimental: {
    allowedDevOrigins: [
      'http://localhost:9002',
      'https://*.googleusercontent.com',
      'https://*.cloudworkstations.dev',
      'https://*.firebase.studio',
    ],
  },
  // END: DEV_ORIGINS_CONFIG
};

export default nextConfig;
