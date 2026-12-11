import type { Metadata } from 'next';
import {
  type Locale,
  localizePath,
  siteConfig,
  SUPPORTED_LOCALES,
} from './site.config';

export const DEFAULT_LAST_UPDATED_ISO = '2026-12-01';
export const DEFAULT_LAST_UPDATED_LABEL = 'December 1, 2026';

export function getBaseUrl(): string {
  const raw = process.env.APP_URL?.trim();
  if (raw && (raw.startsWith('https://') || raw.startsWith('http://'))) {
    return raw.replace(/\/+$/, '');
  }
  return 'https://bunaridge.example';
}

export function clampText(text: string, maxLength: number): string {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (cleaned.length <= maxLength) {
    return cleaned;
  }
  const sliced = cleaned.slice(0, maxLength - 1);
  const lastSpace = sliced.lastIndexOf(' ');
  const safeSlice = lastSpace > Math.floor(maxLength * 0.6) ? sliced.slice(0, lastSpace) : sliced;
  return `${safeSlice.trim()}…`;
}

export function formatPageTitle(rawTitle: string): string {
  const trimmed = rawTitle.replace(/\s+/g, ' ').trim();
  const suffix = ' | Buna Ridge';
  if (trimmed.toLowerCase().includes('buna ridge')) {
    return clampText(trimmed, 60);
  }
  if (trimmed.length + suffix.length <= 60) {
    return `${trimmed}${suffix}`;
  }
  return clampText(trimmed, 60);
}

const OG_LOCALE_MAP: Record<Locale, string> = {
  en: 'en_US',
  am: 'am_ET',
  ar: 'ar_SA',
  de: 'de_DE',
  zh: 'zh_CN',
};

export interface PageMetadataInput {
  locale: Locale;
  path: string;
  title: string;
  description: string;
  type?: 'website' | 'article';
  publishedTime?: string;
  modifiedTime?: string;
  authors?: string[];
}

export function buildPageMetadata({
  locale,
  path,
  title,
  description,
  type = 'website',
  publishedTime,
  modifiedTime,
  authors,
}: PageMetadataInput): Metadata {
  const baseUrl = getBaseUrl();
  const normalizedPath = path === '/' ? '' : path.startsWith('/') ? path : `/${path}`;
  const canonicalPath = localizePath(locale, normalizedPath || '/');
  const canonicalUrl = `${baseUrl}${canonicalPath}`;

  const languageAlternates: Record<string, string> = {};
  for (const loc of SUPPORTED_LOCALES) {
    languageAlternates[loc] = `${baseUrl}${localizePath(loc, normalizedPath || '/')}`;
  }
  languageAlternates['x-default'] = `${baseUrl}${localizePath('en', normalizedPath || '/')}`;

  const finalTitle = formatPageTitle(title);
  const finalDescription = clampText(description, 155);
  const ogImageUrl = siteConfig.HERO_POSTER_URL;

  return {
    title: {
      absolute: finalTitle,
    },
    description: finalDescription,
    alternates: {
      canonical: canonicalUrl,
      languages: languageAlternates,
    },
    openGraph: {
      title: finalTitle,
      description: finalDescription,
      url: canonicalUrl,
      siteName: siteConfig.name,
      locale: OG_LOCALE_MAP[locale],
      alternateLocale: SUPPORTED_LOCALES.filter((l) => l !== locale).map((l) => OG_LOCALE_MAP[l]),
      type,
      ...(publishedTime ? { publishedTime } : {}),
      ...(modifiedTime ? { modifiedTime } : {}),
      ...(authors && authors.length > 0 ? { authors } : {}),
      images: [
        {
          url: ogImageUrl,
          width: 1920,
          height: 1080,
          alt: `${siteConfig.name} — Ethiopian green coffee export`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: finalTitle,
      description: finalDescription,
      images: [ogImageUrl],
    },
  };
}

export function buildOrganizationJsonLd() {
  const baseUrl = getBaseUrl();
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: siteConfig.name,
    url: baseUrl,
    logo: `${baseUrl}${siteConfig.LOGO_URL}`,
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Addis Ababa',
      addressCountry: 'ET',
    },
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: siteConfig.contact.phone,
      email: siteConfig.contact.email,
      contactType: 'sales',
      areaServed: 'Worldwide',
      availableLanguage: ['English', 'Amharic', 'Arabic', 'German', 'Chinese'],
    },
  };
}

export function buildWebSiteJsonLd() {
  const baseUrl = getBaseUrl();
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: siteConfig.name,
    url: baseUrl,
    inLanguage: [...SUPPORTED_LOCALES],
  };
}

export function buildHeroVideoJsonLd() {
  const baseUrl = getBaseUrl();
  return {
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    name: 'Ethiopian coffee, traced from farm to port — Buna Ridge Coffee Export',
    description:
      'Overview of Ethiopian highland coffee washing, grading, and green export preparation for international roasters and importers.',
    thumbnailUrl: [siteConfig.HERO_POSTER_URL],
    contentUrl: siteConfig.HERO_VIDEO_URL,
    uploadDate: '2026-10-01T00:00:00Z',
    publisher: {
      '@type': 'Organization',
      name: siteConfig.name,
      logo: {
        '@type': 'ImageObject',
        url: `${baseUrl}${siteConfig.LOGO_URL}`,
      },
    },
  };
}

export interface BreadcrumbJsonLdItem {
  name: string;
  path: string;
}

export function buildBreadcrumbJsonLd(items: BreadcrumbJsonLdItem[]) {
  const baseUrl = getBaseUrl();
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: `${baseUrl}${item.path}`,
    })),
  };
}

export interface ArticleJsonLdInput {
  locale: Locale;
  slug: string;
  title: string;
  description: string;
  publishedAt: string;
  updatedAt: string;
  authorName: string;
  authorRole: string;
}

export function buildArticleJsonLd({
  locale,
  slug,
  title,
  description,
  publishedAt,
  updatedAt,
  authorName,
  authorRole,
}: ArticleJsonLdInput) {
  const baseUrl = getBaseUrl();
  const articleUrl = `${baseUrl}${localizePath(locale, `/blog/${slug}`)}`;
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: title,
    description,
    datePublished: publishedAt,
    dateModified: updatedAt,
    image: [siteConfig.HERO_POSTER_URL],
    author: {
      '@type': 'Person',
      name: authorName,
      jobTitle: authorRole,
    },
    publisher: {
      '@type': 'Organization',
      name: siteConfig.name,
      logo: {
        '@type': 'ImageObject',
        url: `${baseUrl}${siteConfig.LOGO_URL}`,
      },
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': articleUrl,
    },
  };
}
