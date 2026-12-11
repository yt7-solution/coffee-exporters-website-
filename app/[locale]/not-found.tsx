'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { getDictionary } from '@/content';
import { DEFAULT_LOCALE, isValidLocale, type Locale, localizePath } from '@/lib/site.config';

export default function LocaleNotFound() {
  const pathname = usePathname() || '/';
  const firstSegment = pathname.split('/').filter(Boolean)[0] ?? '';
  const activeLocale: Locale = isValidLocale(firstSegment) ? firstSegment : DEFAULT_LOCALE;
  const dict = getDictionary(activeLocale);
  const copy = dict.pages.notFound;

  return (
    <section className="bg-cream py-20 text-espresso">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <p className="text-sm font-bold tracking-[0.06em] text-espresso/70 tabular-nums">404</p>
        <h1 className="mt-3 text-4xl text-espresso sm:text-5xl">{copy.title}</h1>
        <p className="mt-4 text-base text-espresso/80">{copy.description}</p>
        <div className="mt-8">
          <Link
            href={localizePath(activeLocale, '/')}
            className="inline-flex min-h-[52px] items-center justify-center rounded-[4px] bg-gold px-6 py-3 text-base font-bold text-espresso transition-colors duration-150 hover:bg-gold/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-espresso"
          >
            {copy.returnHome}
          </Link>
        </div>
      </div>
    </section>
  );
}
