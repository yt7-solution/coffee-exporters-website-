import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { MarketFlagBadge } from '@/components/MarketFlagBadge';
import type { SiteDictionary } from '@/content/dictionaries/types';
import { MARKET_FLAGS } from '@/lib/images';
import { type Locale, localizePath } from '@/lib/site.config';

interface MarketsSectionProps {
  locale: Locale;
  dict: SiteDictionary;
}

const MARKET_CODES: Record<string, string> = {
  Germany: 'DE',
  'Saudi Arabia': 'SA',
  China: 'CN',
  UAE: 'AE',
  USA: 'US',
  Belgium: 'BE',
  Japan: 'JP',
  'South Korea': 'KR',
};

export function MarketsSection({ locale, dict }: MarketsSectionProps) {
  const copy = dict.home.marketsSection;

  return (
    <section
      aria-labelledby="markets-heading"
      className="border-b border-espresso/15 bg-cream py-16 text-espresso sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-bold tracking-[0.14em] text-espresso/70 uppercase">
            {copy.eyebrow}
          </p>
          <h2
            id="markets-heading"
            className="mt-2 text-[clamp(2rem,3.6vw,3rem)] leading-[1.12] text-espresso"
          >
            {copy.heading}
          </h2>
        </div>

        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {copy.items.map((market) => {
            const flagSrc = MARKET_FLAGS[market.queryName as keyof typeof MARKET_FLAGS];
            const fallbackCode = MARKET_CODES[market.queryName] ?? market.queryName.slice(0, 2).toUpperCase();

            return (
              <li key={market.queryName}>
                <Link
                  href={localizePath(
                    locale,
                    `/request-quote?market=${encodeURIComponent(market.queryName)}`
                  )}
                  className="group flex h-full flex-col justify-between rounded-[4px] border border-espresso/15 bg-cream p-6 transition-colors duration-150 hover:border-espresso hover:bg-espresso hover:text-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-espresso"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-3">
                        {flagSrc ? (
                          <MarketFlagBadge src={flagSrc} code={fallbackCode} />
                        ) : (
                          <span
                            aria-hidden="true"
                            className="inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full border-2 border-cream bg-espresso text-xs font-bold text-cream shadow-[0_3px_10px_rgba(31,19,14,0.18)]"
                          >
                            {fallbackCode}
                          </span>
                        )}
                        <h3 className="text-2xl leading-tight text-espresso transition-colors duration-150 group-hover:text-cream">
                          {market.name}
                        </h3>
                      </div>
                      <ArrowRight
                        className="h-4 w-4 shrink-0 text-espresso/60 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-gold rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
                        aria-hidden="true"
                      />
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-espresso/80 transition-colors duration-150 group-hover:text-cream/85">
                      {market.summary}
                    </p>
                  </div>

                  <span className="mt-5 text-xs font-bold tracking-[0.04em] text-espresso/75 uppercase transition-colors duration-150 group-hover:text-gold">
                    {copy.requestQuoteLabel}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
