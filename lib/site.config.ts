export const SUPPORTED_LOCALES = ['en', 'am', 'ar', 'de', 'zh'] as const;

export type Locale = (typeof SUPPORTED_LOCALES)[number];

export const DEFAULT_LOCALE: Locale = 'en';
export const LOCALE_COOKIE_NAME = 'buna_locale';

export interface LanguageOption {
  code: Locale;
  shortLabel: string;
  nativeName: string;
  dir: 'ltr' | 'rtl';
}

export interface NavItem {
  key: 'home' | 'about' | 'products' | 'origins' | 'trust' | 'blog' | 'contact';
  href: string;
}

export interface OriginStub {
  slug: string;
  name: string;
  region: string;
  elevation: string;
  process: string;
}

export interface BlogPostStub {
  slug: string;
  title: string;
  publishedAt: string;
  category: string;
  summary: string;
}

export const LOGO_URL = '/images/logo.svg';
export const HERO_VIDEO_URL =
  'https://res.cloudinary.com/bfeayeay/video/upload/v1796758129/coffee_web_video_1.mp4';
export const HERO_POSTER_URL =
  'https://res.cloudinary.com/bfeayeay/video/upload/so_0,q_auto/v1796758129/coffee_web_video_1.jpg';
export const VIDEO2_URL =
  'https://res.cloudinary.com/bfeayeay/video/upload/v1796798225/coffee_web_video_2.mp4';
export const VIDEO2_POSTER_URL =
  'https://res.cloudinary.com/bfeayeay/video/upload/so_0,q_auto/v1796798225/coffee_web_video_2.jpg';

export const isDemoMode = (process.env.DEMO_MODE ?? 'true').toLowerCase() === 'true';

export const siteConfig = {
  name: 'Buna Ridge Coffee Export',
  shortName: 'BUNA RIDGE',
  subName: 'COFFEE EXPORT',
  tagline: 'Ethiopian highland green coffee exported directly to international roasters and importers.',
  description:
    'Buna Ridge Coffee Export supplies traceable washed and natural Ethiopian green coffee lots from Addis Ababa to global importers and roasters.',
  colors: {
    espresso: '#1F130E',
    gold: '#D4A24C',
    cream: '#F7F1E8',
  },
  LOGO_URL,
  HERO_VIDEO_URL,
  HERO_POSTER_URL,
  VIDEO2_URL,
  VIDEO2_POSTER_URL,
  contact: {
    phone: '+251 11 000 0000',
    phoneHref: 'tel:+251110000000',
    email: 'info@bunaridge.example',
    emailHref: 'mailto:info@bunaridge.example',
    address: 'Addis Ababa, Ethiopia',
  },
  whatsapp: {
    number: '+251110000000',
    display: '+251 11 000 0000',
    href: 'https://wa.me/251110000000',
  },
  socials: [
    {
      label: 'LinkedIn',
      href: 'https://www.linkedin.com',
    },
    {
      label: 'Instagram',
      href: 'https://www.instagram.com',
    },
  ],
  languages: [
    { code: 'en', shortLabel: 'EN', nativeName: 'English', dir: 'ltr' },
    { code: 'am', shortLabel: 'AM', nativeName: 'አማርኛ', dir: 'ltr' },
    { code: 'ar', shortLabel: 'AR', nativeName: 'العربية', dir: 'rtl' },
    { code: 'de', shortLabel: 'DE', nativeName: 'Deutsch', dir: 'ltr' },
    { code: 'zh', shortLabel: 'ZH', nativeName: '中文', dir: 'ltr' },
  ] satisfies LanguageOption[],
  navItems: [
    { key: 'home', href: '/' },
    { key: 'about', href: '/about' },
    { key: 'products', href: '/products/green-coffee' },
    { key: 'origins', href: '/origins' },
    { key: 'trust', href: '/trust' },
    { key: 'blog', href: '/blog' },
    { key: 'contact', href: '/contact' },
  ] satisfies NavItem[],
  sampleOrigins: [
    {
      slug: 'yirgacheffe',
      name: 'Yirgacheffe',
      region: 'Gedeo Zone',
      elevation: '1,850 - 2,200 m',
      process: 'Washed & Natural',
    },
    {
      slug: 'guji',
      name: 'Guji',
      region: 'Oromia Region',
      elevation: '1,900 - 2,250 m',
      process: 'Washed, Natural & Anaerobic',
    },
    {
      slug: 'sidama',
      name: 'Sidama',
      region: 'Sidama Region',
      elevation: '1,750 - 2,150 m',
      process: 'Washed & Natural',
    },
    {
      slug: 'limu',
      name: 'Limu',
      region: 'Jimma Zone',
      elevation: '1,550 - 1,950 m',
      process: 'Washed',
    },
    {
      slug: 'harrar',
      name: 'Harrar',
      region: 'Eastern Highlands',
      elevation: '1,500 - 2,100 m',
      process: 'Natural',
    },
  ] satisfies OriginStub[],
  sampleBlogPosts: [
    {
      slug: 'ethiopia-harvest-calendar-export-planning',
      title: 'Ethiopian Harvest Calendar and Container Booking Windows',
      publishedAt: '2026-10-15',
      category: 'Export Logistics',
      summary: 'Key picking, milling, and Djibouti vessel booking timelines for specialty green coffee buyers.',
    },
    {
      slug: 'eudr-polygon-traceability-for-importers',
      title: 'Preparing EUDR Polygon Geolocation Packs for EU Coffee Imports',
      publishedAt: '2026-09-28',
      category: 'Compliance',
      summary: 'How lot-level farm coordinates and deforestation due diligence files accompany export documentation.',
    },
    {
      slug: 'fob-djibouti-vs-cif-coffee-contracts',
      title: 'FOB Djibouti vs. CIF Destination Port: Structuring Green Coffee Contracts',
      publishedAt: '2026-09-10',
      category: 'Incoterms',
      summary: 'A practical comparison of freight responsibility, marine insurance, and transit timelines.',
    },
  ] satisfies BlogPostStub[],
  demoNotice: 'Demo concept - sample content',
} as const;

export function isValidLocale(value: string): value is Locale {
  return (SUPPORTED_LOCALES as readonly string[]).includes(value);
}

export function getLanguageMeta(locale: Locale): LanguageOption {
  return siteConfig.languages.find((lang) => lang.code === locale) ?? siteConfig.languages[0];
}

export function localizePath(locale: Locale, path: string): string {
  const normalized = path === '/' ? '' : path.startsWith('/') ? path : `/${path}`;
  return `/${locale}${normalized}`;
}
