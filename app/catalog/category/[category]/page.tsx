import { brandGuides } from '@/app/blog/brandGuides';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { absoluteUrl, buildPageMetadata } from '@/app/lib/seo';
import { categories, categoryFor, categoryPath } from '../../categories';
import { getCatalogProducts } from '../../public-catalog';

export const revalidate = 60;
type Props = { params: Promise<{ category: string }> };

export function generateStaticParams() {
  return categories.map(c => ({ category: c.slug }));
}

async function getCategory(params: Props['params']) {
  const { category } = await params;
  const c = categories.find(item => item.slug === category);
  if (!c) notFound();
  const products = (await getCatalogProducts()).filter(p => categoryFor(p) === c);
  return { c, products };
}

export async function generateMetadata({ params }: Props) {
  const { c, products } = await getCategory(params);
  return buildPageMetadata({
    title: c.title + ' საქართველოში', description: c.intro,
    path: categoryPath(c.slug), image: products[0]?.img,
  });
}

export default async function CategoryPage({ params }: Props) {
  const { c, products } = await getCategory(params);
  const url = absoluteUrl(categoryPath(c.slug));
  const guide = brandGuides.find(item => item.ctaUrl === categoryPath(c.slug));
  const schema = {
    '@context': 'https://schema.org', '@type': 'CollectionPage',
    name: c.title, url, description: c.intro, inLanguage: 'ka-GE',
    breadcrumb: {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'კატალოგი', item: absoluteUrl('/catalog') },
        { '@type': 'ListItem', position: 2, name: c.title, item: url },
      ],
    },
    mainEntity: {
      '@type': 'ItemList', numberOfItems: products.length,
      itemListElement: products.map((p, i) => ({
        '@type': 'ListItem', position: i + 1, name: p.name, url: absoluteUrl('/catalog/' + p.slug),
      })),
    },
  };
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 px-5 pt-24 pb-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }} />
      <div className="max-w-6xl mx-auto">
        <Link className="text-blue-800 hover:underline" href="/catalog">← სრული კატალოგი</Link>
        <h1 className="mt-7 mb-4 font-black text-3xl md:text-5xl leading-tight">{c.title}</h1>
        <p className="text-lg leading-8 text-slate-700 max-w-3xl">{c.intro}</p>
        <section className="my-9 grid sm:grid-cols-2 lg:grid-cols-3 gap-6" aria-label="მოდელები">
          {products.map((p, i) => (
            <Link key={p.slug} href={'/catalog/' + p.slug} className="group rounded-3xl border border-slate-200 bg-white p-6 hover:border-blue-500">
              <div className="relative h-52 mb-5">
                <Image src={p.img} alt={p.name} fill className="object-contain" sizes="(max-width: 639px) 90vw, (max-width: 1023px) 45vw, 325px" priority={i === 0} />
              </div>
              <h2 className="font-bold text-lg group-hover:text-blue-800">{p.name}</h2>
              <p className="text-sm mt-3 text-blue-700">მახასიათებლები და ფასის მოთხოვნა →</p>
            </Link>
          ))}
          {!products.length && <p>მოდელების შესახებ ინფორმაციისთვის დაგვიკავშირდით.</p>}
        </section>
        <section className="rounded-3xl bg-blue-950 text-white p-6 md:p-9">
          <h2 className="text-xl font-bold">რას მივაქციოთ ყურადღება შერჩევისას?</h2>
          <p className="max-w-3xl leading-7 my-4 text-blue-100">{c.guide}</p>
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/contact" className="bg-white text-blue-950 font-bold px-5 py-3 rounded-xl">კონსულტაცია</Link>
            <Link href={'/blog/' + c.article} className="underline underline-offset-4">{c.reading}</Link>
            {guide && <Link href={'/blog/' + guide.slug} className="underline underline-offset-4">{guide.title}</Link>}
          </div>
        </section>
        <h2 className="mt-10 mb-3 text-2xl font-bold">ხშირად დასმული კითხვები</h2>
        {c.faq.map(([question, answer]) => (
          <details key={question} className="border-b border-slate-200 py-5">
            <summary className="cursor-pointer font-bold">{question}</summary>
            <p className="mt-3 leading-7 max-w-3xl text-slate-700">{answer}</p>
          </details>
        ))}
        <nav aria-label="სხვა კატეგორიები" className="mt-10 flex flex-wrap gap-4 text-blue-800">
          {categories.filter(other => other !== c).map(other => (
            <Link key={other.slug} className="hover:underline" href={categoryPath(other.slug)}>{other.title}</Link>
          ))}
        </nav>
      </div>
    </main>
  );
}
