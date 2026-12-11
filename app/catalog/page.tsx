import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import CatalogClient from './CatalogClient';
import Link from 'next/link';
import { categories, categoryPath } from './categories';
import { getCatalogProducts } from './public-catalog';
import { absoluteUrl, buildPageMetadata, siteConfig } from '@/app/lib/seo';
import { productSeo } from '@/app/lib/product-seo';

// Admin-added products appear within a minute.
export const revalidate = 60;

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}): Promise<Metadata> {
  const params = await searchParams;
  const productSlug = params.product;
  const product = typeof productSlug === 'string'
    ? (await getCatalogProducts()).find((item) => item.slug === productSlug)
    : undefined;

  if (product) {
    return buildPageMetadata({
      path: `/catalog/${product.slug}`,
      ...productSeo(product),
      image: product.img,
      keywords: [product.cat, product.name],
    });
  }

  return buildPageMetadata({
    path: '/catalog',
    title: 'სტომატოლოგიური აპარატურა საქართველოში | Medical Line Georgia',
    description:
      'შეარჩიეთ სტომატოლოგიური ტომოგრაფები (CBCT), ინტრაორალური სკანერები, მიკროსკოპები, სავარძლები, რენტგენის აპარატები, ვიზიოგრაფები და CAD/CAM ჩარხები.',
    keywords: ['dental catalog georgia', 'სტომატოლოგიური კატალოგი', 'dental equipment'],
  });
}

export default async function CatalogPage() {
  const allProducts = await getCatalogProducts();

  const itemListSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Medical Line Catalog',
    url: absoluteUrl('/catalog'),
    description:
      'სტომატოლოგიური აპარატურის კატალოგი ინტრაორალური სკანერებით, CBCT-ებით, ენდომოტორებით და სხვა მოწყობილობებით.',
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: allProducts.map((product, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        url: absoluteUrl(`/catalog/${product.slug}`),
        name: product.name,
      })),
    },
    publisher: {
      '@type': 'Organization',
      name: siteConfig.name,
    },
  };

  return (
    <main className="min-h-screen bg-slate-50 py-24 px-6 font-sans text-slate-900">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema).replace(/</g, '\\u003c') }}
      />
      <Suspense fallback={<div className="h-screen flex items-center justify-center font-bold text-slate-400">იტვირთება...</div>}>
        <CatalogClient initialProducts={allProducts} />
      </Suspense>
      <nav aria-label="აპარატურის შერჩევა" className="max-w-7xl mx-auto mt-16 border-t border-slate-200 pt-8">
        <h2 className="text-xl font-bold mb-5">შეარჩიეთ აპარატურა კატეგორიის მიხედვით</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {categories.map(c => <Link key={c.slug} href={categoryPath(c.slug)} className="text-blue-800 hover:underline">{c.title}</Link>)}
        </div>
      </nav>
    </main>
  );
}
