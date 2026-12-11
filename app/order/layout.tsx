import type { Metadata, Viewport } from 'next'

export const metadata: Metadata = {
  title: 'ექიმის შეკვეთები | Medical Line Georgia',
  description: 'Medical Line Georgia-ს შეკვეთების სწრაფი პლატფორმა ექიმებისა და კლინიკებისთვის.',
  manifest: '/order.webmanifest',
  alternates: {
    canonical: '/order',
  },
  appleWebApp: {
    capable: true,
    title: 'ML შეკვეთები',
    statusBarStyle: 'default',
  },
  icons: {
    apple: '/expo2026/icon-192.png',
  },
}

export const viewport: Viewport = {
  themeColor: '#1677ff',
}

export default function OrderLayout({ children }: { children: React.ReactNode }) {
  return children
}
