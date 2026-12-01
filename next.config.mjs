/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  basePath: '/chem',
  trailingSlash: true,
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
}

export default nextConfig
