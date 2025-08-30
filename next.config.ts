
import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  /* config options here */
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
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
  experimental: {
    serverComponentsExternalPackages: [
      '@firebase/firestore',
      '@grpc/grpc-js',
      'firebase'
    ]
  },
  serverExternalPackages: [
    '@genkit-ai/googleai',
    'genkit',
    'zod',
    'long',
    '@grpc/grpc-js',
    'google-gax',
    'protobufjs',
  ],
};

export default nextConfig;
