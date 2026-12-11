import type { Metadata } from 'next';
import { BuyerFaqSection } from '@/components/BuyerFaqSection';
import { CinematicVideoBand } from '@/components/CinematicVideoBand';
import { ContactRfqSection } from '@/components/ContactRfqSection';
import { CurrentLotsSection } from '@/components/CurrentLotsSection';
import { HomeHero } from '@/components/HomeHero';
import { InsightsSection } from '@/components/InsightsSection';
import { MarketsSection } from '@/components/MarketsSection';
import { OriginsExplorer } from '@/components/OriginsExplorer';
import { ProcessHeadingBand } from '@/components/ProcessHeadingBand';
import { ProcessSection } from '@/components/ProcessSection';
import ServicesSlider from '@/components/ServicesSlider';
import StackingAbout from '@/components/StackingAbout';
import { TrustComplianceSection } from '@/components/TrustComplianceSection';
import { TrustStrip } from '@/components/TrustStrip';
import { getDictionary } from '@/content';
import { getPublishedLots } from '@/lib/lots';
import { buildHeroVideoJsonLd, buildPageMetadata } from '@/lib/seo';
import { isValidLocale, type Locale } from '@/lib/site.config';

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
    path: '/',
    title: dict.pages.home.metaTitle,
    description: dict.pages.home.metaDescription,
  });
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const activeLocale: Locale = isValidLocale(locale) ? locale : 'en';
  const dict = getDictionary(activeLocale);
  const lots = await getPublishedLots();
  const videoJsonLd = buildHeroVideoJsonLd();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(videoJsonLd) }}
      />
      <HomeHero locale={activeLocale} dict={dict} />
      <TrustStrip locale={activeLocale} dict={dict} />
      <StackingAbout locale={activeLocale} dict={dict} />
      <ServicesSlider locale={activeLocale} dict={dict} />
      <ProcessHeadingBand dict={dict} />
      <CinematicVideoBand dict={dict} />
      <OriginsExplorer locale={activeLocale} dict={dict} />
      <CurrentLotsSection locale={activeLocale} dict={dict} lots={lots} />
      <ProcessSection dict={dict} />
      <TrustComplianceSection locale={activeLocale} dict={dict} />
      <MarketsSection locale={activeLocale} dict={dict} />
      <BuyerFaqSection dict={dict} />
      <InsightsSection locale={activeLocale} dict={dict} />
      <ContactRfqSection dict={dict} />
    </>
  );
}
