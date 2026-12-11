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
    path: '/privacy',
    title: dict.pages.privacy.metaTitle,
    description: dict.pages.privacy.metaDescription,
  });
}

export default async function PrivacyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const activeLocale: Locale = isValidLocale(locale) ? locale : 'en';
  const dict = getDictionary(activeLocale);
  const copy = dict.pages.privacy;

  return (
    <div>
      <PageHeader
        locale={activeLocale}
        dict={dict}
        breadcrumbs={[{ label: dict.footer.links.privacy }]}
        currentPath="/privacy"
        eyebrow={copy.eyebrow}
        title={copy.title}
        intro={copy.intro}
        actions={
          <ButtonLink href={localizePath(activeLocale, '/contact')} variant="primary">
            {copy.cta}
          </ButtonLink>
        }
      />

      <section className="bg-cream py-14 text-espresso sm:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="space-y-10 text-base leading-relaxed text-espresso/85">
            {copy.sections.map((section) => (
              <section key={section.heading}>
                <h2 className="text-2xl text-espresso sm:text-3xl">{section.heading}</h2>
                <p className="mt-3">{section.body}</p>
              </section>
            ))}
          </div>

          <div className="mt-12 flex flex-wrap gap-4 border-t border-espresso/15 pt-8">
            <ButtonLink href={localizePath(activeLocale, '/request-quote')} variant="primary">
              {dict.common.requestQuoteCta}
            </ButtonLink>
            <Link
              href={localizePath(activeLocale, '/terms')}
              className="inline-flex min-h-[52px] items-center gap-2 rounded-[4px] border-2 border-espresso px-6 py-3 text-base font-bold text-espresso transition-colors duration-150 hover:bg-espresso hover:text-cream"
            >
              <span>{copy.termsLink}</span>
              <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
