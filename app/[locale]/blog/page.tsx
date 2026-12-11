import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { ButtonLink } from '@/components/ButtonLink';
import { PageHeader } from '@/components/PageHeader';
import { getDictionary } from '@/content';
import { BLOG_POSTS } from '@/content/blog';
import { getLocalizedOrigins } from '@/lib/origins';
import { buildPageMetadata, DEFAULT_LAST_UPDATED_ISO } from '@/lib/seo';
import { isValidLocale, type Locale, localizePath } from '@/lib/site.config';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const activeLocale: Locale = isValidLocale(locale) ? locale : 'en';
  const dict = getDictionary(activeLocale);

  return buildPageMetadata({
    locale: activeLocale,
    path: '/blog',
    title: dict.pages.blog.metaTitle,
    description: dict.pages.blog.metaDescription,
  });
}

export default async function BlogPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const activeLocale: Locale = isValidLocale(locale) ? locale : 'en';
  const dict = getDictionary(activeLocale);
  const copy = dict.pages.blog;
  const featuredOrigins = getLocalizedOrigins(dict).slice(0, 4);

  return (
    <div>
      <PageHeader
        locale={activeLocale}
        dict={dict}
        breadcrumbs={[{ label: dict.header.nav.blog }]}
        currentPath="/blog"
        eyebrow={copy.eyebrow}
        title={copy.title}
        intro={copy.intro}
        lastUpdatedIso={DEFAULT_LAST_UPDATED_ISO}
        lastUpdatedLabel={copy.lastUpdatedLabel}
        actions={
          <>
            <ButtonLink href={localizePath(activeLocale, '/request-quote')} variant="primary">
              {dict.common.requestQuoteCta}
            </ButtonLink>
            <ButtonLink
              href={localizePath(activeLocale, '/sample-request')}
              variant="secondary-dark"
            >
              {dict.common.requestSampleCta}
            </ButtonLink>
          </>
        }
      />

      <section className="bg-cream py-14 text-espresso sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl text-espresso sm:text-4xl">{copy.latestHeading}</h2>

          {activeLocale !== 'en' && (
            <p className="mt-4 rounded-[4px] border border-espresso/20 bg-espresso/[0.04] px-4 py-3 text-sm font-medium text-espresso">
              {dict.common.englishNotice}
            </p>
          )}

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {BLOG_POSTS.map((post) => (
              <Link
                key={post.slug}
                href={localizePath(activeLocale, `/blog/${post.slug}`)}
                className="group flex flex-col justify-between rounded-[4px] border border-espresso/20 p-6 transition-colors duration-150 hover:border-espresso hover:bg-espresso hover:text-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-espresso"
              >
                <div>
                  <p className="text-xs font-bold tracking-[0.04em] opacity-75">
                    {post.category} · {post.publishedAt} · {post.readTime}
                  </p>
                  <h3 className="mt-3 text-2xl leading-snug">{post.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed opacity-85">{post.summary}</p>
                </div>

                <div className="mt-6 border-t border-espresso/10 pt-4 group-hover:border-cream/15">
                  <p className="text-xs font-bold opacity-85">{post.author.name}</p>
                  <p className="text-xs opacity-70">{post.author.role}</p>
                  <span className="mt-3 inline-flex items-center gap-2 text-sm font-bold text-espresso group-hover:text-gold">
                    <span>{dict.common.readArticle}</span>
                    <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                  </span>
                </div>
              </Link>
            ))}
          </div>

          <div className="mt-14 border-t border-espresso/15 pt-10">
            <h2 className="text-2xl text-espresso">{copy.featuredOriginsHeading}</h2>
            <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {featuredOrigins.map((origin) => (
                <li key={origin.slug}>
                  <Link
                    href={localizePath(activeLocale, `/origins/${origin.slug}`)}
                    className="flex min-h-[52px] items-center justify-between rounded-[4px] border border-espresso/20 px-4 py-3 text-base font-bold text-espresso transition-colors duration-150 hover:border-espresso hover:bg-espresso hover:text-cream"
                  >
                    <span>{origin.name}</span>
                    <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
