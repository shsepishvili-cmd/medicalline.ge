import type { NextConfig } from "next";

// Photos uploaded from the admin panel are served from Supabase Storage.
function supabaseStorageHost() {
  try {
    const url = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL || '')
    const protocol = url.protocol === 'http:' ? 'http' as const : 'https' as const
    return url.hostname ? [{ protocol, hostname: url.hostname, port: url.port, pathname: '/storage/v1/object/public/**' }] : []
  } catch {
    return []
  }
}


const nextConfig: NextConfig = {
  async redirects() {
    return [
      ['/blog/eighteeth-gsa-international-congress-2026', '/blog/gsa-congress-2026-medical-line'],
      ['/blog/acuvision-x1-dental-microscope-review', '/blog/acuvision-x1-dental-microscope'],
      ['/blog/hyperlight-a-portable-dental-xray-review', '/blog/eighteeth-hyperlight-a-portable-x-ray'],
      ['/blog/helios-ai-crown-', '/blog/helios-ai-crown-chairside-cad'],
      ['/catalog/nanopix-1', '/catalog/nanopix-1-2'],
    ].map(([source, destination]) => ({ source, destination, permanent: true }));
  },
  serverExternalPackages: ['pdf-parse', 'sharp'],
  compiler: {
    styledComponents: true,
  },
  async headers() {
    return [
      {
        source: '/invoice.html',
        headers: [
          { key: 'Cache-Control', value: 'no-store, no-cache, must-revalidate, proxy-revalidate' },
          { key: 'Pragma', value: 'no-cache' },
          { key: 'Expires', value: '0' },
          { key: 'Surrogate-Control', value: 'no-store' },
        ],
      },
      {
        source: '/invoice',
        headers: [
          { key: 'Cache-Control', value: 'no-store, no-cache, must-revalidate, proxy-revalidate' },
          { key: 'Pragma', value: 'no-cache' },
          { key: 'Expires', value: '0' },
          { key: 'Surrogate-Control', value: 'no-store' },
        ],
      },
    ]
  },
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'cdn.sanity.io' },
      ...supabaseStorageHost(),
    ],
  },
  typescript: {
    ignoreBuildErrors: false,
  },
  // eslint აქ აღარ გვინდა, წავშალეთ
};

export default nextConfig;
