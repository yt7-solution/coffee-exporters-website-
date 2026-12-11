import type { MetadataRoute } from 'next';
import { getBaseUrl } from '@/lib/seo';
import { isDemoMode } from '@/lib/site.config';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = getBaseUrl();

  if (isDemoMode) {
    return {
      rules: {
        userAgent: '*',
        disallow: '/',
      },
    };
  }

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/admin', '/admin/', '/api/'],
      },
      {
        userAgent: ['GPTBot', 'ClaudeBot', 'PerplexityBot'],
        allow: '/',
        disallow: ['/admin', '/admin/', '/api/'],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
