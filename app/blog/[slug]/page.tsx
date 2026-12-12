import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { blogArticles } from '../articleIndex';
import BlogContent from './BlogContent';
import { loadCatalogCorrections } from '@/app/lib/catalog-corrections';

const articleProducts = new Map([
  ['eighteeth-e-connect-cordless-endo-motor', 'e-connect'],
  ['eighteeth-sidelab-p1-chairside-3d-printer', 'sidelab-p1'],
  ['eighteeth-curingpen-x-led-curing-light', 'curingpen-x'],
  ['eighteeth-nanopix-e-13-digital-sensor', 'nanopix-e-1-3'],
  ['eighteeth-e-sanit-autoclave-steam-sterilizer', 'e-sanit'],
  ['esanit-autoclave-maintenance', 'e-sanit'],
  ['eighteeth-motorsurg-dental-implant-unit', 'motorsurg'],
  ['eighteeth-brilliance-dental-loupes', 'brilliance'],
  ['helios-680-intraoral-scanner-review', 'helios-680'],
  ['aurora-endo-files-clinical-advantages', 'aurora-endofiles'],
  ['surfyone-sonic-activator-overview', 'surfyone'],
  ['eighteeth-katrina-zhou-finscan-f350-visit', 'finscan-f350'],
  ['ultramint-pro-review', 'ultramint-pro'],
  ['ultra-x-endoactivator', 'ultra-x'],
  ['eighteeth-nanomotor-launch', 'nanomotor'],
  ['e-style-gold-blue-style-italiano', 'e-style-gold-blue'],
  ['e-flex-gold-endofailebi', 'e-flex-gold'],
  ['space-fill-space-pack-obturacia', 'space-pack-space-fill'],
  ['acuvision-x-endo-microscope-guide', 'acuvision-x'],
]);
import { absoluteImageUrl, buildPageMetadata, siteConfig } from '@/app/lib/seo';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = blogArticles.find((item) => item.slug === slug);

  if (!post) {
    return buildPageMetadata({
      path: `/blog/${slug}`,
      title: 'Article Not Found | Medical Line',
      description: 'Requested blog article could not be found.',
    });
  }

  return buildPageMetadata({
    path: `/blog/${slug}`,
    title: post.title,
    description: post.excerpt,
    image: post.ogImage || post.image,
    keywords: [post.category, ...(post.tags || [])],
    type: 'article',
  });
}

export function generateStaticParams() {
  return blogArticles.map((post) => ({ slug: post.slug }));
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = blogArticles.find((item) => item.slug === slug);

  if (!post) {
    notFound();
  }

  const product = articleProducts.get(slug);
  const productUrl = product && !(await loadCatalogCorrections()).get(product)?.hidden
    ? `/catalog/${product}` : undefined;
  const url = siteConfig.url + '/blog/' + slug;
  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    '@id': url + '#article',
    url,
    inLanguage: 'ka-GE',
    ...('publishedOn' in post ? { datePublished: post.publishedOn } : {}),
    isPartOf: { '@type': 'Blog', '@id': siteConfig.url + '/blog#blog' },
    headline: post.title,
    description: post.excerpt,
    image: [absoluteImageUrl(post.ogImage || post.image)],
    author: {
      '@type': 'Organization',
      '@id': siteConfig.url + '/#organization',
      name: siteConfig.name,
    },
    publisher: {
      '@type': 'Organization',
      '@id': siteConfig.url + '/#organization',
      name: siteConfig.name,
      logo: {
        '@type': 'ImageObject',
        url: absoluteImageUrl('/images/ml-logo.png'),
      },
    },
    mainEntityOfPage: `${siteConfig.url}/blog/${slug}`,
    articleSection: post.category,
    keywords: (post.tags || []).join(', '),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify([articleSchema, {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'ბლოგი', item: siteConfig.url + '/blog' },
            { '@type': 'ListItem', position: 2, name: post.title, item: url },
          ],
        }]).replace(/</g, '\\u003c') }}
      />
      <BlogContent post={post} productUrl={productUrl} />
    </>
  );
}
