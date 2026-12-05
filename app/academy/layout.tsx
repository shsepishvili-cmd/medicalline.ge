import type { ReactNode } from 'react';
import { buildPageMetadata } from '@/app/lib/seo';

export const metadata = buildPageMetadata({
  path: '/academy',
  title: 'Medical Line აკადემია',
  description: 'სტომატოლოგიური აპარატურის გამოყენების, გამართვისა და მოვლის ვიდეო ინსტრუქციები.',
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
