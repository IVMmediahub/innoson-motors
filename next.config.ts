// next.config.ts
import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'

// BUILD_TARGET=standalone produces a self-contained server (.next/standalone)
// for hosts without Vercel, e.g. Namecheap cPanel "Setup Node.js App".
// Vercel builds leave it unset and are unchanged.
const standalone = process.env.BUILD_TARGET === 'standalone'

const nextConfig: NextConfig = {
  ...(standalone ? { output: 'standalone' as const } : {}),
  allowedDevOrigins: ['127.0.0.1'],
  images: {
    remotePatterns: [{ protocol: 'https', hostname: 'res.cloudinary.com' }],
  },
}

export default withPayload(nextConfig, { devBundleServerPackages: false })