import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { products as part1 } from '../data-part1';
import { products as part2 } from '../data-part2';
import AiButtons from './AiButtons';
import OfferAdminButton from './OfferAdminButton';
import ProductGallery from './ProductGallery';
import ProductViewTracker from '@/app/components/ProductViewTracker';
import TrackedAnchor from '@/app/components/TrackedAnchor';
import { absoluteImageUrl, buildPageMetadata, siteConfig } from '@/app/lib/seo';
import { productSeo } from '@/app/lib/product-seo';
import { categoryFor, categoryPath } from '../categories';
import { loadQuickCatalogProduct } from '@/app/lib/quick-catalog';
import { applyCorrection, loadCatalogCorrections } from '@/app/lib/catalog-corrections';
import { loadPublicProductCommerce } from '@/app/lib/public-product-commerce';
import {
  ArrowLeft,
  MessageCircle,
  Sparkles,
  FileText,
  ChevronRight,
} from 'lucide-react';

const allProducts = [...part1, ...part2];

const categorySearchTerms: Record<string, string> = {
  'ანესთეზია': 'dental anesthesia equipment',
  'ენდოდონტია': 'endodontic equipment',
  'ოპტიკა': 'dental optics and magnification equipment',
  'რადიოლოგია': 'dental radiology and X-ray equipment',
  'სტერილიზაცია': 'dental sterilization equipment',
  'ქირურგია': 'dental surgery equipment',
  'ციფრული სკანერები': 'intraoral scanners and digital dentistry equipment',
  'სხვა პარტნიორი ბრენდები': 'professional dental equipment',
};

function englishCategory(category: string) {
  return categorySearchTerms[category] || 'professional dental equipment';
}

function specificationProperties(specs: string[] = []) {
  return specs.map((spec) => {
    const separator = spec.indexOf(':');
    return {
      '@type': 'PropertyValue',
      name: separator > 0 ? spec.slice(0, separator).trim() : 'Technical specification',
      value: separator > 0 ? spec.slice(separator + 1).trim() : spec,
    };
  });
}

// Admin-added products are rendered on demand and refreshed every minute.
export const revalidate = 60;

async function getProduct(slug: string) {
  const decodedSlug = decodeURIComponent(slug);
  const builtIn = allProducts.find((p) => p.slug === decodedSlug);
  const commercePromise = loadPublicProductCommerce(decodedSlug);
  if (!builtIn) {
    const [quickProduct, commerce] = await Promise.all([
      loadQuickCatalogProduct(decodedSlug),
      commercePromise,
    ]);
    return quickProduct ? { ...quickProduct, commerce } : null;
  }
  // Admin corrections: hidden products are gone, corrected ones show the edit.
  const [corrections, commerce] = await Promise.all([
    loadCatalogCorrections(),
    commercePromise,
  ]);
  const correction = corrections.get(builtIn.slug);
  if (correction?.hidden) return null;
  return { ...applyCorrection(builtIn, correction), commerce };
}

export async function generateStaticParams() {
  return allProducts.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);

  if (!product) {
    return buildPageMetadata({
      path: `/catalog/${slug}`,
      title: 'Product Not Found | Medical Line',
      description: 'Requested product could not be found.',
    });
  }

  return buildPageMetadata({
    path: `/catalog/${product.slug}`,
    ...productSeo(product),
    image: product.img,
    keywords: [
      product.name,
      product.cat,
      englishCategory(product.cat),
      `${product.name} Georgia`,
      `${product.name} price`,
      ...(product.specs || []).slice(0, 5),
    ],
  });
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();

  const knownBrand = product.name.match(/\b(Hager|Philden|SOGA|LifeDent|Xline|Mona|Eighteeth|Wisedent)\b/i)?.[0];
  const productBrand = ('brand' in product && product.brand?.trim()) || knownBrand ||
    (/^(dental-laser|ilaser-i-pro)$/.test(product.slug) ? 'SOGA' :
      allProducts.some(item => item.slug === product.slug) &&
      !['sintering-furnace', 'piezo-surgery', 'air-polisher'].includes(product.slug) ? 'Eighteeth' : '');
  const model = product.name.match(/\b(?:FinScan F350|Helios (?:500|600|680|700)|AcuVision X1?|Hager [A-Z]\d|Philden S[45]00|SideLab P1|Xline XDC|NanoPix(?:-E)? [\d./ ]+|BR-[\w-]+)\b/i)?.[0]?.trim();
  const productImages = 'images' in product && Array.isArray(product.images)
    ? product.images
    : [product.img];
  const productUrl = `${siteConfig.url}/catalog/${product.slug}`;
  const category = categoryFor(product);
  const englishSearchText = `${product.name} — ${englishCategory(product.cat)} in Georgia. Official supply, warranty and technical support by Medical Line Georgia.`;

  const pageSchema = {
    '@context': 'https://schema.org',
    '@type': 'ItemPage',
    breadcrumb: {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'კატალოგი', item: siteConfig.url + '/catalog' },
        ...(category ? [{ '@type': 'ListItem', position: 2, name: category.title, item: siteConfig.url + categoryPath(category.slug) }] : []),
        { '@type': 'ListItem', position: category ? 3 : 2, name: product.name, item: productUrl },
      ],
    },
    '@id': productUrl + '#page',
    name: product.name,
    description: product.description,
    image: productImages.map(absoluteImageUrl),
    url: productUrl,
    inLanguage: ['ka-GE', 'en'],
    publisher: { '@id': siteConfig.url + '/#organization' },
    keywords: [product.name, product.cat, englishCategory(product.cat), 'dental equipment Georgia'],
    mainEntity: product.commerce ? {
      '@type': 'Product',
      '@id': productUrl + '#product',
      name: product.name,
      url: productUrl,
      description: product.description,
      category: product.cat,
      image: productImages.map(absoluteImageUrl),
      ...(productBrand ? { brand: { '@type': 'Brand', name: productBrand } } : {}),
      ...(model ? { model } : {}),
      sku: String(product.id),
      additionalProperty: specificationProperties(product.specs || []),
      offers: {
        '@type': 'Offer',
        url: productUrl,
        priceCurrency: 'GEL',
        price: product.commerce.priceGel.toFixed(2),
        seller: { '@id': `${siteConfig.url}/#organization` },
      },
    } : { '@type': 'Thing', name: product.name, url: productUrl },
  };

  return (
    <main className="min-h-screen bg-white pt-24 pb-20 px-4 md:px-6">
      <script
        type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(pageSchema).replace(/</g, '\\u003c') }}
      />
      <ProductViewTracker productName={product.name} productCategory={product.cat} />

      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
            <Link href="/catalog" className="inline-flex items-center gap-2 text-slate-600 font-bold text-sm">
              <ArrowLeft size={16} /> კატალოგი
          </Link>
            {category && <Link className="ml-3 text-sm text-blue-700 hover:underline" href={categoryPath(category.slug)}>{category.title}</Link>}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          <ProductGallery images={productImages} productName={product.name} />

          <div className="flex flex-col pt-4">
            <div className="mb-8">
              <span className="text-blue-600 font-black uppercase tracking-widest text-[10px] block mb-4">{productBrand && productBrand.toUpperCase() + ' | '}{product.cat}</span>
              <h1 className="text-4xl md:text-6xl font-black text-[#1E293B] mb-4 uppercase italic tracking-tighter">{product.name}</h1>
              <p className="text-[#64748B] text-lg font-medium italic mb-10">“{product.description}”</p>
            </div>

            <div className="mb-10 bg-[#0F172A] rounded-[2.5rem] p-8 border border-slate-800">
              <div className="flex items-center gap-4 mb-8">
                <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white">
                  <Sparkles size={20} />
                </div>
                <div>
                  <h4 className="text-[10px] font-black text-blue-400 tracking-[0.2em] mb-1 uppercase">Medical AI</h4>
                  <p className="text-white font-black text-sm uppercase">Info in Georgian</p>
                </div>
              </div>

              <div className="space-y-3">
                <Link href="/blog" className="w-full py-4 bg-[#1E293B] text-slate-300 rounded-2xl flex items-center justify-between px-6 border border-slate-800">
                  <div className="flex items-center gap-4">
                    <span className="text-blue-500"><FileText size={16} /></span>
                    <span className="text-[11px] font-black uppercase tracking-widest">Read on Blog</span>
                  </div>
                  <ChevronRight size={14} className="text-slate-600" />
                </Link>

                <AiButtons productName={product.name} />
              </div>
            </div>

            <OfferAdminButton slug={product.slug} />

            <TrackedAnchor
              href={`https://wa.me/995514011116?text=${encodeURIComponent(`გამარჯობა, მაინტერესებს ${product.name}. გთხოვთ მომაწოდოთ ფასი და დეტალები.`)}`}
              target="_blank"
              rel="noopener noreferrer"
              leadChannel="whatsapp"
              trackingParams={{
                product_name: product.name,
                product_category: product.cat,
                cta_location: 'product_page',
              }}
              className="w-full py-6 bg-[#0F172A] text-white rounded-[1.5rem] font-black text-xs flex items-center justify-center gap-4 uppercase tracking-widest shadow-xl"
            >
              <MessageCircle size={20} /> WhatsApp Price
            </TrackedAnchor>

            <TrackedAnchor
              href="https://m.me/medicalline.ge"
              target="_blank"
              rel="noopener noreferrer"
              leadChannel="messenger"
              trackingParams={{
                product_name: product.name,
                product_category: product.cat,
                cta_location: 'product_page',
              }}
              className="w-full mt-3 py-6 bg-[#0084FF] text-white rounded-[1.5rem] font-black text-xs flex items-center justify-center gap-4 uppercase tracking-widest shadow-xl"
            >
              <MessageCircle size={20} /> Messenger
            </TrackedAnchor>
          </div>
        </div>

        <section className="mt-12 grid lg:grid-cols-2 gap-6">
          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-7 md:p-9">
            <h2 className="text-2xl font-black text-slate-900 mb-5">ტექნიკური მახასიათებლები</h2>
            {product.specs?.length ? <ul className="grid gap-3">{product.specs.map((spec) => <li key={spec} className="flex gap-3 text-slate-600 leading-7"><span className="text-blue-600 font-black">✓</span><span>{spec}</span></li>)}</ul> : <p className="text-slate-600 leading-7">დეტალური ტექნიკური სპეციფიკაციისა და კომპლექტაციისთვის დაგვიკავშირდით.</p>}
            <div className="mt-7 border-t border-slate-200 pt-5">
              <h3 className="text-sm font-black uppercase tracking-wide text-slate-900">Search information / საძიებო ინფორმაცია</h3>
              <p lang="en" className="mt-2 text-sm leading-6 text-slate-600">{englishSearchText}</p>
              <p lang="ka" className="mt-2 text-sm leading-6 text-slate-600">{product.name} — {product.cat}; ოფიციალური მიწოდება, გარანტია და ტექნიკური მხარდაჭერა საქართველოში.</p>
            </div>
          </div>
          <div className="rounded-3xl bg-blue-950 text-white p-7 md:p-9">
            <h2 className="text-2xl font-black mb-4">ფასი, მიწოდება და გარანტია</h2>
            {product.commerce ? (
              <div className="mb-5 rounded-2xl border border-blue-700 bg-blue-900/70 p-5">
                <p className="text-xs font-black uppercase tracking-widest text-blue-200">საჯარო ფასი</p>
                <p className="mt-2 text-4xl font-black">₾{product.commerce.priceGel.toLocaleString('ka-GE')}</p>
                {product.commerce.installmentMonthly && product.commerce.installmentMonths ? (
                  <p className="mt-2 text-sm text-blue-100">განვადება: თვეში ₾{product.commerce.installmentMonthly.toLocaleString('ka-GE')} × {product.commerce.installmentMonths} თვე</p>
                ) : null}
                {product.commerce.note ? <p className="mt-2 text-xs text-blue-200">{product.commerce.note}</p> : null}
              </div>
            ) : (
              <p className="text-blue-100 leading-7 mb-5">საბოლოო ფასი, ვალუტა, დღგ-ის სტატუსი, გადახდის პირობები და მიწოდების ვადა განისაზღვრება ინდივიდუალურ კომერციულ შეთავაზებაში.</p>
            )}
            <ul className="grid gap-3 text-sm text-blue-100">
              <li><strong className="text-white">ხელმისაწვდომობა:</strong> დასადასტურებელია მოთხოვნის დროს</li>
              <li><strong className="text-white">გარანტია:</strong> შეთავაზებისა და საგარანტიო დოკუმენტის შესაბამისად</li>
              <li><strong className="text-white">გადახდა:</strong> მხოლოდ მოქმედი შეთავაზების მიღებისა და პირობების დადასტურების შემდეგ</li>
            </ul>
            <div className="flex flex-wrap gap-4 mt-6 text-sm font-bold">
              <Link className="text-blue-300 underline" href="/delivery-returns">მიწოდება და დაბრუნება</Link>
              <Link className="text-blue-300 underline" href="/terms">წესები და პირობები</Link>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
