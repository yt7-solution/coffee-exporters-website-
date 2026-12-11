import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { ButtonLink } from '@/components/ButtonLink';
import { PageHeader } from '@/components/PageHeader';
import { getDictionary } from '@/content';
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
    path: '/eudr',
    title: dict.pages.eudr.metaTitle,
    description: dict.pages.eudr.metaDescription,
  });
}

export default async function EudrPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const activeLocale: Locale = isValidLocale(locale) ? locale : 'en';
  const dict = getDictionary(activeLocale);
  const copy = dict.pages.eudr;

  return (
    <div>
      <PageHeader
        locale={activeLocale}
        dict={dict}
        breadcrumbs={[
          { label: dict.header.nav.trust, href: localizePath(activeLocale, '/trust') },
          { label: copy.breadcrumbLabel },
        ]}
        currentPath="/eudr"
        eyebrow={copy.eyebrow}
        title={copy.title}
        intro={copy.intro}
        lastUpdatedIso={DEFAULT_LAST_UPDATED_ISO}
        lastUpdatedLabel={copy.lastUpdatedLabel}
        actions={
          <>
            <ButtonLink href={localizePath(activeLocale, '/request-quote')} variant="primary">
              {copy.primaryCta}
            </ButtonLink>
            <ButtonLink href={localizePath(activeLocale, '/trust')} variant="secondary-dark">
              {copy.secondaryCta}
            </ButtonLink>
          </>
        }
      />

      <section className="bg-cream py-14 text-espresso sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="text-xs font-bold tracking-[0.14em] text-espresso/70 uppercase">
                {copy.overviewEyebrow}
              </p>
              <h2 className="mt-2 text-3xl text-espresso sm:text-4xl">{copy.overviewHeading}</h2>
              <div className="mt-5 space-y-4 text-base leading-relaxed text-espresso/85">
                {copy.overviewParagraphs.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>
            </div>

            <aside className="rounded-[4px] border border-espresso/20 bg-espresso p-7 text-cream lg:col-span-5">
              <p className="text-xs font-bold tracking-[0.14em] text-gold uppercase">
                {copy.asideEyebrow}
              </p>
              <h2 className="mt-2 text-2xl text-cream">{copy.asideHeading}</h2>
              <ul className="mt-5 space-y-3 text-sm leading-relaxed text-cream/85">
                {copy.asideBullets.map((bullet, idx) => (
                  <li key={idx}>{bullet}</li>
                ))}
              </ul>
            </aside>
          </div>

          <div className="mt-14 border-t border-espresso/15 pt-14">
            <h2 className="text-2xl text-espresso sm:text-3xl">{copy.tableHeading}</h2>

            <div className="mt-6 overflow-x-auto rounded-[4px] border border-espresso/20">
              <table className="w-full border-collapse text-start text-sm sm:text-base">
                <thead className="bg-espresso text-cream">
                  <tr>
                    <th scope="col" className="px-5 py-3.5 text-start font-bold">
                      {copy.tableCols.element}
                    </th>
                    <th scope="col" className="px-5 py-3.5 text-start font-bold">
                      {copy.tableCols.format}
                    </th>
                    <th scope="col" className="px-5 py-3.5 text-start font-bold">
                      {copy.tableCols.availability}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-espresso/15">
                  {copy.dataRows.map((item) => (
                    <tr key={item.field}>
                      <th scope="row" className="px-5 py-4 text-start font-bold text-espresso">
                        {item.field}
                      </th>
                      <td className="px-5 py-4 text-espresso/85">{item.format}</td>
                      <td className="px-5 py-4 text-espresso/85">{item.availability}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-12 flex flex-wrap gap-4 border-t border-espresso/15 pt-8">
              <ButtonLink href={localizePath(activeLocale, '/request-quote')} variant="primary">
                {dict.common.requestQuoteCta}
              </ButtonLink>
              <Link
                href={localizePath(activeLocale, '/origins')}
                className="inline-flex min-h-[52px] items-center gap-2 rounded-[4px] border-2 border-espresso px-6 py-3 text-base font-bold text-espresso transition-colors duration-150 hover:bg-espresso hover:text-cream"
              >
                <span>{copy.browseOriginsLink}</span>
                <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
              </Link>
              <Link
                href={localizePath(activeLocale, '/blog')}
                className="inline-flex min-h-[52px] items-center gap-2 rounded-[4px] border-2 border-espresso px-6 py-3 text-base font-bold text-espresso transition-colors duration-150 hover:bg-espresso hover:text-cream"
              >
                <span>{copy.readJournalLink}</span>
                <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
