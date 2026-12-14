/** @type {import('next').NextConfig} */
export default { output: 'export', images: { unoptimized: true }, trailingSlash: false,
  // /dev/... pages sirf local review ke liye: DEV_PAGES=1 npm run build
  pageExtensions: ['tsx', 'ts', ...(process.env.DEV_PAGES ? ['dev.tsx'] : [])] };
