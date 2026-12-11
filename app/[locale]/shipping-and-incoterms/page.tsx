import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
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
    path: '/shipping-and-incoterms',
    title: dict.pages.shippingIncoterms.metaTitle,
    description: dict.pages.shippingIncoterms.metaDescription,
  });
}

export default async function ShippingIncotermsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const activeLocale: Locale = isValidLocale(locale) ? locale : 'en';
  const dict = getDictionary(activeLocale);
  const copy = dict.pages.shippingIncoterms;

  return (
    <div>
      <PageHeader
        locale={activeLocale}
        dict={dict}
        breadcrumbs={[{ label: dict.footer.links.shippingIncoterms }]}
        currentPath="/shipping-and-incoterms"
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
          <div className="grid gap-8 lg:grid-cols-2">
            <article className="rounded-[4px] border border-espresso/20 p-7">
              <p className="text-xs font-bold tracking-[0.14em] text-espresso/70 uppercase">
                {copy.fobEyebrow}
              </p>
              <h2 className="mt-2 text-2xl text-espresso sm:text-3xl">{copy.fobHeading}</h2>
              <p className="mt-3 text-sm leading-relaxed text-espresso/85 sm:text-base">
                {copy.fobBody}
              </p>
            </article>

            <article className="rounded-[4px] border border-espresso/20 p-7">
              <p className="text-xs font-bold tracking-[0.14em] text-espresso/70 uppercase">
                {copy.cifEyebrow}
              </p>
              <h2 className="mt-2 text-2xl text-espresso sm:text-3xl">{copy.cifHeading}</h2>
              <p className="mt-3 text-sm leading-relaxed text-espresso/85 sm:text-base">
                {copy.cifBody}
              </p>
            </article>
          </div>

          <div className="mt-14 grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <h2 className="text-2xl text-espresso sm:text-3xl">{copy.containersHeading}</h2>
              <div className="mt-5 overflow-x-auto rounded-[4px] border border-espresso/20">
                <table className="w-full border-collapse text-start text-sm sm:text-base">
                  <thead className="bg-espresso text-cream">
                    <tr>
                      <th scope="col" className="px-5 py-3.5 text-start font-bold">
                        {copy.containerCols.format}
                      </th>
                      <th scope="col" className="px-5 py-3.5 text-start font-bold">
                        {copy.containerCols.notes}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-espresso/15">
                    {copy.containerRows.map((row) => (
                      <tr key={row.format}>
                        <th scope="row" className="px-5 py-4 text-start font-bold text-espresso">
                          {row.format}
                        </th>
                        <td className="px-5 py-4 text-espresso/85 tabular-nums">{row.notes}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="lg:col-span-6">
              <h2 className="text-2xl text-espresso sm:text-3xl">{copy.docsHeading}</h2>
              <p className="mt-3 text-sm leading-relaxed text-espresso/80 sm:text-base">
                {copy.docsIntro}
              </p>
              <ul className="mt-5 divide-y divide-espresso/15 border-y border-espresso/15 text-sm sm:text-base">
                {copy.exportDocs.map((doc, idx) => (
                  <li key={doc} className="flex items-center justify-between gap-4 py-3.5">
                    <span className="font-semibold text-espresso">{doc}</span>
                    <span className="text-xs font-bold text-espresso/50 tabular-nums">
                      0{idx + 1}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-14 border-t border-espresso/15 pt-14">
            <h2 className="text-2xl text-espresso sm:text-3xl">{copy.timelineHeading}</h2>
            <p className="mt-2 text-sm text-espresso/80 sm:text-base">{copy.timelineIntro}</p>
            <div className="mt-6 overflow-x-auto rounded-[4px] border border-espresso/20">
              <table className="w-full border-collapse text-start text-sm sm:text-base">
                <thead className="bg-espresso text-cream">
                  <tr>
                    <th scope="col" className="px-5 py-3.5 text-start font-bold">
                      {copy.timelineCols.milestone}
                    </th>
                    <th scope="col" className="px-5 py-3.5 text-start font-bold">
                      {copy.timelineCols.window}
                    </th>
                    <th scope="col" className="px-5 py-3.5 text-start font-bold">
                      {copy.timelineCols.notes}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-espresso/15">
                  {copy.timelineRows.map((item) => (
                    <tr key={item.stage}>
                      <th scope="row" className="px-5 py-4 text-start font-bold text-espresso">
                        {item.stage}
                      </th>
                      <td className="px-5 py-4 font-semibold text-espresso tabular-nums">
                        {item.duration}
                      </td>
                      <td className="px-5 py-4 text-espresso/85">{item.notes}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-10 flex flex-wrap gap-4">
              <ButtonLink href={localizePath(activeLocale, '/request-quote')} variant="primary">
                {copy.primaryCta}
              </ButtonLink>
              <Link
                href={localizePath(activeLocale, '/trust')}
                className="inline-flex min-h-[52px] items-center gap-2 rounded-[4px] border-2 border-espresso px-6 py-3 text-base font-bold text-espresso transition-colors duration-150 hover:bg-espresso hover:text-cream"
              >
                <span>{copy.docsLink}</span>
                <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
              </Link>
              <Link
                href={localizePath(activeLocale, '/faq')}
                className="inline-flex min-h-[52px] items-center gap-2 rounded-[4px] border-2 border-espresso px-6 py-3 text-base font-bold text-espresso transition-colors duration-150 hover:bg-espresso hover:text-cream"
              >
                <span>{copy.faqLink}</span>
                <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
