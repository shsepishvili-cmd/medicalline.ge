import type { ReactNode } from 'react';
import { buildPageMetadata } from '@/app/lib/seo';

export const metadata = buildPageMetadata({
  path: '/game/xray-alignment',
  title: 'X-ray Alignment',
  description: 'X-ray Alignment — Medical Line Georgia-ს ინტერაქტიული თამაში.',
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
