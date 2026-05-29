/** @type {import('next').NextConfig} */
const backendUrl = process.env.BACKEND_URL || "http://127.0.0.1:3001";

const nextConfig = {
  reactStrictMode: true,
  // Proxy: el navegador llama a /api en el mismo host que Next; evita CORS y URLs con IP incorrecta
  async rewrites() {
    return [
      { source: "/api/:path*", destination: `${backendUrl}/api/:path*` },
    ];
  },
  // Ya NO necesitamos basePath porque usamos subdominio (sistema.murosnegocios.com)
  // En lugar de subpath (murosnegocios.com/sistema)
  trailingSlash: false,
  images: {
    remotePatterns: [
      {
        protocol: 'http',
        hostname: '192.168.1.58',
        port: '3001',
        pathname: '/uploads/**',
      },
      {
        protocol: 'http',
        hostname: '192.168.1.56',
        port: '3001',
        pathname: '/uploads/**',
      },
      {
        protocol: 'http',
        hostname: '192.168.1.55',
        port: '3001',
        pathname: '/uploads/**',
      },
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '3001',
        pathname: '/uploads/**',
      },
      // Para producción, agregar el dominio real
      {
        protocol: 'https',
        hostname: '**.murosnegocios.com',
        pathname: '/uploads/**',
      },
    ],
  },
};

export default nextConfig;


