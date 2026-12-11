import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import '../globals.css';
import { SiteFooter } from '@/components/SiteFooter';
import { SiteHeader } from '@/components/SiteHeader';
import JotformAssistant from '@/components/JotformAssistant';
import { getDictionary } from '@/content';
import {
  dmSerifDisplay,
  manrope,
  notoSansArabic,
  notoSansEthiopic,
} from '@/lib/fonts';
import {
  getLanguageMeta,
  isDemoMode,
  isValidLocale,
  type Locale,
  siteConfig,
  SUPPORTED_LOCALES,
} from '@/lib/site.config';
import {
  buildOrganizationJsonLd,
  buildWebSiteJsonLd,
  getBaseUrl,
} from '@/lib/seo';
import { cn } from '@/lib/utils';

export function generateStaticParams() {
  return SUPPORTED_LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const activeLocale: Locale = isValidLocale(locale) ? locale : 'en';
  const dict = getDictionary(activeLocale);

  return {
    metadataBase: new URL(getBaseUrl()),
    title: {
      default: dict.pages.home.metaTitle,
      template: '%s',
    },
    description: dict.meta.siteDescription,
    openGraph: {
      title: dict.meta.siteName,
      description: dict.meta.siteDescription,
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: dict.meta.siteName,
      description: dict.meta.siteDescription,
    },
    ...(isDemoMode
      ? {
          robots: {
            index: false,
            follow: false,
          },
        }
      : {}),
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!isValidLocale(locale)) {
    notFound();
  }

  const languageMeta = getLanguageMeta(locale);
  const dict = getDictionary(locale);

  const localeFontVariable =
    locale === 'am'
      ? notoSansEthiopic.variable
      : locale === 'ar'
        ? notoSansArabic.variable
        : '';

  const localeClass =
    locale === 'am'
      ? 'locale-am'
      : locale === 'ar'
        ? 'locale-ar'
        : locale === 'zh'
          ? 'locale-zh'
          : '';

  const orgJsonLd = buildOrganizationJsonLd();
  const webSiteJsonLd = buildWebSiteJsonLd();

  return (
    <html
      lang={locale}
      dir={languageMeta.dir}
      className={cn(
        dmSerifDisplay.variable,
        manrope.variable,
        localeFontVariable,
        localeClass
      )}
    >
      <body className="flex min-h-[100svh] flex-col bg-cream text-espresso antialiased" suppressHydrationWarning>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(webSiteJsonLd) }}
        />
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[100] focus:inline-flex focus:min-h-[44px] focus:items-center focus:rounded-[4px] focus:bg-gold focus:px-4 focus:py-2 focus:font-bold focus:text-espresso focus:outline-2 focus:outline-offset-2 focus:outline-espresso"
        >
          {dict.header.skipToContent}
        </a>
        <SiteHeader locale={locale} dict={dict} />
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <SiteFooter locale={locale} dict={dict} />
        <JotformAssistant />
      </body>
    </html>
  );
}
