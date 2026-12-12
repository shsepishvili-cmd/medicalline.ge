import { allArticles, totalPages, ARTICLES_PER_PAGE } from './articleIndex';
import BlogClient from './BlogClient';
import { buildPageMetadata, siteConfig } from '@/app/lib/seo';

type BlogProps = { searchParams: Promise<{ page?: string }> };

function resolvePage(page?: string) {
  const requestedPage = Number.parseInt(page || '1', 10);
  return Number.isFinite(requestedPage)
    ? Math.min(Math.max(requestedPage, 1), totalPages)
    : 1;
}

export async function generateMetadata({ searchParams }: BlogProps) {
  const currentPage = resolvePage((await searchParams).page);
  return buildPageMetadata({
    path: currentPage === 1 ? '/blog' : `/blog?page=${currentPage}`,
    title: currentPage === 1
      ? 'ციფრული სტომატოლოგია და აპარატურის მიმოხილვები'
      : `სტომატოლოგიური ბლოგი · გვერდი ${currentPage}`,
    description:
      'როგორ შევარჩიოთ სტომატოლოგიური აპარატურა? გაეცანით Eighteeth-ისა და Hager-ის მოწყობილობებს, მონტაჟისა და კლინიკის აღჭურვის გზამკვლევებს.',
    keywords: ['dental blog georgia', 'სტომატოლოგიური ბლოგი', 'Medical Line blog'],
  });
}

export default async function BlogPage({ searchParams }: BlogProps) {
  const currentPage = resolvePage((await searchParams).page);
  const startIndex = (currentPage - 1) * ARTICLES_PER_PAGE;
  const visibleArticles = allArticles.slice(startIndex, startIndex + ARTICLES_PER_PAGE);

  const blogSchema = {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    '@id': siteConfig.url + '/blog#blog',
    inLanguage: 'ka-GE',
    publisher: { '@id': siteConfig.url + '/#organization' },
    blogPost: visibleArticles.map(post => ({
      '@type': 'BlogPosting',
      '@id': siteConfig.url + '/blog/' + post.slug + '#article',
      headline: post.title,
      url: siteConfig.url + '/blog/' + post.slug,
    })),
    name: `${siteConfig.name} Blog`,
    description:
      'სტატიები სტომატოლოგიურ აპარატურაზე, ციფრულ სტომატოლოგიაზე და კლინიკური პრაქტიკის გაუმჯობესებაზე.',
    url: `${siteConfig.url}/blog`,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(blogSchema).replace(/</g, '\\u003c') }}
      />
      <BlogClient
        blogArticles={visibleArticles}
        currentPage={currentPage}
        totalPages={totalPages}
      />
    </>
  );
}
