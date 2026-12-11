import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { ButtonLink } from '@/components/ButtonLink';
import { PageHeader } from '@/components/PageHeader';
import { ProcessSection } from '@/components/ProcessSection';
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
    path: '/about',
    title: dict.pages.about.metaTitle,
    description: dict.pages.about.metaDescription,
  });
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const activeLocale: Locale = isValidLocale(locale) ? locale : 'en';
  const dict = getDictionary(activeLocale);
  const copy = dict.pages.about;

  return (
    <div>
      <PageHeader
        locale={activeLocale}
        dict={dict}
        breadcrumbs={[{ label: dict.header.nav.about }]}
        currentPath="/about"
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
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="text-xs font-bold tracking-[0.14em] text-espresso/70 uppercase">
                {copy.storyEyebrow}
              </p>
              <h2 className="mt-2 text-3xl text-espresso sm:text-4xl">{copy.storyHeading}</h2>
              <div className="mt-6 space-y-4 text-base leading-relaxed text-espresso/85">
                {copy.storyParagraphs.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>
            </div>

            <aside className="rounded-[4px] border border-espresso/20 bg-espresso p-7 text-cream lg:col-span-5">
              <p className="text-xs font-bold tracking-[0.14em] text-gold uppercase">
                {copy.asideEyebrow}
              </p>
              <h2 className="mt-2 text-2xl text-cream">{copy.asideHeading}</h2>
              <dl className="mt-6 divide-y divide-cream/15 text-sm">
                {copy.pillars.map((pillar) => (
                  <div key={pillar.label} className="py-3.5">
                    <dt className="font-bold text-gold">{pillar.label}</dt>
                    <dd className="mt-1 text-cream/85 tabular-nums">{pillar.value}</dd>
                  </div>
                ))}
              </dl>
            </aside>
          </div>

          <div className="mt-16 border-t border-espresso/15 pt-14">
            <div className="max-w-2xl">
              <p className="text-xs font-bold tracking-[0.14em] text-espresso/70 uppercase">
                {copy.teamEyebrow}
              </p>
              <h2 className="mt-2 text-3xl text-espresso sm:text-4xl">{copy.teamHeading}</h2>
              <p className="mt-3 text-sm leading-relaxed text-espresso/80 sm:text-base">
                {copy.teamIntro}
              </p>
            </div>

            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {copy.teamMembers.map((member) => (
                <article
                  key={member.initials}
                  className="flex flex-col justify-between rounded-[4px] border border-espresso/15 bg-cream p-6"
                >
                  <div>
                    <div
                      aria-hidden="true"
                      className="inline-flex h-14 w-14 items-center justify-center rounded-full border-2 border-gold bg-espresso font-display text-xl text-cream"
                    >
                      {member.initials}
                    </div>
                    <h3 className="mt-5 text-2xl text-espresso">{member.name}</h3>
                    <p className="mt-1 text-xs font-bold tracking-[0.06em] text-espresso/70 uppercase">
                      {member.role}
                    </p>
                    <p className="mt-3 text-sm leading-relaxed text-espresso/85">{member.focus}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <ProcessSection dict={dict} />

      <section className="bg-espresso py-14 text-cream sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <h2 className="text-3xl text-cream sm:text-4xl">{copy.bottomHeading}</h2>
              <p className="mt-3 text-base leading-relaxed text-cream/85">{copy.bottomBody}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href={localizePath(activeLocale, '/origins')}
                className="inline-flex min-h-[52px] items-center gap-2 rounded-[4px] border-2 border-cream px-5 py-3 text-base font-bold text-cream transition-colors duration-150 hover:bg-cream hover:text-espresso focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
              >
                <span>{copy.originsLink}</span>
                <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
              </Link>
              <Link
                href={localizePath(activeLocale, '/trust')}
                className="inline-flex min-h-[52px] items-center gap-2 rounded-[4px] border-2 border-cream px-5 py-3 text-base font-bold text-cream transition-colors duration-150 hover:bg-cream hover:text-espresso focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
              >
                <span>{copy.trustLink}</span>
                <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
              </Link>
              <ButtonLink href={localizePath(activeLocale, '/request-quote')} variant="primary">
                {dict.common.requestQuoteCta}
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
