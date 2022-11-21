const withPwa = require('next-pwa')({
  dest: 'public',
  customWorkerDir: 'src/worker',
});

/** @type {import('next').NextConfig} */
const nextConfig = withPwa({
  reactStrictMode: true,
  swcMinify: true,
});

module.exports = nextConfig
