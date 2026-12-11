import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, FileText } from 'lucide-react';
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
    path: '/trust',
    title: dict.pages.trust.metaTitle,
    description: dict.pages.trust.metaDescription,
  });
}

export default async function TrustPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const activeLocale: Locale = isValidLocale(locale) ? locale : 'en';
  const dict = getDictionary(activeLocale);
  const copy = dict.pages.trust;
  const docs = dict.home.trustCompliance.docs;

  return (
    <div>
      <PageHeader
        locale={activeLocale}
        dict={dict}
        breadcrumbs={[{ label: dict.header.nav.trust }]}
        currentPath="/trust"
        eyebrow={copy.eyebrow}
        title={copy.title}
        intro={copy.intro}
        actions={
          <>
            <ButtonLink href={localizePath(activeLocale, '/eudr')} variant="primary">
              {copy.primaryCta}
            </ButtonLink>
            <ButtonLink
              href={localizePath(activeLocale, '/request-quote')}
              variant="secondary-dark"
            >
              {dict.common.requestQuoteCta}
            </ButtonLink>
          </>
        }
      />

      <section className="bg-espresso py-14 text-cream sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-xs font-bold tracking-[0.14em] text-gold uppercase">
              {copy.templatesEyebrow}
            </p>
            <h2 className="mt-2 text-3xl text-cream sm:text-4xl">{copy.templatesHeading}</h2>
            <p className="mt-3 text-sm leading-relaxed text-cream/85 sm:text-base">
              {copy.templatesIntro}
            </p>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {docs.map((doc) => (
              <article
                key={doc.title}
                className="flex flex-col justify-between rounded-[4px] border border-cream/20 p-5"
              >
                <div>
                  <div
                    aria-hidden="true"
                    className="relative overflow-hidden rounded-[4px] border border-espresso/20 bg-cream p-5 text-espresso"
                  >
                    <div className="flex items-center justify-between border-b border-espresso/15 pb-3">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-[0.06em] text-espresso/80">
                        <FileText className="h-4 w-4" aria-hidden="true" />
                        <span>{doc.docCode}</span>
                      </span>
                      <span className="h-2 w-12 bg-espresso/15" />
                    </div>

                    <div className="mt-4 space-y-2 text-xs text-espresso/75">
                      {doc.lines.map((line) => (
                        <p key={line} className="truncate font-semibold">
                          {line}
                        </p>
                      ))}
                      <div className="space-y-1.5 pt-2">
                        <div className="h-1.5 w-full bg-espresso/10" />
                        <div className="h-1.5 w-4/5 bg-espresso/10" />
                      </div>
                    </div>

                    <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                      <span className="-rotate-24 border-2 border-espresso/25 px-4 py-1 text-xl font-extrabold tracking-[0.28em] text-espresso/25 uppercase select-none">
                        {dict.home.trustCompliance.sampleWatermark}
                      </span>
                    </div>
                  </div>

                  <h3 className="mt-5 text-2xl text-cream">{doc.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-cream/80">{doc.summary}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-cream py-14 text-espresso sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-xs font-bold tracking-[0.14em] text-espresso/70 uppercase">
              {copy.verificationEyebrow}
            </p>
            <h2 className="mt-2 text-3xl text-espresso sm:text-4xl">{copy.verificationHeading}</h2>
          </div>

          <ol className="mt-10 grid gap-6 sm:grid-cols-2">
            {copy.verificationSteps.map((step) => (
              <li
                key={step.number}
                className="rounded-[4px] border border-espresso/15 bg-cream p-6"
              >
                <span className="font-display block text-4xl leading-none text-gold tabular-nums">
                  {step.number}
                </span>
                <h3 className="mt-3 text-2xl text-espresso">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-espresso/85 sm:text-base">
                  {step.description}
                </p>
              </li>
            ))}
          </ol>

          <div className="mt-12 flex flex-wrap gap-4 border-t border-espresso/15 pt-8">
            <ButtonLink href={localizePath(activeLocale, '/sample-request')} variant="primary">
              {dict.common.requestSampleCta}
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
