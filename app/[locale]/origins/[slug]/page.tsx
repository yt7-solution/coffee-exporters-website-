import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { ButtonLink } from '@/components/ButtonLink';
import { getDictionary } from '@/content';
import { getLatestBlogPosts } from '@/content/blog';
import { ETHIOPIAN_ORIGINS, getLocalizedOriginBySlug } from '@/lib/origins';
import { buildBreadcrumbJsonLd, buildPageMetadata } from '@/lib/seo';
import {
  isValidLocale,
  type Locale,
  localizePath,
  SUPPORTED_LOCALES,
} from '@/lib/site.config';

export function generateStaticParams() {
  return SUPPORTED_LOCALES.flatMap((locale) =>
    ETHIOPIAN_ORIGINS.map((origin) => ({
      locale,
      slug: origin.slug,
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
  const origin = getLocalizedOriginBySlug(slug, dict);

  if (!origin) {
    return buildPageMetadata({
      locale: activeLocale,
      path: `/origins/${slug}`,
      title: dict.pages.originDetail.metaTitleFallback,
      description: dict.pages.originDetail.metaDescriptionFallback,
    });
  }

  return buildPageMetadata({
    locale: activeLocale,
    path: `/origins/${origin.slug}`,
    title: `${origin.name} ${dict.pages.originDetail.titleSuffix}`,
    description: `${origin.name} (${origin.region}): ${origin.oneLineFlavor} ${origin.altitude}, ${origin.process}.`,
  });
}

export default async function OriginDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const activeLocale: Locale = isValidLocale(locale) ? locale : 'en';
  const dict = getDictionary(activeLocale);
  const copy = dict.pages.originDetail;
  const specLabels = dict.origins.specLabels;
  const origin = getLocalizedOriginBySlug(slug, dict);

  if (!origin) {
    notFound();
  }

  const specRows = [
    { label: specLabels.altitude, value: origin.specs.altitude },
    { label: specLabels.process, value: origin.specs.process },
    { label: specLabels.typicalGrade, value: origin.specs.typicalGrade },
    { label: specLabels.screenSize, value: origin.specs.screenSize },
    { label: specLabels.moisture, value: origin.specs.moisture },
    { label: specLabels.harvestSeason, value: origin.specs.harvestSeason },
    { label: specLabels.packaging, value: origin.specs.packaging },
  ];

  const relatedOrigins = origin.relatedSlugs
    .map((relSlug) => getLocalizedOriginBySlug(relSlug, dict))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  const relatedPosts = getLatestBlogPosts(2);

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: dict.header.nav.home, path: localizePath(activeLocale, '/') },
    { name: dict.header.nav.origins, path: localizePath(activeLocale, '/origins') },
    { name: origin.name, path: localizePath(activeLocale, `/origins/${origin.slug}`) },
  ]);

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: origin.faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <section className="bg-espresso py-14 text-cream sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav aria-label={dict.common.breadcrumbLabel} className="mb-6 text-sm text-cream/80">
            <ol className="flex flex-wrap items-center gap-2">
              <li>
                <Link
                  href={localizePath(activeLocale, '/')}
                  className="underline decoration-cream/30 underline-offset-4 transition-colors duration-150 hover:text-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                >
                  {dict.header.nav.home}
                </Link>
              </li>
              <li aria-hidden="true" className="text-cream/40">
                /
              </li>
              <li>
                <Link
                  href={localizePath(activeLocale, '/origins')}
                  className="underline decoration-cream/30 underline-offset-4 transition-colors duration-150 hover:text-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                >
                  {dict.header.nav.origins}
                </Link>
              </li>
              <li aria-hidden="true" className="text-cream/40">
                /
              </li>
              <li aria-current="page" className="font-bold text-gold">
                {origin.name}
              </li>
            </ol>
          </nav>

          <p className="text-xs font-bold tracking-[0.14em] text-gold uppercase">
            {origin.region}
          </p>
          <h1 className="mt-3 max-w-3xl text-4xl leading-[1.1] text-cream sm:text-5xl">
            {origin.name} {copy.titleSuffix}
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-cream/90 sm:text-lg">
            {origin.summary}
          </p>

          <p className="mt-4 text-xs font-semibold tracking-[0.04em] text-cream/75">
            {dict.common.lastUpdatedLabel}{' '}
            <time dateTime={origin.lastUpdated} className="text-gold">
              {origin.lastUpdatedLabel}
            </time>
          </p>

          <div className="mt-8 flex flex-wrap gap-4">
            <ButtonLink
              href={localizePath(activeLocale, `/request-quote?origin=${origin.slug}`)}
              variant="primary"
            >
              {dict.common.requestQuoteCta}
            </ButtonLink>
            <ButtonLink
              href={localizePath(activeLocale, `/sample-request?origin=${origin.slug}`)}
              variant="secondary-dark"
            >
              {copy.requestSampleBtn}
            </ButtonLink>
          </div>
        </div>
      </section>

      <section className="bg-cream py-14 text-espresso sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <h2 className="text-2xl text-espresso sm:text-3xl">{copy.specSheetHeading}</h2>
              <div className="mt-5 overflow-x-auto rounded-[4px] border border-espresso/20">
                <table className="w-full border-collapse text-start text-sm sm:text-base">
                  <thead className="bg-espresso text-cream">
                    <tr>
                      <th scope="col" className="px-5 py-3.5 text-start font-bold">
                        {specLabels.specColumn}
                      </th>
                      <th scope="col" className="px-5 py-3.5 text-start font-bold">
                        {specLabels.valueColumn}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-espresso/15">
                    {specRows.map((row) => (
                      <tr key={row.label}>
                        <th
                          scope="row"
                          className="w-44 px-5 py-4 text-start font-bold text-espresso"
                        >
                          {row.label}
                        </th>
                        <td className="px-5 py-4 text-espresso/85 tabular-nums">{row.value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="lg:col-span-5">
              <h2 className="text-2xl text-espresso sm:text-3xl">{copy.flavorNotesHeading}</h2>
              <p className="mt-3 text-sm leading-relaxed text-espresso/80">
                {copy.flavorNotesIntroPrefix} {origin.name} {copy.flavorNotesIntroSuffix}
              </p>
              <ul className="mt-5 divide-y divide-espresso/15 border-y border-espresso/15">
                {origin.flavorNotes.map((note, idx) => (
                  <li
                    key={note}
                    className="flex items-center justify-between py-3.5 text-base font-semibold text-espresso"
                  >
                    <span>{note}</span>
                    <span className="text-xs font-bold tracking-[0.08em] text-espresso/50 tabular-nums">
                      0{idx + 1}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-16 border-t border-espresso/15 pt-12">
            <h2 className="text-2xl text-espresso sm:text-3xl">
              {origin.name} {copy.faqHeadingSuffix}
            </h2>
            <dl className="mt-6 grid gap-6 md:grid-cols-3">
              {origin.faqs.map((faq) => (
                <div
                  key={faq.question}
                  className="rounded-[4px] border border-espresso/15 p-6"
                >
                  <dt className="font-display text-xl leading-snug text-espresso">
                    {faq.question}
                  </dt>
                  <dd className="mt-3 text-sm leading-relaxed text-espresso/85">
                    {faq.answer}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="mt-16 border-t border-espresso/15 pt-12">
            <h2 className="text-2xl text-espresso sm:text-3xl">{copy.relatedOriginsHeading}</h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              {relatedOrigins.map((rel) => (
                <Link
                  key={rel.slug}
                  href={localizePath(activeLocale, `/origins/${rel.slug}`)}
                  className="group flex flex-col justify-between rounded-[4px] border border-espresso/20 p-5 transition-colors duration-150 hover:border-espresso hover:bg-espresso hover:text-cream"
                >
                  <div>
                    <h3 className="text-2xl">{rel.name}</h3>
                    <p className="mt-2 text-sm opacity-85">{rel.oneLineFlavor}</p>
                  </div>
                  <p className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold group-hover:text-gold">
                    <span>
                      {dict.common.explorePrefix} {rel.name}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
                  </p>
                </Link>
              ))}
            </div>
          </div>

          <div className="mt-12 border-t border-espresso/15 pt-10">
            <h2 className="text-xl text-espresso sm:text-2xl">{copy.relatedNotesHeading}</h2>
            <ul className="mt-4 grid gap-4 sm:grid-cols-2">
              {relatedPosts.map((post) => (
                <li key={post.slug}>
                  <Link
                    href={localizePath(activeLocale, `/blog/${post.slug}`)}
                    className="flex items-center justify-between gap-4 rounded-[4px] border border-espresso/15 px-5 py-4 font-bold text-espresso transition-colors duration-150 hover:border-espresso hover:bg-espresso hover:text-cream"
                  >
                    <span>{post.title}</span>
                    <ArrowRight className="h-4 w-4 shrink-0 rtl:rotate-180" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-12 border-t border-espresso/15 pt-8">
            <Link
              href={localizePath(activeLocale, '/origins')}
              className="inline-flex min-h-[52px] items-center gap-2 rounded-[4px] border-2 border-espresso px-6 py-3 text-base font-bold text-espresso transition-colors duration-150 hover:bg-espresso hover:text-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-espresso"
            >
              <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
              <span>{dict.common.backToOrigins}</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
