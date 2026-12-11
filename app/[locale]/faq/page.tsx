import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { ButtonLink } from '@/components/ButtonLink';
import { PageHeader } from '@/components/PageHeader';
import { getDictionary } from '@/content';
import { buildPageMetadata } from '@/lib/seo';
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
    path: '/faq',
    title: dict.pages.faq.metaTitle,
    description: dict.pages.faq.metaDescription,
  });
}

export default async function FaqPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const activeLocale: Locale = isValidLocale(locale) ? locale : 'en';
  const dict = getDictionary(activeLocale);
  const copy = dict.pages.faq;
  const faqs = dict.faqItems;

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <PageHeader
        locale={activeLocale}
        dict={dict}
        breadcrumbs={[{ label: dict.footer.links.faq }]}
        currentPath="/faq"
        eyebrow={copy.eyebrow}
        title={copy.title}
        intro={copy.intro}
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
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="divide-y divide-espresso/15 border-y border-espresso/15">
            {faqs.map((item, idx) => (
              <details key={item.question} className="group py-5">
                <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-4 text-start focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-espresso [&::-webkit-details-marker]:hidden">
                  <div className="flex items-baseline gap-4">
                    <span className="text-xs font-bold text-espresso/50 tabular-nums">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="font-display text-xl leading-snug text-espresso sm:text-2xl">
                      {item.question}
                    </span>
                  </div>
                  <ChevronDown
                    className="h-5 w-5 shrink-0 text-espresso transition-transform duration-150 group-open:rotate-180"
                    aria-hidden="true"
                  />
                </summary>
                <p className="mt-3 ps-8 text-base leading-relaxed text-espresso/85">
                  {item.answer}
                </p>
              </details>
            ))}
          </div>

          <div className="mt-12 flex flex-wrap gap-4">
            <ButtonLink href={localizePath(activeLocale, '/contact')} variant="primary">
              {copy.contactBtn}
            </ButtonLink>
            <Link
              href={localizePath(activeLocale, '/shipping-and-incoterms')}
              className="inline-flex min-h-[52px] items-center gap-2 rounded-[4px] border-2 border-espresso px-6 py-3 text-base font-bold text-espresso transition-colors duration-150 hover:bg-espresso hover:text-cream"
            >
              <span>{copy.shippingLink}</span>
              <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
            </Link>
            <Link
              href={localizePath(activeLocale, '/eudr')}
              className="inline-flex min-h-[52px] items-center gap-2 rounded-[4px] border-2 border-espresso px-6 py-3 text-base font-bold text-espresso transition-colors duration-150 hover:bg-espresso hover:text-cream"
            >
              <span>{copy.eudrLink}</span>
              <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
