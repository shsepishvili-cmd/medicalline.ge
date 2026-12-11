import { cache } from 'react';
import { products as part1 } from './data-part1';
import { products as part2 } from './data-part2';
import { loadQuickCatalogProducts } from '@/app/lib/quick-catalog';
import { applyCorrection, loadCatalogCorrections } from '@/app/lib/catalog-corrections';

export const getCatalogProducts = cache(async () => {
  const builtIn = [...part1, ...part2];
  const [added, corrections] = await Promise.all([
    loadQuickCatalogProducts(builtIn.map(product => product.slug)),
    loadCatalogCorrections(),
  ]);
  return [...added, ...builtIn
    .filter(product => !corrections.get(product.slug)?.hidden)
    .map(product => applyCorrection(product, corrections.get(product.slug)))];
});
