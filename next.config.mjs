// Static export for GitHub Pages. BASE_PATH is set by the deploy workflow
// (e.g. "/pokemon-board-game"); it is empty for local development.
const basePath = process.env.BASE_PATH || '';

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
};

export default nextConfig;
