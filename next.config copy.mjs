// Descripcion: next.config copy.mjs - codigo del sistema SWAT Protocol Web3
// Autor: Moises J. Ramos Z.
// Correo: moisesiberico@gmail.com
// X: moisesiberico
// IG: moisesiberico
// Telegram: moisesiberico
// Discord: moisesiberico
// LinkedIn: linkedin.com/in/moisesjesusramoszabala
// Fecha de creacion: 2026-03-23
// Fecha ultima modificacion: 2026-04-23
// ---------
// Colaborador:
//
/** @type {import('next').NextConfig} */
const isProd = process.env.NODE_ENV === 'production';
const DEFAULT_PROD_BASE_PATH = '/DevApp/forensiq';
const configuredBasePath = process.env.NEXT_PUBLIC_BASE_PATH || process.env.BASE_PATH || '';
const normalizedBasePath = configuredBasePath
  ? `/${configuredBasePath.replace(/^\/+|\/+$/g, '')}`
  : '';
const basePath = isProd ? (normalizedBasePath || DEFAULT_PROD_BASE_PATH) : '';

const nextConfig = {
  output: 'export',
  images: {
    unoptimized: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  basePath,
  assetPrefix: basePath ? `${basePath}/` : undefined,
  trailingSlash: true,
  webpack: (config, { dev }) => {
    // Avoid intermittent ENOENT/module-missing issues from dev persistent cache corruption on Windows.
    if (dev) {
      config.cache = false;
    }
    return config;
  },
};

export default nextConfig;
