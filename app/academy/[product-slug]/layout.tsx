import type { ReactNode } from 'react';
import { absoluteUrl } from '@/app/lib/seo';

export async function generateMetadata({ params }: { params: Promise<{ 'product-slug': string }> }) {
  const { 'product-slug': slug } = await params;
  const url = absoluteUrl(`/academy/${encodeURIComponent(slug)}`);
  return { alternates: { canonical: url }, openGraph: { url } };
}

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
