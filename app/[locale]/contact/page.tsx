import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { ButtonLink } from '@/components/ButtonLink';
import { PageHeader } from '@/components/PageHeader';
import { RfqForm } from '@/components/RfqForm';
import { getDictionary } from '@/content';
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
    path: '/contact',
    title: dict.pages.contact.metaTitle,
    description: dict.pages.contact.metaDescription,
  });
}

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const activeLocale: Locale = isValidLocale(locale) ? locale : 'en';
  const dict = getDictionary(activeLocale);
  const copy = dict.pages.contact;

  return (
    <div>
      <PageHeader
        locale={activeLocale}
        dict={dict}
        breadcrumbs={[{ label: dict.header.nav.contact }]}
        currentPath="/contact"
        eyebrow={copy.eyebrow}
        title={copy.title}
        intro={copy.intro}
        actions={
          <>
            <ButtonLink href={localizePath(activeLocale, '/sample-request')} variant="primary">
              {dict.common.requestSampleCta}
            </ButtonLink>
            <ButtonLink
              href={localizePath(activeLocale, '/shipping-and-incoterms')}
              variant="secondary-dark"
            >
              {copy.secondaryCta}
            </ButtonLink>
          </>
        }
      />

      <section className="bg-cream py-14 text-espresso sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5">
              <p className="text-xs font-bold tracking-[0.14em] text-espresso/70 uppercase">
                {copy.hqEyebrow}
              </p>
              <h2 className="mt-2 text-3xl text-espresso">{copy.hqHeading}</h2>

              <dl className="mt-8 space-y-6 border-y border-espresso/15 py-7 text-base">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-1 h-5 w-5 shrink-0 text-espresso" aria-hidden="true" />
                  <div>
                    <dt className="text-xs font-bold tracking-[0.06em] text-espresso/65 uppercase">
                      {copy.officeLabel}
                    </dt>
                    <dd className="mt-1 font-semibold text-espresso">
                      {copy.officePrefix} {dict.meta.address}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="mt-1 h-5 w-5 shrink-0 text-espresso" aria-hidden="true" />
                  <div>
                    <dt className="text-xs font-bold tracking-[0.06em] text-espresso/65 uppercase">
                      {copy.phoneLabel}
                    </dt>
                    <dd className="mt-1">
                      <a
                        href={siteConfig.contact.phoneHref}
                        className="font-semibold text-espresso underline decoration-gold decoration-2 underline-offset-4 hover:text-espresso/75"
                        dir="ltr"
                      >
                        {siteConfig.contact.phone}
                      </a>
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="mt-1 h-5 w-5 shrink-0 text-espresso" aria-hidden="true" />
                  <div>
                    <dt className="text-xs font-bold tracking-[0.06em] text-espresso/65 uppercase">
                      {copy.emailLabel}
                    </dt>
                    <dd className="mt-1">
                      <a
                        href={siteConfig.contact.emailHref}
                        className="font-semibold text-espresso underline decoration-gold decoration-2 underline-offset-4 hover:text-espresso/75"
                        dir="ltr"
                      >
                        {siteConfig.contact.email}
                      </a>
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="mt-1 h-5 w-5 shrink-0 text-espresso" aria-hidden="true" />
                  <div>
                    <dt className="text-xs font-bold tracking-[0.06em] text-espresso/65 uppercase">
                      {copy.hoursLabel}
                    </dt>
                    <dd className="mt-1 text-sm text-espresso/85 tabular-nums">
                      {dict.meta.hoursValue}
                    </dd>
                  </div>
                </div>
              </dl>

              <div className="mt-7 flex flex-wrap gap-3">
                <a
                  href={siteConfig.whatsapp.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded-[4px] border-2 border-espresso bg-espresso px-6 py-3 text-base font-bold text-cream transition-colors duration-150 hover:bg-espresso/90"
                >
                  <MessageCircle className="h-5 w-5 text-gold" aria-hidden="true" />
                  <span>{copy.whatsappBtn}</span>
                </a>
                <Link
                  href={localizePath(activeLocale, '/faq')}
                  className="inline-flex min-h-[52px] items-center gap-2 rounded-[4px] border-2 border-espresso px-5 py-3 text-base font-bold text-espresso transition-colors duration-150 hover:bg-espresso hover:text-cream"
                >
                  <span>{copy.faqLink}</span>
                  <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7">
              <RfqForm dict={dict} headingAs="h2" />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
