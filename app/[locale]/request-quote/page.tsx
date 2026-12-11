import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Mail, MessageCircle, Phone } from 'lucide-react';
import { ButtonLink } from '@/components/ButtonLink';
import { PageHeader } from '@/components/PageHeader';
import { RfqForm } from '@/components/RfqForm';
import { getDictionary } from '@/content';
import { getPublishedLots } from '@/lib/lots';
import { getLocalizedOriginBySlug, getLocalizedOriginLabel } from '@/lib/origins';
import { buildPageMetadata } from '@/lib/seo';
import { isValidLocale, type Locale, localizePath, siteConfig } from '@/lib/site.config';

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
    path: '/request-quote',
    title: dict.pages.requestQuote.metaTitle,
    description: dict.pages.requestQuote.metaDescription,
  });
}

export default async function RequestQuotePage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ lot?: string; origin?: string; market?: string }>;
}) {
  const { locale } = await params;
  const activeLocale: Locale = isValidLocale(locale) ? locale : 'en';
  const dict = getDictionary(activeLocale);
  const copy = dict.pages.requestQuote;
  const query = await searchParams;

  const rawLot = typeof query.lot === 'string' ? query.lot.trim() : '';
  const rawOrigin = typeof query.origin === 'string' ? query.origin.trim() : '';
  const rawMarket = typeof query.market === 'string' ? query.market.trim() : '';

  const lots = await getPublishedLots();
  const matchedLot = rawLot
    ? lots.find((item) => item.id.toLowerCase() === rawLot.toLowerCase())
    : undefined;

  const matchedOrigin = rawOrigin ? getLocalizedOriginBySlug(rawOrigin, dict) : undefined;
  const matchedMarket = rawMarket
    ? dict.home.marketsSection.items.find(
        (m) => m.queryName.toLowerCase() === rawMarket.toLowerCase()
      )
    : undefined;

  const initialOrigin = matchedLot
    ? matchedLot.origin
    : rawOrigin;

  const initialProcess = matchedLot ? matchedLot.process : 'Washed';
  const initialCountry = matchedMarket ? matchedMarket.name : rawMarket;
  const initialLotId = matchedLot ? matchedLot.id : rawLot;

  let initialMessage = '';
  if (matchedLot) {
    const localizedOriginName = getLocalizedOriginLabel(
      matchedLot.origin,
      matchedLot.originSlug,
      dict
    );
    const localizedProcessName =
      matchedLot.process === 'Washed'
        ? dict.home.currentLots.processLabels.Washed
        : matchedLot.process === 'Natural'
          ? dict.home.currentLots.processLabels.Natural
          : matchedLot.process;

    initialMessage = copy.lotInquiryTemplate
      .replace('{lotId}', matchedLot.id)
      .replace('{origin}', localizedOriginName)
      .replace('{process}', localizedProcessName)
      .replace('{grade}', matchedLot.grade)
      .replace('{cropYear}', matchedLot.cropYear);
  } else if (rawLot) {
    initialMessage = copy.lotRefInquiryTemplate.replace('{lotRef}', rawLot);
  } else if (matchedOrigin && initialCountry) {
    initialMessage = copy.originMarketInquiryTemplate
      .replace('{originName}', matchedOrigin.name)
      .replace('{market}', initialCountry);
  }

  const formKey = `${initialCountry}|${initialOrigin}|${initialProcess}|${initialMessage}`;

  return (
    <div>
      <PageHeader
        locale={activeLocale}
        dict={dict}
        breadcrumbs={[{ label: dict.footer.links.requestQuote }]}
        currentPath="/request-quote"
        eyebrow={copy.eyebrow}
        title={copy.title}
        intro={copy.intro}
        actions={
          <ButtonLink
            href={localizePath(activeLocale, '/sample-request')}
            variant="secondary-dark"
          >
            {copy.secondaryCta}
          </ButtonLink>
        }
      />

      <section className="bg-cream py-14 text-espresso sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5">
              <p className="text-xs font-bold tracking-[0.14em] text-espresso/70 uppercase">
                {copy.checklistEyebrow}
              </p>
              <h2 className="mt-2 text-3xl text-espresso">{copy.checklistHeading}</h2>
              <ul className="mt-5 space-y-3 text-sm leading-relaxed text-espresso/85 sm:text-base">
                {copy.checklistItems.map((item) => (
                  <li key={item.title}>
                    <strong className="text-espresso">{item.title}</strong> {item.text}
                  </li>
                ))}
              </ul>

              <div className="mt-8 border-t border-espresso/15 pt-8">
                <h3 className="text-xl text-espresso">{copy.directContactsHeading}</h3>
                <dl className="mt-4 space-y-3 text-sm">
                  <div className="flex items-center gap-2.5">
                    <Phone className="h-4 w-4 text-espresso" aria-hidden="true" />
                    <dd>
                      <a
                        href={siteConfig.contact.phoneHref}
                        className="font-bold text-espresso underline decoration-gold decoration-2 underline-offset-4"
                      >
                        {siteConfig.contact.phone}
                      </a>
                    </dd>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Mail className="h-4 w-4 text-espresso" aria-hidden="true" />
                    <dd>
                      <a
                        href={siteConfig.contact.emailHref}
                        className="font-bold text-espresso underline decoration-gold decoration-2 underline-offset-4"
                      >
                        {siteConfig.contact.email}
                      </a>
                    </dd>
                  </div>
                </dl>

                <div className="mt-6 flex flex-wrap gap-3">
                  <a
                    href={siteConfig.whatsapp.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-[4px] border-2 border-espresso bg-espresso px-5 py-3 text-base font-bold text-cream transition-colors duration-150 hover:bg-espresso/90"
                  >
                    <MessageCircle className="h-4 w-4 text-gold" aria-hidden="true" />
                    <span>{dict.common.whatsappDesk}</span>
                  </a>
                  <Link
                    href={localizePath(activeLocale, '/shipping-and-incoterms')}
                    className="inline-flex min-h-[52px] items-center gap-2 rounded-[4px] border-2 border-espresso px-5 py-3 text-base font-bold text-espresso transition-colors duration-150 hover:bg-espresso hover:text-cream"
                  >
                    <span>{copy.incotermsGuide}</span>
                    <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <RfqForm
                key={`${formKey}|${initialLotId}`}
                dict={dict}
                initialCountry={initialCountry}
                initialOrigin={initialOrigin}
                initialProcess={initialProcess}
                initialMessage={initialMessage}
                initialLotId={initialLotId}
                headingAs="h2"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
