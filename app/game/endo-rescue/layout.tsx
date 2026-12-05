import type { ReactNode } from 'react';
import { buildPageMetadata } from '@/app/lib/seo';

export const metadata = buildPageMetadata({
  path: '/game/endo-rescue',
  title: 'Endo Rescue',
  description: 'Endo Rescue — Medical Line Georgia-ს ინტერაქტიული თამაში.',
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
