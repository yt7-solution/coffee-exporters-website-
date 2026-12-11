import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { SiteDictionary } from '@/content/dictionaries/types';
import { getLatestBlogPosts } from '@/content/blog';
import { type Locale, localizePath } from '@/lib/site.config';

interface InsightsSectionProps {
  locale: Locale;
  dict: SiteDictionary;
}

export function InsightsSection({ locale, dict }: InsightsSectionProps) {
  const posts = getLatestBlogPosts(3);
  const copy = dict.home.insights;

  return (
    <section
      aria-labelledby="insights-heading"
      className="border-b border-espresso/15 bg-cream py-16 text-espresso sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold tracking-[0.14em] text-espresso/70 uppercase">
              {copy.eyebrow}
            </p>
            <h2
              id="insights-heading"
              className="mt-2 text-[clamp(2rem,3.6vw,3rem)] leading-[1.12] text-espresso"
            >
              {copy.heading}
            </h2>
            {locale !== 'en' && (
              <p className="mt-2 text-xs font-semibold text-espresso/70">
                {dict.common.englishNotice}
              </p>
            )}
          </div>

          <Link
            href={localizePath(locale, '/blog')}
            className="inline-flex min-h-[44px] items-center gap-2 text-base font-bold text-espresso underline decoration-gold decoration-2 underline-offset-8 transition-colors duration-150 hover:text-espresso/75 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-espresso"
          >
            <span>{copy.allArticlesLink}</span>
            <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
          </Link>
        </div>

        <ul className="mt-10 grid gap-6 md:grid-cols-3">
          {posts.map((post) => (
            <li key={post.slug}>
              <Link
                href={localizePath(locale, `/blog/${post.slug}`)}
                className="group flex h-full flex-col justify-between rounded-[4px] border border-espresso/15 bg-cream p-6 transition-colors duration-150 hover:border-espresso hover:bg-espresso hover:text-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-espresso"
              >
                <div>
                  <p className="text-xs font-bold tracking-[0.04em] text-espresso/70 transition-colors duration-150 group-hover:text-gold">
                    {post.category} · {post.publishedAt} · {post.readTime}
                  </p>
                  <h3 className="mt-3 text-2xl leading-snug text-espresso transition-colors duration-150 group-hover:text-cream">
                    {post.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-espresso/80 transition-colors duration-150 group-hover:text-cream/85">
                    {post.summary}
                  </p>
                </div>

                <span className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-espresso transition-colors duration-150 group-hover:text-gold">
                  <span>{copy.readArticle}</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
