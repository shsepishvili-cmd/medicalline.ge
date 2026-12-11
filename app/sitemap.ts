import type { MetadataRoute } from 'next';
import { products as part1 } from './catalog/data-part1';
import { products as part2 } from './catalog/data-part2';
import { blogArticles } from './blog/blogData';
import { absoluteUrl } from './lib/seo';

import { equipmentCategories } from './lib/equipment-categories';

const allProducts = [...part1, ...part2];

export default function sitemap(): MetadataRoute.Sitemap {

  const staticRoutes = [
    '/',
    '/about',
    '/blog',
    '/catalog',
    '/contact',
    '/privacy-policy',
    '/terms-and-conditions',
    '/engineer',
    '/gallery',
    '/game',
    '/rchevebi',
    '/service',
    ...equipmentCategories.map(c => '/' + c.slug),
  ];

  const staticUrls: MetadataRoute.Sitemap = staticRoutes.map((path, index) => ({
    url: absoluteUrl(path),
    changeFrequency: path === '/' ? 'daily' : 'weekly',
    priority: index === 0 ? 1 : path === '/catalog' || path === '/blog' ? 0.9 : 0.7,
  }));

  const productUrls: MetadataRoute.Sitemap = allProducts.map((product) => ({
    url: absoluteUrl(`/catalog/${product.slug}`),
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  const blogUrls: MetadataRoute.Sitemap = blogArticles.map((post) => ({
    url: absoluteUrl(`/blog/${post.slug}`),
    changeFrequency: 'monthly',
    priority: 0.8,
  }));

  const gameUrls: MetadataRoute.Sitemap = [
    '/game/endo-rescue',
    '/game/scanner-rush',
    '/game/xray-alignment',
  ].map((path) => ({
    url: absoluteUrl(path),
    changeFrequency: 'monthly' as const,
    priority: 0.6,
  }));

  return [...staticUrls, ...productUrls, ...blogUrls, ...gameUrls];
}
