const withPwa = require('next-pwa')({
  dest: 'public',
  customWorkerDir: 'src/worker',
  // the service worker was breaking the Auth0 login flow in my local environment
  disable: process.env.NODE_ENV === "development",
});

/** @type {import('next').NextConfig} */
const nextConfig = withPwa({
  reactStrictMode: true,
  swcMinify: true,
});

module.exports = nextConfig
