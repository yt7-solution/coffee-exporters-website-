import type { MetadataRoute } from 'next';
import { BLOG_POSTS } from '@/content/blog';
import { ETHIOPIAN_ORIGINS } from '@/lib/origins';
import { DEFAULT_LAST_UPDATED_ISO, getBaseUrl } from '@/lib/seo';
import { localizePath, SUPPORTED_LOCALES } from '@/lib/site.config';

const STATIC_PUBLIC_PATHS = [
  '/',
  '/about',
  '/products/green-coffee',
  '/origins',
  '/request-quote',
  '/sample-request',
  '/trust',
  '/eudr',
  '/shipping-and-incoterms',
  '/faq',
  '/blog',
  '/contact',
  '/privacy',
  '/terms',
];

function buildAlternates(baseUrl: string, path: string): Record<string, string> {
  const languages: Record<string, string> = {};
  for (const locale of SUPPORTED_LOCALES) {
    languages[locale] = `${baseUrl}${localizePath(locale, path)}`;
  }
  languages['x-default'] = `${baseUrl}${localizePath('en', path)}`;
  return languages;
}

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getBaseUrl();
  const entries: MetadataRoute.Sitemap = [];

  for (const locale of SUPPORTED_LOCALES) {
    for (const path of STATIC_PUBLIC_PATHS) {
      entries.push({
        url: `${baseUrl}${localizePath(locale, path)}`,
        lastModified: DEFAULT_LAST_UPDATED_ISO,
        changeFrequency: path === '/' ? 'daily' : 'weekly',
        priority: path === '/' ? 1 : 0.7,
        alternates: {
          languages: buildAlternates(baseUrl, path),
        },
      });
    }

    for (const origin of ETHIOPIAN_ORIGINS) {
      const originPath = `/origins/${origin.slug}`;
      entries.push({
        url: `${baseUrl}${localizePath(locale, originPath)}`,
        lastModified: origin.lastUpdated,
        changeFrequency: 'weekly',
        priority: 0.8,
        alternates: {
          languages: buildAlternates(baseUrl, originPath),
        },
      });
    }

    for (const post of BLOG_POSTS) {
      const postPath = `/blog/${post.slug}`;
      entries.push({
        url: `${baseUrl}${localizePath(locale, postPath)}`,
        lastModified: post.updatedAt ?? post.publishedAt,
        changeFrequency: 'monthly',
        priority: 0.6,
        alternates: {
          languages: buildAlternates(baseUrl, postPath),
        },
      });
    }
  }

  return entries;
}
