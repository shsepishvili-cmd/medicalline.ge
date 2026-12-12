import type { Metadata } from 'next';

export const siteConfig = {
  name: 'Medical Line Georgia',
  shortName: 'Medical Line',
  url: 'https://medicalline.ge',
  title: 'სტომატოლოგიური აპარატურა და ციფრული ტექნოლოგიები | Medical Line Georgia',
  description:
    'სტომატოლოგიური კლინიკებისა და ლაბორატორიების აღჭურვა საქართველოში. Eighteeth-ის, Hager-ისა და სხვა ბრენდების აპარატურა, მონტაჟი, ტრენინგი და ტექნიკური მხარდაჭერა.',
  ogImage: '/images/cover.png',
  phone: '+995514011116',
  email: 'ltdmedicalline@gmail.com',
  address: 'დავით ჯაბიძის #8, თბილისი, საქართველო',
  locale: 'ka_GE',
  keywords: [
    'სტომატოლოგიური აპარატურა',
    'ინტრაორალური სკანერი',
    'CBCT',
    'დენტალური ტომოგრაფი',
    'ენდომოტორი',
    'აპექს ლოკატორი',
    'სტომატოლოგიური მიკროსკოპი',
    'Dental equipment Georgia',
    'Medical Line Georgia',
    'Eighteeth Georgia',
  ],
};

export function absoluteUrl(path = '/') {
  if (!path || path === '/') return siteConfig.url;
  return path.startsWith('http') ? path : `${siteConfig.url}${path}`;
}

export function absoluteImageUrl(path?: string) {
  return absoluteUrl(path || siteConfig.ogImage);
}

type PageMetadataInput = {
  path: string;
  title: string;
  description: string;
  image?: string;
  keywords?: string[];
  type?: 'website' | 'article';
};

export function buildPageMetadata({
  path,
  title,
  description,
  image,
  keywords = [],
  type = 'website',
}: PageMetadataInput): Metadata {
  const fullTitle = title.includes(siteConfig.shortName)
    ? title
    : `${title} | ${siteConfig.shortName}`;
  const canonical = absoluteUrl(path);
  const ogImage = absoluteImageUrl(image);

  return {
    title: fullTitle,
    description,
    keywords: [...siteConfig.keywords, ...keywords],
    alternates: {
      canonical,
    },
    openGraph: {
      title: fullTitle,
      description,
      url: canonical,
      siteName: siteConfig.name,
      locale: siteConfig.locale,
      type,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: fullTitle,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
      images: [ogImage],
    },
  };
}

export function organizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${siteConfig.url}/#organization`,
    name: siteConfig.name,
    legalName: 'შპს მედიქალ ლაინ ჯორჯია',
    description: siteConfig.description,
    knowsAbout: ['სტომატოლოგიური აპარატურის მონტაჟი და ტექნიკური მომსახურება', 'დენტალური ტომოგრაფია (CBCT)', 'ინტრაორალური სკანირება', 'დენტალური CAD/CAM სისტემები', 'სტომატოლოგიური მიკროსკოპები'],
    alternateName: [siteConfig.shortName, 'მედიქალ ლაინ', 'მედიქალ ლაინ ჯორჯია'],
    url: siteConfig.url,
    logo: absoluteImageUrl('/images/ml-logo.png'),
    image: absoluteImageUrl('/images/cover.png'),
    telephone: siteConfig.phone,
    email: siteConfig.email,
    identifier: {
      '@type': 'PropertyValue',
      propertyID: 'Georgian company identification number',
      value: '417893569',
    },
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'დავით ჯაბიძის #8',
      addressLocality: 'Tbilisi',
      addressRegion: 'Tbilisi',
      addressCountry: 'GE',
    },
    areaServed: {
      '@type': 'Country',
      name: 'Georgia',
    },
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: siteConfig.phone,
      contactType: 'sales and customer service',
      availableLanguage: ['ka', 'en'],
      areaServed: 'GE',
    },
    sameAs: [
      'https://www.facebook.com/medicalline.ge',
      'https://www.instagram.com/medicalgeorgialtd',
      'https://www.tiktok.com/@medicalline',
    ],
  };
}

export function localBusinessSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    '@id': `${siteConfig.url}/#localbusiness`,
    name: siteConfig.name,
    parentOrganization: { '@id': `${siteConfig.url}/#organization` },
    url: siteConfig.url,
    image: absoluteImageUrl('/images/cover.png'),
    logo: absoluteImageUrl('/images/ml-logo.png'),
    telephone: siteConfig.phone,
    email: siteConfig.email,
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'დავით ჯაბიძის #8',
      addressLocality: 'Tbilisi',
      addressRegion: 'Tbilisi',
      addressCountry: 'GE',
    },
    areaServed: {
      '@type': 'Country',
      name: 'Georgia',
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        opens: '10:00',
        closes: '18:00',
      },
    ],
  };
}

export function websiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: siteConfig.name,
    url: siteConfig.url,
    inLanguage: 'ka-GE',
    publisher: {
      '@id': `${siteConfig.url}/#organization`,
    },
  };
}
