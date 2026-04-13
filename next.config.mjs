/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'pub-7ab4732001b14df8a4b52318b3b67229.r2.dev',
        port: '',
        pathname: '/**',
      },
    ],
  },
}

export default nextConfig
