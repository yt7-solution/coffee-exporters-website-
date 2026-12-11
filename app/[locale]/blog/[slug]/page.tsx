import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { ButtonLink } from '@/components/ButtonLink';
import { getDictionary } from '@/content';
import { BLOG_POSTS, getBlogPostBySlug } from '@/content/blog';
import { getLocalizedOriginBySlug } from '@/lib/origins';
import { buildArticleJsonLd, buildBreadcrumbJsonLd, buildPageMetadata } from '@/lib/seo';
import {
  isValidLocale,
  type Locale,
  localizePath,
  SUPPORTED_LOCALES,
} from '@/lib/site.config';

export function generateStaticParams() {
  return SUPPORTED_LOCALES.flatMap((locale) =>
    BLOG_POSTS.map((post) => ({
      locale,
      slug: post.slug,
    }))
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const activeLocale: Locale = isValidLocale(locale) ? locale : 'en';
  const dict = getDictionary(activeLocale);
  const post = getBlogPostBySlug(slug);

  if (!post) {
    return buildPageMetadata({
      locale: activeLocale,
      path: `/blog/${slug}`,
      title: dict.pages.blogDetail.metaTitleFallback,
      description: dict.pages.blogDetail.metaDescriptionFallback,
    });
  }

  return buildPageMetadata({
    locale: activeLocale,
    path: `/blog/${post.slug}`,
    title: post.metaTitle,
    description: post.metaDescription,
    type: 'article',
    publishedTime: post.publishedAt,
    modifiedTime: post.updatedAt,
    authors: [post.author.name],
  });
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const activeLocale: Locale = isValidLocale(locale) ? locale : 'en';
  const dict = getDictionary(activeLocale);
  const copy = dict.pages.blogDetail;
  const post = getBlogPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const relatedPosts = BLOG_POSTS.filter((item) => item.slug !== post.slug);
  const relatedOrigins = post.relatedOriginSlugs
    .map((originSlug) => getLocalizedOriginBySlug(originSlug, dict))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: dict.header.nav.home, path: localizePath(activeLocale, '/') },
    { name: dict.header.nav.blog, path: localizePath(activeLocale, '/blog') },
    { name: post.metaTitle, path: localizePath(activeLocale, `/blog/${post.slug}`) },
  ]);

  const articleJsonLd = buildArticleJsonLd({
    locale: activeLocale,
    slug: post.slug,
    title: post.title,
    description: post.metaDescription,
    publishedAt: post.publishedAt,
    updatedAt: post.updatedAt,
    authorName: post.author.name,
    authorRole: post.author.role,
  });

  return (
    <article>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />

      <header className="bg-espresso py-14 text-cream sm:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <nav aria-label={dict.common.breadcrumbLabel} className="mb-6 text-sm text-cream/80">
            <ol className="flex flex-wrap items-center gap-2">
              <li>
                <Link
                  href={localizePath(activeLocale, '/')}
                  className="underline decoration-cream/30 underline-offset-4 hover:text-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                >
                  {dict.header.nav.home}
                </Link>
              </li>
              <li aria-hidden="true" className="text-cream/40">
                /
              </li>
              <li>
                <Link
                  href={localizePath(activeLocale, '/blog')}
                  className="underline decoration-cream/30 underline-offset-4 hover:text-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                >
                  {dict.header.nav.blog}
                </Link>
              </li>
              <li aria-hidden="true" className="text-cream/40">
                /
              </li>
              <li aria-current="page" className="font-bold text-gold">
                {post.category}
              </li>
            </ol>
          </nav>

          <p className="text-xs font-bold tracking-[0.1em] text-gold uppercase">
            {post.category} · {post.publishedAt} · {post.readTime}
          </p>
          <h1 className="mt-3 text-4xl leading-[1.12] text-cream sm:text-5xl">
            {post.title}
          </h1>
          <p className="mt-5 text-base leading-relaxed text-cream/90 sm:text-lg">
            {post.summary}
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-cream/15 pt-5 text-sm">
            <div>
              <p className="font-bold text-cream">{post.author.name}</p>
              <p className="text-xs text-cream/75">{post.author.role}</p>
            </div>
            <p className="text-xs font-semibold text-cream/75">
              {dict.common.lastUpdatedLabel}{' '}
              <time dateTime={post.updatedAt} className="text-gold">
                {post.updatedAtLabel}
              </time>
            </p>
          </div>
        </div>
      </header>

      <section className="bg-cream py-14 text-espresso sm:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          {activeLocale !== 'en' && (
            <p className="mb-8 rounded-[4px] border border-espresso/20 bg-espresso/[0.04] px-4 py-3 text-sm font-medium text-espresso">
              {dict.common.englishNotice}
            </p>
          )}

          <div className="space-y-10">
            {post.sections.map((section) => (
              <section key={section.heading} className="space-y-4">
                <h2 className="text-2xl text-espresso sm:text-3xl">{section.heading}</h2>
                {section.paragraphs.map((paragraph, pIdx) => (
                  <p key={pIdx} className="text-base leading-[1.75] text-espresso/90">
                    {paragraph}
                  </p>
                ))}
              </section>
            ))}
          </div>

          <div className="mt-14 border-t border-espresso/15 pt-10">
            <h2 className="text-2xl text-espresso">{copy.relatedNotesHeading}</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {relatedPosts.map((related) => (
                <Link
                  key={related.slug}
                  href={localizePath(activeLocale, `/blog/${related.slug}`)}
                  className="group flex flex-col justify-between rounded-[4px] border border-espresso/20 p-5 transition-colors duration-150 hover:border-espresso hover:bg-espresso hover:text-cream"
                >
                  <div>
                    <p className="text-xs font-bold opacity-70">{related.category}</p>
                    <h3 className="mt-2 text-xl leading-snug">{related.title}</h3>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold group-hover:text-gold">
                    <span>{copy.readBriefing}</span>
                    <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                  </span>
                </Link>
              ))}
            </div>
          </div>

          <div className="mt-10 border-t border-espresso/15 pt-8">
            <h2 className="text-xl text-espresso">{copy.relatedOriginsHeading}</h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-3">
              {relatedOrigins.map((origin) => (
                <li key={origin.slug}>
                  <Link
                    href={localizePath(activeLocale, `/origins/${origin.slug}`)}
                    className="flex min-h-[48px] items-center justify-between rounded-[4px] border border-espresso/20 px-4 py-2.5 text-sm font-bold text-espresso transition-colors duration-150 hover:border-espresso hover:bg-espresso hover:text-cream"
                  >
                    <span>{origin.name}</span>
                    <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-espresso/15 pt-8">
            <Link
              href={localizePath(activeLocale, '/blog')}
              className="inline-flex min-h-[52px] items-center gap-2 rounded-[4px] border-2 border-espresso px-6 py-3 text-base font-bold text-espresso transition-colors duration-150 hover:bg-espresso hover:text-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-espresso"
            >
              <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
              <span>{dict.common.backToBlog}</span>
            </Link>

            <ButtonLink href={localizePath(activeLocale, '/request-quote')} variant="primary">
              {dict.common.requestQuoteCta}
            </ButtonLink>
          </div>
        </div>
      </section>
    </article>
  );
}
