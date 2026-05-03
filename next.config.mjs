/** @type {import('next').NextConfig} */
const isDev = process.env.NODE_ENV === "development";
const nextConfig = {
  // Keep dev and prod build artifacts separate to avoid chunk cache corruption
  // when dev server and build/test flows run close together.
  distDir: isDev ? ".next-dev" : ".next-build",
};

export default nextConfig;
