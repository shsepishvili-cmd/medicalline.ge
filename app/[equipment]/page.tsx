import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { equipmentCategories, categoryProducts } from '../lib/equipment-categories';
import { absoluteUrl, buildPageMetadata, siteConfig } from '../lib/seo';

export const dynamicParams = false;
export function generateStaticParams() {
  return equipmentCategories.map(c => ({ equipment: c.slug }));
}
type Props = { params: Promise<{ equipment: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { equipment } = await params;
  const category = equipmentCategories.find(c => c.slug === equipment);
  if (!category) return { robots: { index: false, follow: false } };
  return buildPageMetadata({
    path: '/' + category.slug,
    title: category.title + ' საქართველოში – ფასი და შეთავაზება',
    description: category.description + ' Medical Line Georgia.',
  });
}
export default async function EquipmentPage({ params }: Props) {
  const { equipment } = await params;
  const category = equipmentCategories.find(c => c.slug === equipment);
  if (!category) notFound();
  const products = categoryProducts(category);
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: category.title,
    description: category.description,
    url: absoluteUrl('/' + category.slug),
    inLanguage: 'ka-GE',
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: products.map((p, i) => ({
        '@type': 'ListItem', position: i + 1,
        name: p.name, url: absoluteUrl('/catalog/' + p.slug),
      })),
    },
  };
  const quote = 'https://wa.me/' + siteConfig.phone.replace(/\D/g, '') + '?text=' + encodeURIComponent('გამარჯობა, მაინტერესებს: ' + category.title + '. გთხოვთ მომაწოდოთ კომერციული შეთავაზება.');
  return (
    <main className="min-h-screen bg-slate-50 pt-24 pb-20 px-4 md:px-6 text-slate-900">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }} />
      <div className="max-w-7xl mx-auto">
        <Link href="/catalog" className="text-blue-700">← სრული კატალოგი</Link>
        <h1 className="text-3xl md:text-5xl font-black mt-6 mb-4">{category.title}</h1>
        <p className="max-w-3xl text-lg mb-6">{category.description}</p>
        <a href={quote} className="inline-block bg-blue-700 text-white rounded-xl px-6 py-4 font-bold">მოითხოვეთ ფასი და კომერციული შეთავაზება</a>
        <h2 className="text-2xl font-bold mt-10 mb-5">მოდელები კატალოგში</h2>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {products.map(p => (
            <article key={p.slug} className="bg-white border rounded-2xl p-5">
              <Link href={'/catalog/' + p.slug}>
                <img src={p.img} alt={p.name} loading="lazy" className="h-48 w-full object-contain mb-4" />
                <h3 className="font-bold text-xl mb-2">{p.name}</h3>
              </Link>
              <p className="mb-3">{p.description}</p>
              <ul className="list-disc pl-5 text-sm mb-4">{p.specs?.slice(0, 4).map((s, i) => <li key={i}>{s}</li>)}</ul>
              <Link href={'/catalog/' + p.slug} className="text-blue-700 font-bold">დეტალები და ფასის მოთხოვნა</Link>
            </article>
          ))}
        </div>
        <p className="mt-8">ფასი, მარაგი, გარანტია და მომსახურების პირობები ზუსტდება ინდივიდუალური შეთავაზებით.</p>
        <nav aria-label="სხვა კატეგორიები" className="mt-10">
          <h2 className="text-xl font-bold mb-4">სხვა სტომატოლოგიური აპარატურა</h2>
          <div className="flex flex-wrap gap-3">{equipmentCategories.filter(c => c.slug !== equipment).map(c => <Link key={c.slug} href={'/' + c.slug} className="border rounded-lg px-3 py-2 text-blue-700">{c.title}</Link>)}</div>
        </nav>
      </div>
    </main>
  );
}
