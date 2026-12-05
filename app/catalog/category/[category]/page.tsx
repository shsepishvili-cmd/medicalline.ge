import Link from 'next/link';
import { notFound } from 'next/navigation';
import { buildPageMetadata } from '@/app/lib/seo';
import { catalogCategories, categoryPath } from '../../categories';
import { products as part1 } from '../../data-part1';
import { products as part2 } from '../../data-part2';

const products = [...part1, ...part2];
type Props = { params: Promise<{ category: string }> };

export function generateStaticParams() {
  return catalogCategories.map(({ slug }) => ({ category: slug }));
}

async function getCategory({ params }: Props) {
  const { category } = await params;
  return catalogCategories.find(({ slug }) => slug === category) ?? notFound();
}

export async function generateMetadata(props: Props) {
  const { slug, title, description, img } = await getCategory(props);
  return buildPageMetadata({ path: categoryPath(slug), title: `${title} | Medical Line Georgia`, description, image: img });
}

export default async function CategoryPage(props: Props) {
  const category = await getCategory(props);
  const items = category.products.flatMap((slug) => products.filter((product) => product.slug === slug));

  return (
    <main className="mx-auto min-h-screen max-w-5xl px-6 py-24 text-slate-900">
      <nav aria-label="გვერდის მდებარეობა" className="mb-6 text-sm">
        <Link href="/catalog" className="text-blue-700 underline">კატალოგი</Link>
      </nav>
      <h1 className="text-3xl font-bold md:text-5xl">{category.title}</h1>
      <p className="mt-4 max-w-2xl text-slate-700">{category.description}</p>
      <ul className="my-8 grid gap-4 sm:grid-cols-2">
        {items.map((product) => (
          <li key={product.slug} className="rounded-xl border border-slate-200 p-5">
            <Link href={`/catalog/${product.slug}`} className="font-bold text-blue-700 hover:underline">{product.name}</Link>
            <p className="mt-2 text-sm text-slate-700">{product.description}</p>
          </li>
        ))}
      </ul>
      <Link href="/contact" className="inline-block rounded-xl bg-blue-700 px-5 py-3 font-bold text-white">მოითხოვეთ კონსულტაცია</Link>
    </main>
  );
}
