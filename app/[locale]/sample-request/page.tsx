import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { ButtonLink } from '@/components/ButtonLink';
import { PageHeader } from '@/components/PageHeader';
import { SampleRequestForm } from '@/components/SampleRequestForm';
import { getDictionary } from '@/content';
import { getPublishedLots } from '@/lib/lots';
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
    path: '/sample-request',
    title: dict.pages.sampleRequest.metaTitle,
    description: dict.pages.sampleRequest.metaDescription,
  });
}

export default async function SampleRequestPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ lot?: string; origin?: string }>;
}) {
  const { locale } = await params;
  const activeLocale: Locale = isValidLocale(locale) ? locale : 'en';
  const dict = getDictionary(activeLocale);
  const copy = dict.pages.sampleRequest;
  const query = await searchParams;
  const lots = await getPublishedLots();

  const initialLot = typeof query.lot === 'string' ? query.lot.trim() : '';
  const initialOrigin = typeof query.origin === 'string' ? query.origin.trim() : '';
  const formKey = `${initialLot}|${initialOrigin}`;

  return (
    <div>
      <PageHeader
        locale={activeLocale}
        dict={dict}
        breadcrumbs={[{ label: dict.footer.links.sampleRequest }]}
        currentPath="/sample-request"
        eyebrow={copy.eyebrow}
        title={copy.title}
        intro={copy.intro}
        actions={
          <ButtonLink href={localizePath(activeLocale, '/request-quote')} variant="primary">
            {copy.cta}
          </ButtonLink>
        }
      />

      <section className="bg-cream py-14 text-espresso sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5">
              <p className="text-xs font-bold tracking-[0.14em] text-espresso/70 uppercase">
                {copy.howItWorksEyebrow}
              </p>
              <h2 className="mt-2 text-3xl text-espresso">{copy.howItWorksHeading}</h2>
              <dl className="mt-6 space-y-5 border-t border-espresso/15 pt-6 text-sm leading-relaxed text-espresso/85 sm:text-base">
                {copy.terms.map((term) => (
                  <div key={term.title}>
                    <dt className="font-bold text-espresso">{term.title}</dt>
                    <dd className="mt-1">{term.text}</dd>
                  </div>
                ))}
              </dl>

              <div className="mt-8 flex flex-col gap-3 border-t border-espresso/15 pt-6 text-sm font-bold">
                <Link
                  href={localizePath(activeLocale, '/products/green-coffee')}
                  className="inline-flex items-center gap-2 text-espresso underline decoration-gold decoration-2 underline-offset-4 hover:text-espresso/75"
                >
                  <span>{copy.compareGradesLink}</span>
                  <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                </Link>
                <Link
                  href={localizePath(activeLocale, '/origins')}
                  className="inline-flex items-center gap-2 text-espresso underline decoration-gold decoration-2 underline-offset-4 hover:text-espresso/75"
                >
                  <span>{copy.exploreOriginsLink}</span>
                  <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7">
              <SampleRequestForm
                key={formKey}
                dict={dict}
                initialLot={initialLot}
                initialOrigin={initialOrigin}
                lots={lots}
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
