import type { ReactNode } from 'react';
import { buildPageMetadata } from '@/app/lib/seo';

export const metadata = buildPageMetadata({
  path: '/rchevebi',
  title: 'რჩევები სტომატოლოგიური კლინიკებისთვის',
  description: 'გაეცანით რჩევებს სტომატოლოგიური აპარატურის შერჩევის, მონტაჟისა და მომსახურების შესახებ.',
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
