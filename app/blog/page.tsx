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
      'როგორ შევარჩიოთ სტომატოლოგიური აპარატურა? გაეცანით მოწყობილობების შედარებებს, ციფრულ ტექნოლოგიებსა და პრაქტიკულ რჩევებს კლინიკებისთვის.',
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
    name: `${siteConfig.name} Blog`,
    description:
      'სტატიები სტომატოლოგიურ აპარატურაზე, ციფრულ სტომატოლოგიაზე და კლინიკური პრაქტიკის გაუმჯობესებაზე.',
    url: `${siteConfig.url}/blog`,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(blogSchema) }}
      />
      <BlogClient
        blogArticles={visibleArticles}
        currentPage={currentPage}
        totalPages={totalPages}
      />
    </>
  );
}
