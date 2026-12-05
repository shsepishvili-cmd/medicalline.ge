import type { ReactNode } from 'react';
import { buildPageMetadata } from '@/app/lib/seo';

export const metadata = buildPageMetadata({
  path: '/engineer',
  title: 'ტექნიკური მომსახურება',
  description: 'Medical Line Georgia-ს ტექნიკური მხარდაჭერა სტომატოლოგიური კლინიკებისთვის.',
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
