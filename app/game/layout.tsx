import type { ReactNode } from 'react';
import { buildPageMetadata } from '@/app/lib/seo';

export const metadata = buildPageMetadata({
  path: '/game',
  title: 'Medical Line Game Lounge',
  description: 'Medical Line Georgia-ს ინტერაქტიული თამაშები სტომატოლოგებისთვის.',
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
