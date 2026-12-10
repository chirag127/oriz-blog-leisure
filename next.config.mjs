/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  basePath: '/blog/leisure',
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  experimental: {
    optimizePackageImports: ['lucide-react', '@base-ui/react'],
  },
};

export default nextConfig;
