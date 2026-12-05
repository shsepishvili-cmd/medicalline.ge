import type { ReactNode } from 'react';
import { buildPageMetadata } from '@/app/lib/seo';

export const metadata = buildPageMetadata({
  path: '/game/scanner-rush',
  title: 'Scanner Rush',
  description: 'Scanner Rush — Medical Line Georgia-ს ინტერაქტიული თამაში.',
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
