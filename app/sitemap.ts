import type { MetadataRoute } from 'next';
import { categories, categoryPath } from './catalog/categories';
import { products as part1 } from './catalog/data-part1';
import { products as part2 } from './catalog/data-part2';
import { allArticles, totalPages } from './blog/articleIndex';
import { absoluteUrl } from './lib/seo';
import { loadQuickCatalogProducts } from './lib/quick-catalog';
import { loadCatalogCorrections } from './lib/catalog-corrections';

export const revalidate = 3600;

const allProducts = [...part1, ...part2];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {

  const staticRoutes = [
    '/',
    '/about',
    '/blog',
    '/catalog',
    ...categories.map(c => categoryPath(c.slug)),
    '/contact',
    '/privacy-policy',
    '/terms-and-conditions',
    '/engineer',
    '/gallery',
    '/game',
    '/rchevebi',
    '/service',
    '/warranty',
  ];

  const staticUrls: MetadataRoute.Sitemap = staticRoutes.map((path, index) => ({
    url: absoluteUrl(path),
    changeFrequency: path === '/' ? 'daily' : 'weekly',
    priority: index === 0 ? 1 : path === '/catalog' || path === '/blog' ? 0.9 : 0.7,
  }));

  const [added, corrections] = await Promise.all([loadQuickCatalogProducts(allProducts.map((product) => product.slug)), loadCatalogCorrections()]);
  const shown = allProducts.filter((product) => !corrections.get(product.slug)?.hidden);
  const productUrls: MetadataRoute.Sitemap = [...shown, ...added].map((product) => ({
    url: absoluteUrl(`/catalog/${product.slug}`),
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  const blogUrls: MetadataRoute.Sitemap = allArticles.map((post) => ({
    url: absoluteUrl(`/blog/${post.slug}`),
    changeFrequency: 'monthly',
    priority: 0.8,
  }));

  const archiveUrls = Array.from({ length: totalPages - 1 }, (_, index) => ({
    url: absoluteUrl(`/blog?page=${index + 2}`),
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

  const entries = [...staticUrls, ...productUrls, ...blogUrls, ...archiveUrls, ...gameUrls];
  return Array.from(new Map(entries.map(entry => [entry.url, entry] as const)).values());
}
