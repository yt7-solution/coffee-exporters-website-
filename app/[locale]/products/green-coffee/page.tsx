import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { ButtonLink } from '@/components/ButtonLink';
import { PageHeader } from '@/components/PageHeader';
import { getDictionary } from '@/content';
import { getPublishedLots } from '@/lib/lots';
import { getLocalizedOriginLabel } from '@/lib/origins';
import { buildPageMetadata } from '@/lib/seo';
import { isValidLocale, type Locale, localizePath } from '@/lib/site.config';

export const revalidate = 300;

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
    path: '/products/green-coffee',
    title: dict.pages.greenCoffee.metaTitle,
    description: dict.pages.greenCoffee.metaDescription,
  });
}

export default async function GreenCoffeePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const activeLocale: Locale = isValidLocale(locale) ? locale : 'en';
  const dict = getDictionary(activeLocale);
  const copy = dict.pages.greenCoffee;
  const lots = await getPublishedLots();
  const processLabels = dict.home.currentLots.processLabels;
  const statusLabels = dict.home.currentLots.statusLabels;

  return (
    <div>
      <PageHeader
        locale={activeLocale}
        dict={dict}
        breadcrumbs={[{ label: dict.header.nav.products }]}
        currentPath="/products/green-coffee"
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
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-xs font-bold tracking-[0.14em] text-espresso/70 uppercase">
              {copy.matrixEyebrow}
            </p>
            <h2 className="mt-2 text-3xl text-espresso sm:text-4xl">{copy.matrixHeading}</h2>
            <p className="mt-3 text-base leading-relaxed text-espresso/85">{copy.matrixIntro}</p>
          </div>

          <div className="mt-8 overflow-x-auto rounded-[4px] border border-espresso/20">
            <table className="w-full border-collapse text-start text-sm sm:text-base">
              <thead className="bg-espresso text-cream">
                <tr>
                  <th scope="col" className="px-5 py-3.5 text-start font-bold">
                    {copy.matrixCols.grade}
                  </th>
                  <th scope="col" className="px-5 py-3.5 text-start font-bold">
                    {copy.matrixCols.process}
                  </th>
                  <th scope="col" className="px-5 py-3.5 text-start font-bold">
                    {copy.matrixCols.defects}
                  </th>
                  <th scope="col" className="px-5 py-3.5 text-start font-bold">
                    {copy.matrixCols.screen}
                  </th>
                  <th scope="col" className="px-5 py-3.5 text-start font-bold">
                    {copy.matrixCols.moisture}
                  </th>
                  <th scope="col" className="px-5 py-3.5 text-start font-bold">
                    {copy.matrixCols.application}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-espresso/15">
                {copy.gradeRows.map((row) => (
                  <tr key={row.grade}>
                    <th scope="row" className="px-5 py-4 text-start font-bold text-espresso">
                      {row.grade}
                    </th>
                    <td className="px-5 py-4 text-espresso/85">{row.process}</td>
                    <td className="px-5 py-4 text-espresso/85 tabular-nums">{row.defects}</td>
                    <td className="px-5 py-4 text-espresso/85 tabular-nums">{row.screen}</td>
                    <td className="px-5 py-4 text-espresso/85 tabular-nums">{row.moisture}</td>
                    <td className="px-5 py-4 text-espresso/85">{row.application}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-16 grid gap-8 lg:grid-cols-2">
            <article className="rounded-[4px] border border-espresso/20 p-7">
              <p className="text-xs font-bold tracking-[0.14em] text-espresso/70 uppercase">
                {copy.packagingEyebrow}
              </p>
              <h2 className="mt-2 text-2xl text-espresso sm:text-3xl">{copy.packagingHeading}</h2>
              <ul className="mt-5 space-y-3 text-sm leading-relaxed text-espresso/85 sm:text-base">
                {copy.packagingItems.map((item) => (
                  <li key={item.title}>
                    <strong className="text-espresso">{item.title}</strong> {item.text}
                  </li>
                ))}
              </ul>
              <div className="mt-6">
                <Link
                  href={localizePath(activeLocale, '/shipping-and-incoterms')}
                  className="inline-flex min-h-[44px] items-center gap-2 font-bold text-espresso underline decoration-gold decoration-2 underline-offset-4 hover:text-espresso/75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-espresso"
                >
                  <span>{copy.packagingLink}</span>
                  <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                </Link>
              </div>
            </article>

            <article className="rounded-[4px] border border-espresso/20 bg-espresso p-7 text-cream">
              <p className="text-xs font-bold tracking-[0.14em] text-gold uppercase">
                {copy.roastedEyebrow}
              </p>
              <h2 className="mt-2 text-2xl text-cream sm:text-3xl">{copy.roastedHeading}</h2>
              <p className="mt-4 text-sm leading-relaxed text-cream/85 sm:text-base">
                {copy.roastedIntro}
              </p>
              <ul className="mt-5 space-y-2.5 text-sm leading-relaxed text-cream/85">
                {copy.roastedBullets.map((bullet, idx) => (
                  <li key={idx}>{bullet}</li>
                ))}
              </ul>
              <div className="mt-7">
                <ButtonLink
                  href={localizePath(activeLocale, '/request-quote?origin=sidamo')}
                  variant="primary"
                >
                  {copy.roastedCta}
                </ButtonLink>
              </div>
            </article>
          </div>

          <div className="mt-16 border-t border-espresso/15 pt-14">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-bold tracking-[0.14em] text-espresso/70 uppercase">
                  {copy.activeLotsEyebrow}
                </p>
                <h2 className="mt-2 text-3xl text-espresso">{copy.activeLotsHeading}</h2>
              </div>
              <Link
                href={localizePath(activeLocale, '/origins')}
                className="inline-flex min-h-[44px] items-center gap-2 font-bold text-espresso underline decoration-gold decoration-2 underline-offset-4 hover:text-espresso/75"
              >
                <span>{copy.browseAllOrigins}</span>
                <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {lots.slice(0, 3).map((lot) => {
                const originLabel = getLocalizedOriginLabel(lot.origin, lot.originSlug, dict);
                const processLabel =
                  lot.process === 'Washed'
                    ? processLabels.Washed
                    : lot.process === 'Natural'
                      ? processLabels.Natural
                      : lot.process;
                const statusLabel = statusLabels[lot.status];

                return (
                  <article
                    key={lot.id}
                    className="flex flex-col justify-between rounded-[4px] border border-espresso/20 p-6"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs font-bold tracking-[0.06em] text-espresso/70 uppercase tabular-nums">
                        <span>{lot.id}</span>
                        <span>{statusLabel}</span>
                      </div>
                      <h3 className="mt-3 text-2xl text-espresso">
                        {originLabel} {processLabel}
                      </h3>
                      <p className="mt-2 text-sm text-espresso/85 tabular-nums">
                        {lot.grade} &middot; {copy.cropPrefix} {lot.cropYear} &middot; {copy.cupPrefix}{' '}
                        {lot.cupScore}
                      </p>
                    </div>
                    <div className="mt-6 flex flex-wrap gap-3">
                      <Link
                        href={localizePath(activeLocale, `/sample-request?lot=${lot.id}`)}
                        className="inline-flex min-h-[52px] items-center justify-center rounded-[4px] border-2 border-gold bg-gold px-4 py-2.5 text-sm font-bold text-espresso transition-colors duration-150 hover:bg-gold/90"
                      >
                        {dict.common.orderSample}
                      </Link>
                      <Link
                        href={localizePath(activeLocale, `/request-quote?lot=${lot.id}`)}
                        className="inline-flex min-h-[52px] items-center justify-center rounded-[4px] border-2 border-espresso px-4 py-2.5 text-sm font-bold text-espresso transition-colors duration-150 hover:bg-espresso hover:text-cream"
                      >
                        {dict.common.quoteAction}
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
