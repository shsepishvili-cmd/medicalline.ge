import type { MetadataRoute } from 'next';
import { products as part1 } from './catalog/data-part1';
import { products as part2 } from './catalog/data-part2';
import { blogArticles } from './blog/blogData';
import { absoluteUrl } from './lib/seo';

const allProducts = [...part1, ...part2];

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = new Set([
    '/',
    '/about',
    '/academy',
    '/blog',
    '/catalog',
    '/contact',
    '/privacy-policy',
    '/terms-and-conditions',
    '/engineer',
    '/gallery',
    '/game',
    '/game/endo-rescue',
    '/game/scanner-rush',
    '/game/xray-alignment',
    '/rchevebi',
    '/service',
    ...allProducts.map((product) => `/catalog/${product.slug}`),
    ...blogArticles.map((post) => `/blog/${post.slug}`),
    '/blog/airpex-review',
    '/blog/dentaluri-tomografia-cbct-fasi',
    '/blog/e-connect-s-plus-review',
    '/blog/eighteeth-oficialuri-warmomadgeneli',
    '/blog/endomotori-apeks-lokatorit',
    '/blog/finscan-installations',
    '/blog/gdda-expo-2025',
    '/blog/helios-700-review',
    '/blog/how-to-choose-dental-chair',
    '/blog/intraoraluri-skaneri-vs-anabechdi',
    '/blog/loupes-guide',
    '/blog/orion-kit-digital-implant-solution',
    '/blog/rentgen-licenzireba-saqartveloshi',
    '/blog/rogor-avirchiot-intraoraluri-skaneri',
    '/blog/supplier-guide',
  ]);

  return Array.from(routes, (path) => ({ url: absoluteUrl(path) }));
}
