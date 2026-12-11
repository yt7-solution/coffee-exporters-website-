import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { ButtonLink } from '@/components/ButtonLink';
import { PageHeader } from '@/components/PageHeader';
import { getDictionary } from '@/content';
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
    path: '/origins',
    title: dict.pages.origins.metaTitle,
    description: dict.pages.origins.metaDescription,
  });
}

export default async function OriginsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const activeLocale: Locale = isValidLocale(locale) ? locale : 'en';
  const dict = getDictionary(activeLocale);
  const copy = dict.pages.origins;
  const origins = getLocalizedOrigins(dict);

  return (
    <div>
      <PageHeader
        locale={activeLocale}
        dict={dict}
        breadcrumbs={[{ label: dict.header.nav.origins }]}
        currentPath="/origins"
        eyebrow={copy.eyebrow}
        title={copy.title}
        intro={copy.intro}
        lastUpdatedIso={DEFAULT_LAST_UPDATED_ISO}
        lastUpdatedLabel={copy.lastUpdatedLabel}
        actions={
          <>
            <ButtonLink href={localizePath(activeLocale, '/sample-request')} variant="primary">
              {dict.common.requestSampleCta}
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

      <section className="bg-cream py-14 text-espresso sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-xs font-bold tracking-[0.14em] text-espresso/70 uppercase">
              {copy.directoryEyebrow}
            </p>
            <h2 className="mt-2 text-3xl text-espresso sm:text-4xl">{copy.directoryHeading}</h2>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {origins.map((origin) => (
              <Link
                key={origin.slug}
                href={localizePath(activeLocale, `/origins/${origin.slug}`)}
                className="group flex flex-col justify-between rounded-[4px] border border-espresso/20 p-6 transition-colors duration-150 hover:border-espresso hover:bg-espresso hover:text-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-espresso"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-2xl">{origin.name}</h3>
                    <ArrowRight
                      className="mt-1 h-4 w-4 shrink-0 opacity-60 transition-colors duration-150 group-hover:text-gold rtl:rotate-180"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="mt-2 text-xs font-bold tracking-[0.04em] opacity-75">
                    {origin.region}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed opacity-85">{origin.oneLineFlavor}</p>
                </div>
                <p className="mt-5 border-t border-espresso/10 pt-3 text-xs font-bold tabular-nums opacity-80 group-hover:border-cream/15 group-hover:text-gold">
                  {origin.altitude} · {origin.process}
                </p>
              </Link>
            ))}
          </div>

          <div className="mt-16 border-t border-espresso/15 pt-14">
            <div className="max-w-3xl">
              <p className="text-xs font-bold tracking-[0.14em] text-espresso/70 uppercase">
                {copy.tableEyebrow}
              </p>
              <h2 className="mt-2 text-3xl text-espresso sm:text-4xl">{copy.tableHeading}</h2>
            </div>

            <div className="mt-6 overflow-x-auto rounded-[4px] border border-espresso/20">
              <table className="w-full border-collapse text-start text-sm">
                <thead className="bg-espresso text-cream">
                  <tr>
                    <th scope="col" className="px-4 py-3.5 text-start font-bold">
                      {copy.tableCols.origin}
                    </th>
                    <th scope="col" className="px-4 py-3.5 text-start font-bold">
                      {copy.tableCols.altitude}
                    </th>
                    <th scope="col" className="px-4 py-3.5 text-start font-bold">
                      {copy.tableCols.process}
                    </th>
                    <th scope="col" className="px-4 py-3.5 text-start font-bold">
                      {copy.tableCols.screen}
                    </th>
                    <th scope="col" className="px-4 py-3.5 text-start font-bold">
                      {copy.tableCols.harvest}
                    </th>
                    <th scope="col" className="px-4 py-3.5 text-end font-bold">
                      {copy.tableCols.profile}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-espresso/15">
                  {origins.map((origin) => (
                    <tr key={origin.slug} className="hover:bg-espresso/[0.03]">
                      <th scope="row" className="px-4 py-4 text-start font-bold text-espresso">
                        {origin.name}
                      </th>
                      <td className="px-4 py-4 text-espresso/85 tabular-nums">
                        {origin.specs.altitude}
                      </td>
                      <td className="px-4 py-4 text-espresso/85">{origin.specs.process}</td>
                      <td className="px-4 py-4 text-espresso/85 tabular-nums">
                        {origin.specs.screenSize}
                      </td>
                      <td className="px-4 py-4 text-espresso/85">{origin.specs.harvestSeason}</td>
                      <td className="px-4 py-4 text-end">
                        <Link
                          href={localizePath(activeLocale, `/origins/${origin.slug}`)}
                          className="font-bold text-espresso underline decoration-gold decoration-2 underline-offset-4 hover:text-espresso/75"
                        >
                          {copy.viewSpecSheet}
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-12 flex flex-wrap gap-4 border-t border-espresso/15 pt-8">
            <ButtonLink href={localizePath(activeLocale, '/products/green-coffee')} variant="primary">
              {copy.compareGradesCta}
            </ButtonLink>
            <Link
              href={localizePath(activeLocale, '/blog')}
              className="inline-flex min-h-[52px] items-center gap-2 rounded-[4px] border-2 border-espresso px-6 py-3 text-base font-bold text-espresso transition-colors duration-150 hover:bg-espresso hover:text-cream"
            >
              <span>{copy.readJournalCta}</span>
              <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
